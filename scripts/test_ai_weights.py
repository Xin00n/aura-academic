import urllib.request
import urllib.error
import json
import sys

BASE_URL = "http://localhost:3000"

def post(path, data, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(f"{BASE_URL}{path}", data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        print(f"HTTP Error {e.code} on POST {path}: {body}")
        raise

def get(path, token=None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(f"{BASE_URL}{path}", headers=headers, method='GET')
    try:
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        body = e.read().decode('utf-8')
        print(f"HTTP Error {e.code} on GET {path}: {body}")
        raise

def verify_weight_sum(components, expected_sum=100):
    total = sum(c.get("bobot", 0) for c in components)
    assert total == expected_sum, f"Expected weight total to be {expected_sum}%, but got {total}%! Components: {components}"
    for c in components:
        assert c.get("bobot", 0) >= 0, f"Component weight must be >= 0: {c}"
        assert c.get("jenis_nilai"), f"Component name missing: {c}"
    return total

def run_tests():
    print("================================================================")
    print("  AUTOMATED VERIFICATION: AI GRADE WEIGHT DETERMINATION & APPLY ")
    print("================================================================")

    # 1. Authenticate Student (Galang)
    login_res = post("/api/auth/login", {"email": "galang@aura.ac.id", "password": "mahasiswa123"})
    assert login_res["success"], "Student login failed"
    token = login_res["data"]["token"]
    user_name = login_res["data"]["user"]["nama"]
    print(f"✓ Step 1: Student Login SUCCESS ({user_name})")

    # 2. Test Suggest Weights for ALL 4 Explicit Course Types
    course_types = [
        ("Praktikum Lab", "Workshop Pemrograman Perangkat Bergerak", 3),
        ("Teori", "Matematika Diskrit Terapan", 3),
        ("Proyek Rekayasa", "Proyek Sistem Cerdas PENS", 4),
        ("Campuran", "Pemrograman Berorientasi Objek Lanjut", 3)
    ]

    for c_type, c_name, sks in course_types:
        for endpoint in ["/api/ai/suggest-weights", "/api/grades/suggest-weights"]:
            payload = {
                "courseName": c_name,
                "sks": sks,
                "courseType": c_type,
                "targetScore": 88
            }
            res = post(endpoint, payload, token)
            assert res["success"] is True, f"{endpoint} failed for {c_type}"
            data = res["data"]
            
            # Verify 100% sum
            components = data.get("components", [])
            assert len(components) >= 4, f"Too few components returned: {components}"
            actual_sum = verify_weight_sum(components, 100)
            total_weight = data.get("total_weight") or data.get("total_bobot")
            assert total_weight == 100, f"Reported total weight is not 100: {total_weight}"
            
            # Verify academic justification
            justifikasi = data.get("academic_justification") or data.get("justifikasi")
            assert justifikasi, "Academic justification is missing"
            assert len(str(justifikasi)) > 30, "Academic justification is too short"
            
            comp_summary = ", ".join([f"{c['jenis_nilai']}: {c['bobot']}%" for c in components])
            print(f"✓ Step 2: {endpoint} [{c_type}] -> Total: {actual_sum}% ({comp_summary})")

    # 3. Test Auto-Inference of Course Types from Name
    inferences = [
        ("Workshop Instalasi Jaringan & Komputasi Awan", 3, "Praktikum Lab"),
        ("Kalkulus Lanjut dan Aljabar Linier", 3, "Teori"),
        ("Proyek Capstone Rekayasa Perangkat Lunak Vokasi", 4, "Proyek Rekayasa"),
        ("Sistem Operasi dan Arsitektur Komputer", 3, "Campuran")
    ]

    for c_name, sks, expected_inferred_type in inferences:
        res = post("/api/ai/suggest-weights", {"courseName": c_name, "sks": sks}, token)
        assert res["success"] is True
        data = res["data"]
        actual_type = data.get("tipe_mk") or data.get("course_type")
        assert actual_type == expected_inferred_type, f"Expected inferred type {expected_inferred_type}, got {actual_type}"
        actual_sum = verify_weight_sum(data.get("components", []), 100)
        print(f"✓ Step 3: Auto-Inference for '{c_name}' -> Inferred: '{actual_type}' with Total: {actual_sum}%")

    # 4. Test 1-Click Apply: POST /api/grades/apply-suggested-weights
    # Fetch existing courses
    grades_res = get("/api/grades", token)
    assert grades_res["success"] is True
    courses = grades_res["data"]["courses"]
    assert len(courses) > 0, "No courses found for user"
    
    target_course = courses[0]
    course_id = target_course["id_course"]
    course_name = target_course["nama_mk"]
    print(f"\n--- Testing 1-Click Apply for Course: {course_name} (id: {course_id}) ---")

    # Test 4a: Apply with automatic AI calculation (omitting components)
    apply_payload = {
        "id_course": course_id,
        "courseType": "Praktikum Lab",
        "targetScore": 85
    }
    apply_res = post("/api/grades/apply-suggested-weights", apply_payload, token)
    assert apply_res["success"] is True, f"applySuggestedWeights failed: {apply_res}"
    print(f"✓ Step 4a: 1-Click Apply (Auto AI Suggestion) -> {apply_res.get('message')}")

    # Re-fetch course grades and verify weights sum to 100% in database
    refreshed_grades = get("/api/grades", token)
    refreshed_courses = refreshed_grades["data"]["courses"]
    updated_course = next(c for c in refreshed_courses if c["id_course"] == course_id)
    db_weights_sum = sum(g.get("bobot", 0) for g in updated_course.get("grades", []))
    assert db_weights_sum == 100, f"Database grade weights total is {db_weights_sum}%, expected 100%!"
    grades_detail = ", ".join([f"{g['jenis_nilai']}: {g['bobot']}% (Nilai: {g['nilai']})" for g in updated_course.get("grades", [])])
    print(f"✓ Step 4a Verification: Course DB weights total = {db_weights_sum}% [{grades_detail}]")

    # Test 4b: Apply with un-balanced components (Testing Backend Invariant Enforcement)
    # Give components summing to 80% (20, 20, 20, 20). Backend MUST normalize/balance to exactly 100%.
    unbalanced_payload = {
        "id_course": course_id,
        "components": [
            {"jenis_nilai": "Tugas", "bobot": 20},
            {"jenis_nilai": "Kuis", "bobot": 20},
            {"jenis_nilai": "UTS", "bobot": 20},
            {"jenis_nilai": "UAS", "bobot": 20}
        ]
    }
    apply_unbalanced_res = post("/api/grades/apply-suggested-weights", unbalanced_payload, token)
    assert apply_unbalanced_res["success"] is True
    
    refreshed_after_unbalanced = get("/api/grades", token)
    course_after_unbalanced = next(c for c in refreshed_after_unbalanced["data"]["courses"] if c["id_course"] == course_id)
    unbalanced_db_sum = sum(g.get("bobot", 0) for g in course_after_unbalanced.get("grades", []))
    assert unbalanced_db_sum == 100, f"Expected backend invariant to balance to 100%, but got {unbalanced_db_sum}%"
    print(f"✓ Step 4b: Invariant Test: Unbalanced 80% input was automatically balanced to {unbalanced_db_sum}% in DB!")

    # Test 4c: Apply Balanced Campuran Distribution
    apply_campuran = {
        "id_course": course_id,
        "courseType": "Campuran",
        "targetScore": 90
    }
    post("/api/grades/apply-suggested-weights", apply_campuran, token)
    refreshed_final = get("/api/grades", token)
    course_final = next(c for c in refreshed_final["data"]["courses"] if c["id_course"] == course_id)
    final_db_sum = sum(g.get("bobot", 0) for g in course_final.get("grades", []))
    assert final_db_sum == 100, f"Expected final DB sum 100%, got {final_db_sum}%"
    print(f"✓ Step 4c: 1-Click Apply for Campuran (Target 90) -> Total DB Weights: {final_db_sum}%")

    # 5. Verify Alternative Endpoint Alias POST /api/ai/apply-suggested-weights
    alias_payload = {
        "id_course": courses[1]["id_course"],
        "courseType": "Proyek Rekayasa",
        "targetScore": 85
    }
    alias_res = post("/api/ai/apply-suggested-weights", alias_payload, token)
    assert alias_res["success"] is True, f"Alias endpoint failed: {alias_res}"
    refreshed_alias = get("/api/grades", token)
    course_1 = next(c for c in refreshed_alias["data"]["courses"] if c["id_course"] == courses[1]["id_course"])
    c1_sum = sum(g.get("bobot", 0) for g in course_1.get("grades", []))
    assert c1_sum == 100, f"Expected alias apply sum to be 100%, got {c1_sum}%"
    print(f"✓ Step 5: Alias POST /api/ai/apply-suggested-weights SUCCESS for Course '{courses[1]['nama_mk']}' -> Total: {c1_sum}%")

    print("\n================================================================")
    print(" 🎉 ALL AI GRADE WEIGHT DETERMINATION & 1-CLICK TESTS PASSED!   ")
    print("================================================================")

if __name__ == "__main__":
    run_tests()
