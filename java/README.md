# AURA IMPROVEMENT - MODUL PEMROGRAMAN BERORIENTASI OBJEK (PBO) JAVA

**Mata Kuliah:** Pemrograman Berorientasi Objek (PBO)  
**Program Studi:** D3 Teknik Informatika PSDKU Lamongan - PENS (2026)  
**Dosen Pengampu:** Yunia Ikawati, S.ST, M.Tr.Kom.  

---

## 1. Konsep PBO (Object-Oriented Programming) yang Diterapkan

Modul Java ini dirancang untuk memenuhi seluruh standar kompetensi mata kuliah PBO:

### A. Abstraction (Abstraksi)
* **`abstract class User`**: Menjadi blueprint dasar untuk semua jenis pengguna di dalam sistem Aura. Kelas ini mendefinisikan method abstrak `getRole()` dan `tampilkanInfo()`.
* **`interface AuraScoreCalculable`**: Menstandarkan perhitungan skor kedisiplinan dan Aura bagi entitas akademik.
* **`interface ScheduleConflictChecker`**: Menstandarkan aturan validasi jadwal bentrok.
* **`interface Evaluatable`**: Menstandarkan fungsi analisis capaian belajar dan penyusunan rekomendasi.

### B. Inheritance (Pewarisan)
* **`Mahasiswa extends User`**: Mewarisi identitas dasar (id, nama, email, password) dan menambahkan atribut khusus mahasiswa (NIM, Prodi, Semester, koleksi tugas, dan sesi belajar).
* **`Admin extends User`**: Mewarisi identitas dasar dan menambahkan hak akses administrator.

### C. Polymorphism (Polimorfisme)
* Method `tampilkanInfo()` dipanggil secara polimorfik pada turunan kelas `User`.
* Kelas `Mahasiswa` mengimplementasikan method `hitungAuraScore()` dari interface `AuraScoreCalculable`, memungkinkan evaluasi skor secara dinamis.

### D. Encapsulation (Enkapsulasi)
* Semua atribut pada model (`User`, `Mahasiswa`, `Admin`, `MataKuliah`, `JadwalKuliah`, `Tugas`, `SesiFokus`) berstatus `private`.
* Akses dan mutasi data dilakukan melalui method *getter* dan *setter* yang dilengkapi validasi data (misalnya validasi format email, pencegahan string kosong, dan perhitungan batas waktu).

---

## 2. Struktur Paket & File Java

```
java/
├── bin/                       # File byte-code terkompilasi (.class)
├── src/
│   └── com/
│       └── aura/
│           ├── Main.java                      # Program utama (CLI Demo)
│           ├── model/
│           │   ├── User.java                  # Abstract Base Class
│           │   ├── Mahasiswa.java             # Subclass Mahasiswa
│           │   ├── Admin.java                 # Subclass Admin
│           │   ├── MataKuliah.java            # Model Mata Kuliah (Tanpa Kode MK & Bobot SKS)
│           │   ├── JadwalKuliah.java          # Model Jadwal & Logika Interval Waktu
│           │   ├── Tugas.java                 # Model Tugas (Aturan Warna Merah & Kuning)
│           │   └── SesiFokus.java             # Model Sesi Belajar Pomodoro Timer
│           ├── interfaces/
│           │   ├── AuraScoreCalculable.java   # Interface kalkulasi Aura Score
│           │   ├── ScheduleConflictChecker.java # Interface anti-bentrok jadwal
│           │   ├── Evaluatable.java           # Interface evaluasi akademik
│           │   └── Repository.java            # Generic Repository Pattern
│           ├── service/
│           │   ├── JadwalService.java         # Validasi "Beda Pelajaran di waktu yg sama"
│           │   └── AcademicEvaluator.java     # Engine kesimpulan & saran belajar
│           └── bridge/
│               └── JavaEngineBridge.java      # CLI Bridge JSON untuk integrasi sistem
├── compile.sh                 # Script otomatis kompilasi javac
└── run.sh                     # Script otomatis eksekusi program utama
```

---

## 3. Cara Mengompilasi dan Menjalankan

### Mengompilasi:
```bash
./compile.sh
```

### Menjalankan Program Demo:
```bash
./run.sh
```

### Menjalankan Engine Bridge (JSON Output):
```bash
java -cp bin com.aura.bridge.JavaEngineBridge status
java -cp bin com.aura.bridge.JavaEngineBridge evaluasi
java -cp bin com.aura.bridge.JavaEngineBridge test-bentrok
```
