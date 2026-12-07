package com.aura.model;

import java.time.LocalDateTime;

/**
 * Model Sesi Fokus Belajar (Pomodoro Timer).
 */
public class SesiFokus {
    private int id;
    private int idCourse;
    private String namaMk;
    private int durasiMenit;
    private LocalDateTime tanggal;

    public SesiFokus(int id, int idCourse, String namaMk, int durasiMenit, LocalDateTime tanggal) {
        this.id = id;
        this.idCourse = idCourse;
        this.namaMk = namaMk;
        this.durasiMenit = durasiMenit;
        this.tanggal = tanggal != null ? tanggal : LocalDateTime.now();
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getIdCourse() { return idCourse; }
    public void setIdCourse(int idCourse) { this.idCourse = idCourse; }

    public String getNamaMk() { return namaMk; }
    public void setNamaMk(String namaMk) { this.namaMk = namaMk; }

    public int getDurasiMenit() { return durasiMenit; }
    public void setDurasiMenit(int durasiMenit) { this.durasiMenit = durasiMenit; }

    public LocalDateTime getTanggal() { return tanggal; }
    public void setTanggal(LocalDateTime tanggal) { this.tanggal = tanggal; }
}
