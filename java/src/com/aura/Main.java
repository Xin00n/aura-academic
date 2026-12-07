package com.aura;

import com.aura.model.*;
import com.aura.service.AcademicEvaluator;
import com.aura.service.JadwalService;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;

/**
 * Program Utama (Entry Point) Aura Improvement PBO Java Engine.
 * Menampilkan demonstrasi konsep Pemrograman Berorientasi Objek (PBO):
 * 1. Abstraction (abstract class User, interface AuraScoreCalculable & Evaluatable)
 * 2. Inheritance (Mahasiswa & Admin extends User)
 * 3. Polymorphism (Pemanggilan hitungAuraScore dan tampilkanInfo secara dinamis)
 * 4. Encapsulation (Field private dengan getter/setter & validasi)
 */
public class Main {

    public static void main(String[] args) {
        System.out.println("===============================================================");
        System.out.println("        AURA IMPROVEMENT - PBO JAVA COMPANION ENGINE          ");
        System.out.println("   Mata Kuliah: Pemrograman Berorientasi Objek (PBO) - PENS   ");
        System.out.println("===============================================================\n");

        // 1. DEMO INHERITANCE & POLYMORPHISM (User -> Mahasiswa & Admin)
        System.out.println(">> [1] DEMO OOP: INHERITANCE & ABSTRACTION <<");
        Mahasiswa mhs = new Mahasiswa(1, "Galang Dwi Bagus", "galang@student.pens.ac.id", "rahasia123", "3125521055", "D3 Teknik Informatika", 3);
        Admin adm = new Admin(2, "Administrator Aura", "admin@aura.ac.id", "admin123", "Super Admin");

        // Polimorfisme: Memanggil method tampilkanInfo() dari referensi objek
        mhs.tampilkanInfo();
        System.out.println();
        adm.tampilkanInfo();
        System.out.println("---------------------------------------------------------------\n");

        // 2. DEMO MANAJEMEN MATA KULIAH (Tanpa Kode MK & Bobot SKS)
        System.out.println(">> [2] DEMO MANAJEMEN MATA KULIAH <<");
        MataKuliah mkPbo = new MataKuliah(1, "Pemrograman Berorientasi Objek", "Yunia Ikawati, S.ST, M.Tr.Kom.", "#5e6ad2");
        MataKuliah mkBasdat = new MataKuliah(2, "Basis Data Lanjut", "Dosen Basis Data", "#10b981");
        MataKuliah mkWeb = new MataKuliah(3, "Pemrograman Web", "Dosen Web", "#f59e0b");

        mhs.tambahMataKuliah(mkPbo);
        mhs.tambahMataKuliah(mkBasdat);
        mhs.tambahMataKuliah(mkWeb);
        System.out.println("Berhasil menambahkan " + mhs.getDaftarMataKuliah().size() + " mata kuliah ke profil mahasiswa.");
        System.out.println("---------------------------------------------------------------\n");

        // 3. DEMO PENCEGAHAN BENTROK JADWAL (Beda Pelajaran di Waktu yang Sama)
        System.out.println(">> [3] DEMO VALIDASI BENTROK JADWAL (ScheduleConflictChecker) <<");
        JadwalService jadwalService = new JadwalService();

        JadwalKuliah j1 = new JadwalKuliah(1, 1, "Pemrograman Berorientasi Objek", "Senin", "08:00", "10:30", "Lab Komputer 1");
        mkPbo.tambahJadwal(j1);
        System.out.println("Jadwal 1 ditambahkan: " + j1);

        // Uji coba jadwal kedua yang bertabrakan waktu di hari yang sama
        JadwalKuliah j2Bentrok = new JadwalKuliah(2, 2, "Basis Data Lanjut", "Senin", "09:00", "11:30", "Lab Komputer 2");
        System.out.println("Mencoba menambahkan Jadwal 2: " + j2Bentrok);

        java.util.List<JadwalKuliah> jadwalAktif = new java.util.ArrayList<>();
        jadwalAktif.add(j1);

        boolean isBentrok = jadwalService.cekBentrok(j2Bentrok, jadwalAktif);
        if (isBentrok) {
            System.out.println("[PERINGATAN SISTEM] " + jadwalService.getKeteranganBentrok(j2Bentrok, jadwalAktif));
            System.out.println("Hasil Validasi: Pendaftaran jadwal bentrok BERHASIL DICEGAH!");
        } else {
            System.out.println("Jadwal aman.");
        }
        System.out.println("---------------------------------------------------------------\n");

        // 4. DEMO TUGAS & DEADLINE DENGAN INDIKATOR WARNA (Merah & Kuning)
        System.out.println(">> [4] DEMO TUGAS & DEADLINE DENGAN INDIKATOR WARNA <<");
        LocalDateTime sekarang = LocalDateTime.now();

        // Tugas 1: Terlewat (Overdue) -> MERAH
        Tugas t1 = new Tugas(1, 1, "Pemrograman Berorientasi Objek", "Proyek Akhir PBO Java", "Membuat class hierarchy", sekarang.minusHours(6), "tinggi", "belum");
        // Tugas 2: Deadline Hari Ini (<= 24 jam) -> MERAH
        Tugas t2 = new Tugas(2, 2, "Basis Data Lanjut", "Normalisasi Tabel Relasional", "3NF Normalization", sekarang.plusHours(10), "tinggi", "belum");
        // Tugas 3: Deadline 2 Hari Lagi (<= 3 hari) -> KUNING
        Tugas t3 = new Tugas(3, 3, "Pemrograman Web", "Integrasi REST API", "Koneksi frontend backend", sekarang.plusDays(2), "sedang", "belum");
        // Tugas 4: Sudah selesai -> Tuntas / HIJAU
        Tugas t4 = new Tugas(4, 1, "Pemrograman Berorientasi Objek", "Latihan Enkapsulasi Class", "Getter Setter", sekarang.minusDays(2), "rendah", "selesai");

        mhs.tambahTugas(t1);
        mhs.tambahTugas(t2);
        mhs.tambahTugas(t3);
        mhs.tambahTugas(t4);

        for (Tugas t : mhs.getDaftarTugas()) {
            System.out.println(" • " + t);
        }
        System.out.println("---------------------------------------------------------------\n");

        // 5. DEMO FOCUS TIMER (Sesi Belajar)
        System.out.println(">> [5] DEMO FOCUS TIMER (Pencatatan Sesi Belajar) <<");
        SesiFokus sf1 = new SesiFokus(1, 1, "Pemrograman Berorientasi Objek", 50, sekarang.minusDays(1));
        SesiFokus sf2 = new SesiFokus(2, 2, "Basis Data Lanjut", 35, sekarang);
        mhs.tambahSesiFokus(sf1);
        mhs.tambahSesiFokus(sf2);
        System.out.println("Tercatat " + mhs.getDaftarSesiFokus().size() + " sesi fokus Pomodoro (Total 85 menit belajar).");
        System.out.println("---------------------------------------------------------------\n");

        // 6. DEMO PERHITUNGAN AURA SCORE & EVALUASI AKADEMIK
        System.out.println(">> [6] DEMO EVALUASI AKADEMIK & KALKULASI AURA SCORE <<");
        Map<String, Object> hasilEvaluasi = AcademicEvaluator.evaluasiMahasiswa(mhs);

        System.out.println("Status Engine : " + hasilEvaluasi.get("status_engine"));
        System.out.println("Aura Score    : " + hasilEvaluasi.get("aura_score") + " / 100.0");
        System.out.println("Kategori Tier : " + hasilEvaluasi.get("tier"));
        System.out.println("\nRingkasan Evaluasi:");
        System.out.print(hasilEvaluasi.get("ringkasan"));

        System.out.println("Saran Akademik:");
        String[] saran = (String[]) hasilEvaluasi.get("saran");
        for (String s : saran) {
            System.out.println(" - " + s);
        }
        System.out.println("===============================================================");
        System.out.println("            DEMO PBO JAVA ENGINE SELESAI DENGAN SUKSES         ");
        System.out.println("===============================================================");
    }
}
