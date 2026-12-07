package com.aura.bridge;

import com.aura.model.*;
import com.aura.service.JadwalService;
import java.time.LocalDateTime;

/**
 * Bridge CLI untuk memfasilitasi komunikasi antara sistem web (Node.js) atau Terminal dengan Java PBO Core.
 */
public class JavaEngineBridge {

    public static void main(String[] args) {
        if (args.length == 0 || "status".equalsIgnoreCase(args[0])) {
            System.out.println("{\"status\":\"ok\",\"engine\":\"Aura Java PBO Core\",\"version\":\"1.0.0\",\"jdk\":\"" 
                + System.getProperty("java.version") + "\",\"features\":[\"OOP Architecture\",\"Schedule Conflict Detection\",\"Aura Score Engine\",\"Deadline Color Logic\"]}");
            return;
        }

        String mode = args[0];

        if ("evaluasi".equalsIgnoreCase(mode)) {
            // Simulasi instansiasi objek PBO Mahasiswa
            Mahasiswa mhs = new Mahasiswa(1, "Galang Dwi Bagus", "galang@student.pens.ac.id", "secret", "3125521055", "D3 Teknik Informatika", 3);
            mhs.tambahMataKuliah(new MataKuliah(1, "Pemrograman Berorientasi Objek", "Yunia Ikawati, S.ST, M.Tr.Kom.", "#5e6ad2"));
            mhs.tambahMataKuliah(new MataKuliah(2, "Basis Data Lanjut", "Dosen Basis Data", "#10b981"));

            // Tugas dengan berbagai deadline (Merah & Kuning)
            mhs.tambahTugas(new Tugas(1, 1, "Pemrograman Berorientasi Objek", "Implementasi Class dan Object Java", "Latihan PBO", LocalDateTime.now().minusHours(5), "tinggi", "belum")); // Overdue -> MERAH
            mhs.tambahTugas(new Tugas(2, 1, "Pemrograman Berorientasi Objek", "Polymorphism & Interface", "Praktikum 3", LocalDateTime.now().plusHours(12), "tinggi", "belum")); // <= 24 jam -> MERAH
            mhs.tambahTugas(new Tugas(3, 2, "Basis Data Lanjut", "Desain Normalisasi ERD", "Tugas Mandiri", LocalDateTime.now().plusDays(2), "sedang", "belum")); // <= 3 hari -> KUNING
            mhs.tambahTugas(new Tugas(4, 2, "Basis Data Lanjut", "Query SQL Join", "Tugas 1", LocalDateTime.now().minusDays(3), "sedang", "selesai")); // Selesai -> HIJAU

            // Sesi fokus Pomodoro
            mhs.tambahSesiFokus(new SesiFokus(1, 1, "Pemrograman Berorientasi Objek", 50, LocalDateTime.now()));
            mhs.tambahSesiFokus(new SesiFokus(2, 2, "Basis Data Lanjut", 25, LocalDateTime.now()));

            double skor = mhs.hitungAuraScore();
            String kategori = mhs.getKategoriAura();

            System.out.println("{"
                + "\"nama\":\"" + mhs.getNama() + "\","
                + "\"nim\":\"" + mhs.getNim() + "\","
                + "\"prodi\":\"" + mhs.getProdi() + "\","
                + "\"semester\":" + mhs.getSemester() + ","
                + "\"aura_score\":" + String.format(java.util.Locale.US, "%.1f", skor) + ","
                + "\"kategori\":\"" + kategori + "\","
                + "\"total_tugas\":" + mhs.getDaftarTugas().size() + ","
                + "\"status_engine\":\"Java PBO Active\""
                + "}");
            return;
        }

        if ("test-bentrok".equalsIgnoreCase(mode)) {
            // Contoh demo bentrok jadwal
            JadwalService service = new JadwalService();
            java.util.List<JadwalKuliah> jadwalList = new java.util.ArrayList<>();
            jadwalList.add(new JadwalKuliah(1, 1, "Pemrograman Berorientasi Objek", "Senin", "08:00", "10:30", "Lab Komputer 1"));

            // Jadwal baru yang menabrak jam perkuliahan di hari yang sama
            JadwalKuliah jadwalBaru = new JadwalKuliah(2, 2, "Basis Data", "Senin", "09:00", "11:00", "Lab Komputer 2");
            boolean bentrok = service.cekBentrok(jadwalBaru, jadwalList);
            String ket = service.getKeteranganBentrok(jadwalBaru, jadwalList);

            System.out.println("{"
                + "\"bentrok\":" + bentrok + ","
                + "\"keterangan\":\"" + ket + "\""
                + "}");
            return;
        }

        System.out.println("{\"error\":\"Mode tidak dikenali: " + mode + "\"}");
    }
}
