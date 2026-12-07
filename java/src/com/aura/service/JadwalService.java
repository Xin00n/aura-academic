package com.aura.service;

import com.aura.interfaces.ScheduleConflictChecker;
import com.aura.model.JadwalKuliah;
import java.util.List;

/**
 * Service untuk memvalidasi bentrok jadwal perkuliahan.
 * Menjamin tidak ada mata kuliah berbeda di jam dan hari yang sama.
 */
public class JadwalService implements ScheduleConflictChecker {

    @Override
    public boolean cekBentrok(JadwalKuliah jadwalBaru, List<JadwalKuliah> daftarJadwalLain) {
        if (jadwalBaru == null || daftarJadwalLain == null) return false;

        for (JadwalKuliah j : daftarJadwalLain) {
            // Abaikan jika id sama (sedang update jadwal yang sama)
            if (j.getId() != 0 && j.getId() == jadwalBaru.getId()) {
                continue;
            }
            if (jadwalBaru.bentrokDengan(j)) {
                return true;
            }
        }
        return false;
    }

    @Override
    public String getKeteranganBentrok(JadwalKuliah jadwalBaru, List<JadwalKuliah> daftarJadwalLain) {
        if (jadwalBaru == null || daftarJadwalLain == null) return "";

        for (JadwalKuliah j : daftarJadwalLain) {
            if (j.getId() != 0 && j.getId() == jadwalBaru.getId()) continue;

            if (jadwalBaru.bentrokDengan(j)) {
                return "Jadwal bentrok dengan mata kuliah '" + j.getNamaMk() + "' pada hari " + j.getHari() + " jam " + j.getJamMulai() + " - " + j.getJamSelesai() + " (Ruangan: " + j.getRuangan() + ").";
            }
        }
        return "Tidak ada bentrok jadwal.";
    }
}
