package com.aura.interfaces;

import com.aura.model.JadwalKuliah;
import java.util.List;

/**
 * Interface untuk validasi bentrok jadwal perkuliahan.
 * Menegakkan aturan: Tidak boleh ada mata kuliah berbeda di hari dan waktu yang sama.
 */
public interface ScheduleConflictChecker {
    boolean cekBentrok(JadwalKuliah jadwalBaru, List<JadwalKuliah> daftarJadwalLain);
    String getKeteranganBentrok(JadwalKuliah jadwalBaru, List<JadwalKuliah> daftarJadwalLain);
}
