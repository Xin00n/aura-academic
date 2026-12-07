package com.aura.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Model Mata Kuliah dalam Aura Improvement.
 * Menerapkan prinsip Encapsulation.
 */
public class MataKuliah {
    private int id;
    private String namaMk;
    private String dosen;
    private String warna;
    private List<JadwalKuliah> daftarJadwal;

    public MataKuliah(int id, String namaMk, String dosen, String warna) {
        this.id = id;
        this.namaMk = namaMk;
        this.dosen = dosen;
        this.warna = (warna != null && !warna.isEmpty()) ? warna : "#5e6ad2";
        this.daftarJadwal = new ArrayList<>();
    }

    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getNamaMk() {
        return namaMk;
    }

    public void setNamaMk(String namaMk) {
        this.namaMk = namaMk;
    }

    public String getDosen() {
        return dosen;
    }

    public void setDosen(String dosen) {
        this.dosen = dosen;
    }

    public String getWarna() {
        return warna;
    }

    public void setWarna(String warna) {
        this.warna = warna;
    }

    public List<JadwalKuliah> getDaftarJadwal() {
        return daftarJadwal;
    }

    public void tambahJadwal(JadwalKuliah jadwal) {
        this.daftarJadwal.add(jadwal);
    }

    @Override
    public String toString() {
        return namaMk + " (Dosen: " + (dosen != null ? dosen : "-") + ")";
    }
}
