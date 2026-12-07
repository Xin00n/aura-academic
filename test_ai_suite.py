import urllib.request
import json
import sys

BASE_URL = "http://localhost:3000"

def post(path, data, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(f"{BASE_URL}{path}", data=json.dumps(data).encode('utf-8'), headers=headers, method='POST')
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode('utf-8'))

def get(path, token=None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(f"{BASE_URL}{path}", headers=headers, method='GET')
    with urllib.request.urlopen(req) as resp:
        return json.loads(resp.read().decode('utf-8'))

def run_tests():
    print("=== Testing Aura AI Suite Integration ===")
    
    # 1. Login Student
    login_res = post("/api/auth/login", {"email": "galang@aura.ac.id", "password": "mahasiswa123"})
    assert login_res["success"], "Student login failed"
    token = login_res["data"]["token"]
    print("1. Student Login: SUCCESS")

    # 2. Login Admin
    admin_res = post("/api/auth/login", {"email": "admin@aura.ac.id", "password": "admin123"})
    assert admin_res["success"], "Admin login failed"
    admin_token = admin_res["data"]["token"]
    print("2. Admin Login: SUCCESS")

    # 3. GET /api/ai/config
    cfg = get("/api/ai/config", token)
    assert cfg["success"], "Get AI config failed"
    print(f"3. Get AI Config: SUCCESS (Model: {cfg['data']['model']}, Status: {cfg['data']['status']})")

    # 4. POST /api/ai/test-connection
    ping_res = post("/api/ai/test-connection", {"model": "gemini-3.6-flash"}, token)
    assert ping_res["success"], "Ping test failed"
    print(f"4. Live Connection Test: SUCCESS (Latency: {ping_res['latency_ms']}ms, Message: {ping_res['message']})")


    # 5. POST /api/ai/consult
    chat_res = post("/api/ai/consult", {"query": "Jelaskan konsep Polymorphism dan Inheritance dalam PBO Java"}, token)
    assert chat_res["success"], "Consult AI failed"
    assert "Polymorphism" in chat_res["data"]["answer"]
    print(f"5. Consult AI Assistant: SUCCESS (Topic: {chat_res['data']['topic']})")

    # 6. POST /api/ai/evaluate
    eval_res = post("/api/ai/evaluate", {"periode": "November 2026"}, token)
    assert eval_res["success"], "Generate evaluation failed"
    assert "estimasi_waktu" in eval_res["data"]
    print(f"6. Generate Comprehensive Evaluation: SUCCESS (Estimasi: {eval_res['data']['estimasi_waktu']})")

    # 7. GET /api/admin/stats
    admin_stats = get("/api/admin/stats", admin_token)
    assert admin_stats["success"], "Admin stats failed"
    assert "ai_config" in admin_stats["data"]
    print(f"7. Admin Stats with AI Config: SUCCESS (Status: {admin_stats['data']['ai_config']['status']})")

    print("\n🎉 ALL 7 AI SUITE ENDPOINT TESTS PASSED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
