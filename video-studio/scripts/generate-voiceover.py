import asyncio
import json
import os
import subprocess
import edge_tts

VOICE = "id-ID-ArdiNeural"
RATE = "+6%"

BEATS = [
    {
        "id": "beat1",
        "text": "Kenalin, ini AURA — platform akademik terpadu yang bantu mahasiswa ngatur kuliah, fokus belajar, sampai evaluasi nilai dalam satu tempat.",
    },
    {
        "id": "beat2",
        "text": "Bukan cuma nyatet tugas. Di sini progresmu diukur jadi Aura Score, biar ritme belajar tiap minggu lebih terarah.",
    },
    {
        "id": "beat3",
        "text": "Kita mulai dari halaman utama. Buat nyoba langsung, cukup klik demo login satu kali sebagai mahasiswa. Di Dashboard, semua ringkasan kuliah langsung kebuka — dari jadwal hari ini, progres tugas, sampai skor Aura. Kalau kita buka detail Aura Score, skor ini dihitung dari empat dimensi utama: ketepatan tugas, pencapaian target, konsistensi belajar, dan rata-rata nilai.",
    },
    {
        "id": "beat4",
        "text": "Masuk ke menu Tugas dan Deadline, seluruh daftar tugas tersusun rapi lengkap dengan indikator prioritas dan tenggat waktunya. Nah, biar belajar nggak gampang terdistraksi, ada Focus Timer Pomodoro. Tinggal pilih durasi dua puluh lima menit, klik mulai, dan setiap sesi belajar yang selesai otomatis tercatat ke konsistensi mingguan.",
    },
    {
        "id": "beat5",
        "text": "Lanjut ke Nilai dan Evaluasi IPS. Di sini mahasiswa bisa simulasi bobot nilai tiap komponen — mulai dari praktikum, tugas, UTS, sampai UAS — dan lihat langsung proyeksi IPS semester secara real-time. Lalu di menu Mata Kuliah dan Jadwal, seluruh SKS, dosen pengampu, dan jadwal kuliah mingguan tersinkronisasi rapi.",
    },
    {
        "id": "beat6",
        "text": "Sekarang bagian paling menarik: Diagnosis AI. Pertama, kita bisa jalankan evaluasi performa studi otomatis untuk melihat analisis kelemahan dan estimasi pemulihan nilai. Berikutnya kita pindah ke tab Tanya Asisten AI. Coba kita tanya langsung soal konsep Polymorphism dan Inheritance di Java — dan responsnya langsung muncul lengkap dan terstruktur. Plus, di menu Dokumentasi, tersedia diagram arsitektur dan ERD sistem.",
    },
    {
        "id": "beat7",
        "text": "Nggak cuma sisi mahasiswa, AURA juga punya mode Admin untuk memantau statistik pengguna, mengelola tips akademik, dan mengatur konfigurasi model AI secara terpusat — lengkap dengan pilihan tema visual yang bisa diganti kapan saja.",
    },
    {
        "id": "beat8_bridge",
        "text": "Penasaran gimana engine AI di balik layar bekerja?",
    },
    {
        "id": "beat9_code",
        "text": "Ini salah satu bagian terpenting di backend AURA, tepatnya di AI Service. Setiap pertanyaan konsultasi dikirim dengan konteks akademik teranonimisasi dan riwayat chat ke model Gemini dengan multi-model fallback, dan kalau koneksi utama lagi sibuk atau offline, sistem otomatis beralih ke mesin cerdas lokal tanpa bikin aplikasi error.",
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

    for beat in BEATS:
        out_path = os.path.join(out_dir, f"{beat['id']}.mp3")
        communicate = edge_tts.Communicate(beat["text"], VOICE, rate=RATE)
        await communicate.save(out_path)
        dur = get_duration(out_path)
        durations[beat["id"]] = round(dur, 2)
        print(f"{beat['id']}: {dur:.2f}s -> {out_path}")

    manifest_path = os.path.abspath(
        os.path.join(os.path.dirname(__file__), "../src/videos/aura-academic-demo/vo-durations.json")
    )
    with open(manifest_path, "w") as f:
        json.dump(durations, f, indent=2)
    print("Total speech seconds:", round(sum(durations.values()), 2))


if __name__ == "__main__":
    asyncio.run(main())
