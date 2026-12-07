import sys
import json
import urllib.request
import urllib.error

BASE_URL = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3001"
print(f"🚀 RUNNING COMPREHENSIVE E2E VERIFICATION ON: {BASE_URL}")

def make_request(path, method="GET", data=None, token=None):
    url = f"{BASE_URL}{path}"
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
        
    req_data = json.dumps(data).encode("utf-8") if data is not None else None
    req = urllib.request.Request(url, data=req_data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=15) as res:
            res_body = res.read().decode("utf-8")
            try:
                return res.status, json.loads(res_body)
            except Exception:
                return res.status, {"html": res_body}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8")
        try:
            return e.code, json.loads(err_body)
        except Exception:
            return e.code, {"raw": err_body}
    except Exception as e:
        return 500, {"error": str(e)}

results = []

def test(name, condition, details=""):
    status_str = "PASSED" if condition else "FAILED"
    results.append((name, status_str, details))
    prefix = "✅" if condition else "❌"
    print(f"{prefix} [{status_str}] {name} {('- ' + details) if details else ''}")
    if not condition:
        print(f"   --> Detail Failure: {details}")

# 1. Landing & Static HTML
status, res = make_request("/")
test("1. Landing Page HTML Accessibility", status == 200 and "html" in res, f"HTTP {status}")

# 2. Student Authentication
status, res = make_request("/api/auth/login", method="POST", data={"email": "galang@aura.ac.id", "password": "mahasiswa123"})
student_token = res.get("data", {}).get("token")
test("2. Student Authentication Login", status == 200 and student_token is not None, f"Token received, User: {res.get('data', {}).get('user', {}).get('nama')}")

# 3. Admin Authentication
status, res = make_request("/api/auth/login", method="POST", data={"email": "admin@aura.ac.id", "password": "admin123"})
admin_token = res.get("data", {}).get("token")
test("3. Admin Authentication Login", status == 200 and admin_token is not None, f"Token received, Role: {res.get('data', {}).get('user', {}).get('role')}")

# 4. Auth Me Profile
status, res = make_request("/api/auth/me", token=student_token)
test("4. Auth Profile Verification (/api/auth/me)", status == 200 and res.get("data", {}).get("nim") is not None)

# 5. Courses List API
status, res = make_request("/api/courses", token=student_token)
courses_list = res.get("data", [])
first_course_id = courses_list[0]["id_course"] if courses_list else None
test("5. Student Courses List (/api/courses)", status == 200 and len(courses_list) > 0, f"Total Courses: {len(courses_list)}, Sample ID: {first_course_id}")

# 6. Schedules API
status, res = make_request("/api/schedules", token=student_token)
test("6. Student Class Schedules (/api/schedules)", status == 200 and isinstance(res.get("data"), list), f"Total schedules: {len(res.get('data', []))}")

# 7. Tasks Management (CRUD)
status, res = make_request("/api/tasks", token=student_token)
test("7. Tasks List (/api/tasks)", status == 200 and isinstance(res.get("data"), list), f"Total tasks: {len(res.get('data', []))}")

status, res = make_request("/api/tasks", method="POST", token=student_token, data={
    "id_course": first_course_id,
    "judul": "Tugas Verifikasi White Mode",
    "prioritas": "Tinggi",
    "deadline": "2026-12-01 23:59:00"
})
task_id = res.get("data", {}).get("id_task")
test("7.1 Task Create", status == 201 and task_id is not None, f"Created Task ID: {task_id}")

if task_id:
    status, _ = make_request(f"/api/tasks/{task_id}", method="PUT", token=student_token, data={"status": "Selesai"})
    test("7.2 Task Status Update", status == 200)
    status, _ = make_request(f"/api/tasks/{task_id}", method="DELETE", token=student_token)
    test("7.3 Task Clean Deletion", status == 200)

# 8. Focus Timer Pomodoro Sessions
status, res = make_request("/api/timer/sessions", token=student_token)
test("8. Focus Timer Session History (/api/timer/sessions)", status == 200 and "sessions" in res.get("data", {}))

status, res = make_request("/api/timer/session", method="POST", token=student_token, data={"durasi_menit": 25, "id_course": first_course_id, "catatan": "Sesi Verifikasi Sistem"})
test("8.1 Focus Timer Log Session (/api/timer/session)", status == 201, f"Session logged successfully")

# 9. AURA Score System
status, res = make_request("/api/aura-score", token=student_token)
aura_score = res.get("data", {}).get("current", {}).get("skor")
badge = res.get("data", {}).get("current", {}).get("badge")
test("9. AURA Score Engine (/api/aura-score)", status == 200 and aura_score is not None, f"Score: {aura_score} ({badge})")

