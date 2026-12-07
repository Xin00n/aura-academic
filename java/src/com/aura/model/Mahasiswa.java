package com.aura.model;

import com.aura.interfaces.AuraScoreCalculable;
import com.aura.interfaces.Evaluatable;
import java.util.ArrayList;
import java.util.List;

/**
 * Subclass Mahasiswa yang mewarisi User dan mengimplementasikan AuraScoreCalculable dan Evaluatable.
 * Menerapkan prinsip Inheritance, Polymorphism, dan Abstraction (PBO).
 */
public class Mahasiswa extends User implements AuraScoreCalculable, Evaluatable {
    private String nim;
    private String prodi;
    private int semester;
    private List<MataKuliah> daftarMataKuliah;
    private List<Tugas> daftarTugas;
    private List<SesiFokus> daftarSesiFokus;

    public Mahasiswa(int id, String nama, String email, String password, String nim, String prodi, int semester) {
        super(id, nama, email, password);
        this.nim = nim;
        this.prodi = prodi;
        this.semester = semester;
        this.daftarMataKuliah = new ArrayList<>();
        this.daftarTugas = new ArrayList<>();
        this.daftarSesiFokus = new ArrayList<>();
    }

    @Override
    public String getRole() {
        return "mahasiswa";
    }

    @Override
    public void tampilkanInfo() {
        System.out.println("=== PROFIL MAHASISWA (PBO OBJECT) ===");
        System.out.println("NIM            : " + nim);
        System.out.println("Nama           : " + getNama());
        System.out.println("Program Studi  : " + prodi + " (Semester " + semester + ")");
        System.out.println("Email          : " + getEmail());
        System.out.println("Total Matkul   : " + daftarMataKuliah.size());
        System.out.println("Total Tugas    : " + daftarTugas.size());
        System.out.println("Total Sesi     : " + daftarSesiFokus.size());
        System.out.println("Aura Score     : " + String.format("%.1f", hitungAuraScore()) + " [" + getKategoriAura() + "]");
    }

    @Override
    public double hitungAuraScore() {
        if (daftarTugas.isEmpty() && daftarSesiFokus.isEmpty()) {
            return 75.0; // Skor baseline
        }

        // 1. Rasio penyelesaian tugas tepat waktu (Bobot 50%)
        double skorTugas = 50.0;
        if (!daftarTugas.isEmpty()) {
            int selesai = 0;
            int telat = 0;
            for (Tugas t : daftarTugas) {
                if (t.isSelesai()) selesai++;
                if (t.isOverdue()) telat++;
            }
            double rasioSelesai = (double) selesai / daftarTugas.size();
            double penaltiTelat = (double) telat * 5.0;
            skorTugas = (rasioSelesai * 50.0) - penaltiTelat;
            if (skorTugas < 0) skorTugas = 0;
        }

        // 2. Akumulasi Sesi Fokus Belajar Pomodoro (Bobot 30%)
        int totalMenit = 0;
        for (SesiFokus sf : daftarSesiFokus) {
            totalMenit += sf.getDurasiMenit();
        }
        double skorFokus = Math.min(30.0, (totalMenit / 60.0) * 10.0);

        // 3. Skor kedisiplinan dan mata kuliah aktif (Bobot 20%)
        double skorMatkul = Math.min(20.0, daftarMataKuliah.size() * 4.0);

        double total = skorTugas + skorFokus + skorMatkul;
        return Math.max(0.0, Math.min(100.0, total));
    }

    @Override
    public String getKategoriAura() {
        double skor = hitungAuraScore();
        if (skor >= 90) return "Aura Monarch (Grandmaster)";
        if (skor >= 75) return "Aura Master (Disiplin Tinggi)";
        if (skor >= 60) return "Aura Scholar (Konsisten)";
        if (skor >= 40) return "Aura Novice (Perlu Peningkatan)";
        return "Low Aura (Rawan Akademik)";
    }

    @Override
    public String susunEvaluasiAkademik() {
        double skor = hitungAuraScore();
        int tugasTelat = 0;
        for (Tugas t : daftarTugas) {
            if (t.isOverdue()) tugasTelat++;
        }

        StringBuilder sb = new StringBuilder();
        sb.append("Mahasiswa ").append(getNama()).append(" (").append(nim).append(") memiliki skor Aura ").append(String.format("%.1f", skor)).append(".\n");
        if (tugasTelat > 0) {
            sb.append("Perhatian: Terdapat ").append(tugasTelat).append(" tugas yang terlewat dari batas waktu (indikator merah).\n");
        } else {
            sb.append("Bagus! Manajemen deadline berjalan rapi tanpa ada tugas yang terlewat.\n");
        }
        return sb.toString();
    }

    @Override
    public String[] getSaranPerbaikan() {
        double skor = hitungAuraScore();
        if (skor >= 80) {
            return new String[]{
                "Pertahankan konsistensi sesi belajar menggunakan Focus Timer harian.",
                "Terus pantau tugas berstatus kuning sebelum berubah menjadi merah."
            };
        } else {
            return new String[]{
                "Prioritaskan tugas dengan batas waktu < 24 jam untuk menghindari status terlewat.",
                "Jadwalkan minimal 25 menit sesi fokus belajar setiap hari untuk meningkatkan Aura Score."
            };
        }
    }

    public void tambahMataKuliah(MataKuliah mk) { this.daftarMataKuliah.add(mk); }
    public void tambahTugas(Tugas t) { this.daftarTugas.add(t); }
    public void tambahSesiFokus(SesiFokus s) { this.daftarSesiFokus.add(s); }

    public String getNim() { return nim; }
    public void setNim(String nim) { this.nim = nim; }

    public String getProdi() { return prodi; }
    public void setProdi(String prodi) { this.prodi = prodi; }

    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }

    public List<MataKuliah> getDaftarMataKuliah() { return daftarMataKuliah; }
    public List<Tugas> getDaftarTugas() { return daftarTugas; }
    public List<SesiFokus> getDaftarSesiFokus() { return daftarSesiFokus; }
}
