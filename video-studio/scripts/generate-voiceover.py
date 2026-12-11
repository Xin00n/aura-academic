import asyncio
import json
import os
import subprocess
import edge_tts

VOICE = "id-ID-ArdiNeural"
RATE = "+6%"

SEGMENTS = [
    {
        "id": "beat1_intro",
        "text": "Kenalin, ini AURA — platform akademik terpadu yang bantu mahasiswa ngatur kuliah, fokus belajar, sampai evaluasi nilai dalam satu tempat.",
    },
    {
        "id": "beat2_value",
        "text": "Bukan cuma nyatet tugas. Di sini progresmu diukur jadi Aura Score, biar ritme belajar tiap minggu lebih terarah.",
    },
    # Clip 1 (36s): Landing (0-8s) -> Demo Login & Dashboard (8-20s) -> Aura Score (20-36s)
    {
        "id": "beat3_a_landing",
        "text": "Kita mulai dari halaman utama AURA, dengan tampilan gelap yang clean dan modern.",
    },
    {
        "id": "beat3_b_dashboard",
        "text": "Cukup klik demo login satu kali, semua ringkasan kuliah langsung kebuka di Dashboard — mulai dari jadwal hari ini sampai progres tugas.",
    },
    {
        "id": "beat3_c_score",
        "text": "Kalau kita buka detail Aura Score, skor ini dihitung dari empat dimensi utama: ketepatan tugas, pencapaian target, konsistensi belajar, dan rata-rata nilai.",
    },
    # Clip 2 (34s): Tasks (0-12s) -> Pomodoro Timer (12-34s)
    {
        "id": "beat4_a_tasks",
        "text": "Masuk ke menu Tugas dan Deadline, seluruh daftar tugas tersusun rapi lengkap dengan indikator prioritas dan tenggat waktunya.",
    },
    {
        "id": "beat4_b_timer",
        "text": "Nah, biar belajar nggak gampang terdistraksi, ada Focus Timer Pomodoro. Pilih durasi dua puluh lima menit, klik mulai, dan sesi belajarmu otomatis tercatat ke konsistensi mingguan.",
    },
    # Clip 3 (36s): Grades & IPS (0-18s) -> Courses & Schedule (18-36s)
    {
        "id": "beat5_a_grades",
        "text": "Lanjut ke Nilai dan Evaluasi IPS. Mahasiswa bisa simulasi bobot nilai tiap komponen — dari praktikum, tugas, UTS, sampai UAS — dan lihat proyeksi IPS secara real-time.",
    },
    {
        "id": "beat5_b_courses",
        "text": "Lalu di menu Mata Kuliah dan Jadwal, seluruh SKS, dosen pengampu, dan jadwal kuliah mingguan tersinkronisasi rapi.",
    },
    # Clip 4 (42s): AI Eval (0-10s) -> AI Chat (10-28s) -> Docs ERD (28-42s)
    {
        "id": "beat6_a_eval",
        "text": "Sekarang bagian paling menarik: Diagnosis AI. Kita bisa jalankan evaluasi performa studi otomatis untuk melihat analisis kelemahan dan estimasi pemulihan nilai.",
    },
    {
        "id": "beat6_b_chat",
        "text": "Berikutnya kita pindah ke tab Tanya Asisten AI. Coba kita tanya langsung soal konsep Polymorphism dan Inheritance di Java — dan responsnya langsung muncul lengkap dan terstruktur.",
    },
    {
        "id": "beat6_c_docs",
        "text": "Plus, di menu Dokumentasi, tersedia diagram arsitektur dan ERD sistem yang siap dipresentasikan.",
    },
    # Clip 5 (28s): Admin Overview (0-15s) -> Admin System & Theme (15-28s)
    {
        "id": "beat7_a_admin",
        "text": "Nggak cuma sisi mahasiswa, AURA juga punya mode Admin untuk memantau statistik pengguna dan mengelola tips akademik secara terpusat.",
    },
    {
        "id": "beat7_b_theme",
        "text": "Termasuk pengaturan konfigurasi model AI dan pilihan tema visual yang bisa diganti kapan saja.",
    },
    # Bridge + Code + Outro
    {
        "id": "beat8_bridge",
        "text": "Penasaran gimana engine AI di balik layar bekerja?",
    },
    {
        "id": "beat9_code",
        "text": "Ini salah satu bagian terpenting di backend AURA, tepatnya di AI Service. Setiap pertanyaan konsultasi dikirim dengan konteks akademik teranonimisasi dan riwayat chat ke Gemini dengan multi-model fallback, dan kalau koneksi sibuk atau offline, sistem otomatis beralih ke mesin lokal.",
    },
    {
        "id": "beat10_outro",
        "text": "Semua fitur tadi jalan dalam satu ekosistem yang ringan, cepat, dan modern. Cobain langsung di aura-academic.onrender.com dan mulai level up progres akademikmu sekarang.",
    },
]


def get_duration(path: str) -> float:
    out = subprocess.check_output(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            path,
        ],
        text=True,
    ).strip()
    return float(out)


async def main():
    out_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../public/audio"))
    os.makedirs(out_dir, exist_ok=True)
    durations = {}

    for seg in SEGMENTS:
        out_path = os.path.join(out_dir, f"{seg['id']}.mp3")
        communicate = edge_tts.Communicate(seg["text"], VOICE, rate=RATE)
        await communicate.save(out_path)
        dur = get_duration(out_path)
        durations[seg["id"]] = round(dur, 2)
        print(f"{seg['id']}: {dur:.2f}s")

    manifest_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "../src/videos/aura-academic-demo/vo-durations.json")
    )
    with open(manifest_path, "w") as f:
        json.dump(durations, f, indent=2)
    print("Total speech seconds:", round(sum(durations.values()), 2))


if __name__ == "__main__":
    asyncio.run(main())
