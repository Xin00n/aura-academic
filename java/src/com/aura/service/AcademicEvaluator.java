package com.aura.service;

import com.aura.model.Mahasiswa;
import java.util.HashMap;
import java.util.Map;

/**
 * Service Evaluasi Akademik Aura Improvement berbasis Java PBO.
 */
public class AcademicEvaluator {

    public static Map<String, Object> evaluasiMahasiswa(Mahasiswa m) {
        Map<String, Object> hasil = new HashMap<>();
        double skor = m.hitungAuraScore();

        hasil.put("nim", m.getNim());
        hasil.put("nama", m.getNama());
        hasil.put("prodi", m.getProdi());
        hasil.put("aura_score", Math.round(skor * 10.0) / 10.0);
        hasil.put("tier", m.getKategoriAura());
        hasil.put("ringkasan", m.susunEvaluasiAkademik());
        hasil.put("saran", m.getSaranPerbaikan());
        hasil.put("status_engine", "Java PBO Engine Active (JDK 19)");

        return hasil;
    }
}
