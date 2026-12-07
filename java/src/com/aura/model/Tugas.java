package com.aura.model;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

/**
 * Model Tugas Akademik.
 * Menerapkan enkapsulasi dan aturan warna deadline (Merah & Kuning).
 */
public class Tugas {
    private int id;
    private int idCourse;
    private String namaMk;
    private String judul;
    private String deskripsi;
    private LocalDateTime deadline;
    private String prioritas; // rendah, sedang, tinggi
    private String status;    // belum, proses, selesai

    public Tugas(int id, int idCourse, String namaMk, String judul, String deskripsi, LocalDateTime deadline, String prioritas, String status) {
        this.id = id;
        this.idCourse = idCourse;
        this.namaMk = namaMk;
        this.judul = judul;
        this.deskripsi = deskripsi;
        this.deadline = deadline;
        this.prioritas = prioritas != null ? prioritas : "sedang";
        this.status = status != null ? status : "belum";
    }

    public boolean isSelesai() {
        return "selesai".equalsIgnoreCase(status);
    }

    public boolean isOverdue() {
        if (isSelesai()) return false;
        return LocalDateTime.now().isAfter(deadline);
    }

    public long getSisaJam() {
        return ChronoUnit.HOURS.between(LocalDateTime.now(), deadline);
    }

    public long getSisaHari() {
        return ChronoUnit.DAYS.between(LocalDateTime.now(), deadline);
    }

    /**
     * Logika warna status batas waktu:
     * - MERAH: Sudah lewat (overdue) ATAU deadline <= 24 jam (hari ini)
     * - KUNING: Deadline 1-3 hari ke depan
     * - NETRAL: Masih lebih dari 3 hari atau sudah selesai
     */
    public String getWarnaStatus() {
        if (isSelesai()) return "HIJAU";
        if (isOverdue() || getSisaJam() <= 24) return "MERAH";
        if (getSisaHari() <= 3) return "KUNING";
        return "NETRAL";
    }

    public String getLabelStatus() {
        if (isSelesai()) return "Tuntas";
        if (isOverdue()) return "Terlewat!";
        if (getSisaJam() <= 24) return "Deadline Hari Ini!";
        if (getSisaHari() <= 3) return getSisaHari() + " hari lagi";
        return getSisaHari() + " hari lagi";
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getIdCourse() { return idCourse; }
    public void setIdCourse(int idCourse) { this.idCourse = idCourse; }

    public String getNamaMk() { return namaMk; }
    public void setNamaMk(String namaMk) { this.namaMk = namaMk; }

    public String getJudul() { return judul; }
    public void setJudul(String judul) { this.judul = judul; }

    public String getDeskripsi() { return deskripsi; }
    public void setDeskripsi(String deskripsi) { this.deskripsi = deskripsi; }

    public LocalDateTime getDeadline() { return deadline; }
    public void setDeadline(LocalDateTime deadline) { this.deadline = deadline; }

    public String getPrioritas() { return prioritas; }
    public void setPrioritas(String prioritas) { this.prioritas = prioritas; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    @Override
    public String toString() {
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm");
        return "[" + getLabelStatus() + " - " + getWarnaStatus() + "] " + judul + " (" + namaMk + ") - Deadline: " + deadline.format(fmt);
    }
}