# 10. Semester History (Sem 1, Sem 2, Sem 3)
status, res = make_request("/api/semesters", token=student_token)
sems = [s["semester"] for s in res.get("data", [])]
test("10. Multi-Semester History (/api/semesters)", status == 200 and 1 in sems and 2 in sems and 3 in sems, f"Semesters: {sems}")

# 11. Grades Summary & Cumulative Transcript
status, res = make_request("/api/grades/transkrip", token=student_token)
transkrip_sems = [s["semester"] for s in res.get("data", {}).get("semesters", [])]
test("11. Academic Cumulative Transcript (/api/grades/transkrip)", status == 200 and len(transkrip_sems) >= 3, f"Breakdown semesters: {transkrip_sems}")

# 12. AI Grade Weight Determination Engine (100% Invariant)
course_scenarios = [
    ("Pemrograman Berorientasi Objek Lab", "praktikum"),
    ("Teori Basis Data Relasional", "teori"),
    ("Proyek Rekayasa Perangkat Lunak Terapan", "proyek")
]
for c_name, c_type in course_scenarios:
    status, res = make_request("/api/grades/suggest-weights", method="POST", token=student_token, data={"courseName": c_name, "sks": 3, "courseType": c_type, "targetScore": 88})
    weights = res.get("data", {}).get("weights", {})
    components = ["Tugas", "Kuis", "Praktikum", "UTS", "UAS", "Proyek"]
    total = sum(weights.get(k, 0) for k in components)
    test(f"12. AI Grade Weighting [{c_type.upper()}] Invariant 100%", status == 200 and total == 100, f"Total: {total}% | {weights}")

# 13. AI Weights 1-Click Sync to Database
status, res = make_request("/api/grades/apply-suggested-weights", method="POST", token=student_token, data={
    "id_course": first_course_id,
    "weights": {"Tugas": 15, "Kuis": 10, "Praktikum": 35, "UTS": 20, "UAS": 20, "Proyek": 0}
})
test("13. 1-Click Apply AI Weights to Database", status == 200 and res.get("success") is True, res.get("message"))

# 14. Multimodal AI Diagnostics Connection Test
status, res = make_request("/api/ai/test-connection", method="POST", data={})
test("14. Multimodal AI Health Diagnostics (/api/ai/test-connection)", status == 200 and res.get("status") == "ONLINE", f"Latency: {res.get('latency_ms')} ms")

# 15. AI Study Consultation Chat
status, res = make_request("/api/ai/consult", method="POST", token=student_token, data={"query": "Bagaimana tips belajar untuk praktikum PBO Java?", "topic": "Study Planning"})
test("15. AI Study Consultation Chat (/api/ai/consult)", status == 200 and "answer" in res.get("data", {}), "AI generated adaptive study response")

# 16. Admin Dashboard Suite
status, res = make_request("/api/admin/stats", token=admin_token)
test("16. Admin Aggregated Platform Stats (/api/admin/stats)", status == 200 and "total_users" in res.get("data", {}), f"Users: {res.get('data', {}).get('total_users')}")

status, res = make_request("/api/admin/users", token=admin_token)
test("16.1 Admin Users Management (/api/admin/users)", status == 200 and isinstance(res.get("data"), list), f"Total managed users: {len(res.get('data', []))}")

status, res = make_request("/api/tips", token=admin_token)
tips_list = res.get("data", {}).get("tips", [])
test("16.2 Study Tips Engine (/api/tips)", status == 200 and len(tips_list) > 0, f"Tips count: {len(tips_list)}")

# 17. White Mode Theme Verification in CSS / JS
with open("/home/user/l/Aura/public/css/style.css", "r") as f:
    css_content = f.read()
with open("/home/user/l/Aura/public/js/themeController.js", "r") as f:
    js_content = f.read()
with open("/home/user/l/Aura/public/index.html", "r") as f:
    html_content = f.read()

test("17.1 White Mode Theme CSS Defined", 'data-theme="pure-light"' in css_content and "--canvas: #f8fafc" in css_content)
test("17.2 White Mode Theme Controller Integrated", "'pure-light'" in js_content and "toggleLightDarkMode" in js_content)
test("17.3 White Mode Quick Toggle in Navbar", 'id="quick-mode-toggle"' in html_content and 'mode-icon-sun' in html_content)

passed_count = sum(1 for _, st, _ in results if st == "PASSED")
total_count = len(results)
print("\n" + "=" * 60)
print(f"📊 SUMMARY: {passed_count}/{total_count} TESTS PASSED ({(passed_count/total_count)*100:.1f}%)")
print("=" * 60)
if passed_count != total_count:
    sys.exit(1)
