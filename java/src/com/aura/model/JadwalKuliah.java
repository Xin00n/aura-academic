package com.aura.model;

/**
 * Model Jadwal Kuliah.
 * Menyimpan jadwal mingguan dan logika pengecekan tabrakan (bentrok) jadwal.
 */
public class JadwalKuliah implements Comparable<JadwalKuliah> {
    private int id;
    private int idCourse;
    private String namaMk;
    private String hari;
    private String jamMulai;    // Format "HH:mm" misal "08:00"
    private String jamSelesai;  // Format "HH:mm" misal "10:30"
    private String ruangan;

    public JadwalKuliah(int id, int idCourse, String namaMk, String hari, String jamMulai, String jamSelesai, String ruangan) {
        this.id = id;
        this.idCourse = idCourse;
        this.namaMk = namaMk;
        this.hari = hari;
        this.jamMulai = jamMulai;
        this.jamSelesai = jamSelesai;
        this.ruangan = ruangan;
    }

    /**
     * Konversi string "HH:mm" menjadi total menit sejak jam 00:00.
     */
    private int keMenit(String jam) {
        try {
            String[] parts = jam.trim().split(":");
            int h = Integer.parseInt(parts[0]);
            int m = Integer.parseInt(parts[1]);
            return h * 60 + m;
        } catch (Exception e) {
            return 0;
        }
    }

    /**
     * Memeriksa apakah jadwal ini bentrok (overlap) dengan jadwal lain pada hari yang sama.
     */
    public boolean bentrokDengan(JadwalKuliah lain) {
        if (lain == null) return false;
        // Hanya cek bentrok jika hari sama (case-insensitive)
        if (!this.hari.equalsIgnoreCase(lain.getHari())) {
            return false;
        }

        int mulaiA = this.keMenit(this.jamMulai);
        int selesaiA = this.keMenit(this.jamSelesai);
        int mulaiB = this.keMenit(lain.getJamMulai());
        int selesaiB = this.keMenit(lain.getJamSelesai());

        // Dua interval bentrok jika: mulaiA < selesaiB DAN mulaiB < selesaiA
        return (mulaiA < selesaiB && mulaiB < selesaiA);
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getIdCourse() { return idCourse; }
    public void setIdCourse(int idCourse) { this.idCourse = idCourse; }

    public String getNamaMk() { return namaMk; }
    public void setNamaMk(String namaMk) { this.namaMk = namaMk; }

    public String getHari() { return hari; }
    public void setHari(String hari) { this.hari = hari; }

    public String getJamMulai() { return jamMulai; }
    public void setJamMulai(String jamMulai) { this.jamMulai = jamMulai; }

    public String getJamSelesai() { return jamSelesai; }
    public void setJamSelesai(String jamSelesai) { this.jamSelesai = jamSelesai; }

    public String getRuangan() { return ruangan; }
    public void setRuangan(String ruangan) { this.ruangan = ruangan; }

    @Override
    public int compareTo(JadwalKuliah o) {
        return Integer.compare(this.keMenit(this.jamMulai), this.keMenit(o.jamMulai));
    }

    @Override
    public String toString() {
        return hari + " " + jamMulai + " - " + jamSelesai + " (" + (namaMk != null ? namaMk : "MK #" + idCourse) + " @ " + ruangan + ")";
    }
}
