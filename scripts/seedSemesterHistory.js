const { initDatabase, db } = require('../config/database');

async function seedSemesterHistory() {
  await initDatabase();

  console.log('--- Seeding Academic Semester History (KHS Sem 1, Sem 2, Sem 3) ---');

  // Find all student users
  const students = db.all("SELECT id_user, nama, nim FROM users WHERE role = 'mahasiswa'");
  console.log(`Found ${students.length} student(s) to populate semester history.`);

  for (const student of students) {
    const userId = student.id_user;

    // 1. Ensure existing courses for this student are set to semester = 3
    db.run("UPDATE courses SET semester = 3 WHERE id_user = ? AND (semester IS NULL OR semester = 0)", [userId]);

    // 2. Check Semester 1 courses
    const sem1Count = db.get("SELECT COUNT(*) as count FROM courses WHERE id_user = ? AND semester = 1", [userId]);
    if (!sem1Count || sem1Count.count === 0) {
      console.log(`Populating Semester 1 courses and grades for ${student.nama}...`);
      const sem1Courses = [
        {
          kode: 'TI101', nama: 'Algoritma & Pemrograman Dasar', sks: 4, dosen: 'Dr. Ir. M. Udin, M.T.', warna: '#6366f1',
          grades: [
            { jenis: 'Tugas Praktikum', bobot: 20, nilai: 92 },
            { jenis: 'Kuis Logika Pemrograman', bobot: 15, nilai: 88 },
            { jenis: 'Proyek Algoritma CLI', bobot: 25, nilai: 95 },
            { jenis: 'UTS Teori & Praktik', bobot: 20, nilai: 90 },
            { jenis: 'UAS Praktik Pemrograman', bobot: 20, nilai: 92 }
          ]
        },
        {
          kode: 'TI102', nama: 'Matematika Diskrit & Logika', sks: 3, dosen: 'Siti Fatimah, M.Si.', warna: '#0ea5e9',
          grades: [
            { jenis: 'Tugas Himpunan & Relasi', bobot: 20, nilai: 85 },
            { jenis: 'Kuis Logika Predikat', bobot: 20, nilai: 84 },
            { jenis: 'UTS Matematika Diskrit', bobot: 30, nilai: 88 },
            { jenis: 'UAS Kombinatorika & Graf', bobot: 30, nilai: 88 }
          ]
        },
        {
          kode: 'TI103', nama: 'Pengantar Teknologi Informasi', sks: 2, dosen: 'Tri Harsono, Ph.D.', warna: '#10b981',
          grades: [
            { jenis: 'Makalah Komputasi Cloud', bobot: 30, nilai: 90 },
            { jenis: 'UTS Wawasan TI', bobot: 35, nilai: 88 },
            { jenis: 'UAS Transformasi Digital', bobot: 35, nilai: 89 }
          ]
        },
        {
          kode: 'TI104', nama: 'Konsep Jaringan Komputer Dasar', sks: 3, dosen: 'Budi Santoso, M.Kom.', warna: '#f59e0b',
          grades: [
            { jenis: 'Tugas Subnetting IPv4', bobot: 25, nilai: 80 },
            { jenis: 'Lab Cisco Packet Tracer', bobot: 25, nilai: 85 },
            { jenis: 'UTS Model OSI & TCP/IP', bobot: 25, nilai: 80 },
            { jenis: 'UAS Routing Dinamis', bobot: 25, nilai: 83 }
          ]
        },
        {
          kode: 'TI105', nama: 'Bahasa Inggris Komunikasi Teknik', sks: 2, dosen: 'Dian Kurnia, M.Pd.', warna: '#8b5cf6',
          grades: [
            { jenis: 'Technical Presentation', bobot: 40, nilai: 90 },
            { jenis: 'UTS Reading Comprehension', bobot: 30, nilai: 86 },
            { jenis: 'UAS Technical Writing', bobot: 30, nilai: 88 }
          ]
        },
        {
          kode: 'TI106', nama: 'Pendidikan Agama & Etika Profesi', sks: 2, dosen: 'Drs. Mansur, M.Ag.', warna: '#ec4899',
          grades: [
            { jenis: 'Makalah Studi Kasus Moral', bobot: 40, nilai: 95 },
            { jenis: 'UTS Pemahaman Nilai', bobot: 30, nilai: 92 },
            { jenis: 'UAS Etika Profesi IT', bobot: 30, nilai: 95 }
          ]
        },
        {
          kode: 'TI107', nama: 'Fisika Elektronika Komputasi', sks: 4, dosen: 'Agus Indra, M.T.', warna: '#14b8a6',
          grades: [
            { jenis: 'Lab Rangkaian Gerbang Logika', bobot: 30, nilai: 82 },
            { jenis: 'UTS Semikonduktor & Dioda', bobot: 35, nilai: 78 },
            { jenis: 'UAS Logika Flip-Flop', bobot: 35, nilai: 82 }
          ]
        }
      ];

      for (const item of sem1Courses) {
        const resCourse = db.run(`
          INSERT INTO courses (id_user, kode_mk, nama_mk, sks, dosen, warna, semester)
          VALUES (?, ?, ?, ?, ?, ?, 1)
        `, [userId, item.kode, item.nama, item.sks, item.dosen, item.warna]);
        const courseId = resCourse.lastInsertRowid;

        for (const g of item.grades) {
          db.run(`
            INSERT INTO grades (id_course, jenis_nilai, nilai, bobot)
            VALUES (?, ?, ?, ?)
          `, [courseId, g.jenis, g.nilai, g.bobot]);
        }
      }
    }

    // 3. Check Semester 2 courses
    const sem2Count = db.get("SELECT COUNT(*) as count FROM courses WHERE id_user = ? AND semester = 2", [userId]);
    if (!sem2Count || sem2Count.count === 0) {
      console.log(`Populating Semester 2 courses and grades for ${student.nama}...`);
      const sem2Courses = [
        {
          kode: 'TI201', nama: 'Struktur Data Lanjutan', sks: 3, dosen: 'Eko Prasetyo, S.Kom., M.T.', warna: '#6366f1',
          grades: [
            { jenis: 'Tugas Binary Search Tree', bobot: 25, nilai: 88 },
            { jenis: 'Kuis Kompleksitas Big-O', bobot: 15, nilai: 84 },
            { jenis: 'UTS Praktik Tree & Graph', bobot: 30, nilai: 86 },
            { jenis: 'UAS Algoritma Dijkstra', bobot: 30, nilai: 88 }
          ]
        },
        {
          kode: 'TI202', nama: 'Sistem Basis Data I', sks: 3, dosen: 'Ahmad Fauzi, M.Kom.', warna: '#0ea5e9',
          grades: [
            { jenis: 'Tugas Desain ERD & Relasi', bobot: 25, nilai: 82 },
            { jenis: 'Kuis Normalisasi 1NF-3NF', bobot: 25, nilai: 80 },
            { jenis: 'UTS Sintaks SQL DDL/DML', bobot: 25, nilai: 82 },
            { jenis: 'UAS Proyek Skema Toko Buku', bobot: 25, nilai: 82 }
          ]
        },
        {
          kode: 'TI203', nama: 'Sistem Operasi & Arsitektur Linux', sks: 3, dosen: 'Raden Arief, M.Kom.', warna: '#10b981',
          grades: [
            { jenis: 'Tugas Bash Shell Scripting', bobot: 30, nilai: 82 },
            { jenis: 'UTS Manajemen Proses & Thread', bobot: 35, nilai: 78 },
            { jenis: 'UAS Virtual Memory & Paging', bobot: 35, nilai: 80 }
          ]
        },
        {
          kode: 'TI204', nama: 'Organisasi & Arsitektur Komputer', sks: 3, dosen: 'Bambang Sudarto, M.T.', warna: '#f59e0b',
          grades: [
            { jenis: 'Tugas Pemrograman Assembly', bobot: 30, nilai: 78 },
            { jenis: 'UTS ALU & Datapath MIPS', bobot: 35, nilai: 76 },
            { jenis: 'UAS Pipelining & Cache', bobot: 35, nilai: 79 }
          ]
        },
        {
          kode: 'TI205', nama: 'Probabilitas & Statistika Terapan', sks: 3, dosen: 'Nurul Hidayati, M.T.', warna: '#ec4899',
          grades: [
            { jenis: 'Tugas Pengolahan Data SPSS', bobot: 25, nilai: 90 },
            { jenis: 'Kuis Distribusi Poisson & Normal', bobot: 25, nilai: 86 },
            { jenis: 'UTS Hipotesis Uji T & Z', bobot: 25, nilai: 88 },
            { jenis: 'UAS Analisis Regresi Berganda', bobot: 25, nilai: 88 }
          ]
        },
        {
          kode: 'TI206', nama: 'Pancasila & Kewarganegaraan', sks: 2, dosen: 'Dra. Endang W., M.Hum.', warna: '#8b5cf6',
          grades: [
            { jenis: 'Makalah Analisis Konstitusi', bobot: 40, nilai: 92 },
            { jenis: 'UTS Demokrasi & Hak Asasi', bobot: 30, nilai: 90 },
            { jenis: 'UAS Ketahanan Nasional', bobot: 30, nilai: 91 }
          ]
        },
        {
          kode: 'TI207', nama: 'Bahasa Indonesia Penulisan Ilmiah', sks: 3, dosen: 'M. Yusuf, M.Pd.', warna: '#14b8a6',
          grades: [
            { jenis: 'Tugas Ringkasan Artikel Jurnal', bobot: 30, nilai: 85 },
            { jenis: 'UTS Tata Bahasa EYD & Paragraf', bobot: 35, nilai: 82 },
            { jenis: 'UAS Mini Proposal Penelitian', bobot: 35, nilai: 83 }
          ]
        }
      ];

      for (const item of sem2Courses) {
        const resCourse = db.run(`
          INSERT INTO courses (id_user, kode_mk, nama_mk, sks, dosen, warna, semester)
          VALUES (?, ?, ?, ?, ?, ?, 2)
        `, [userId, item.kode, item.nama, item.sks, item.dosen, item.warna]);
        const courseId = resCourse.lastInsertRowid;

        for (const g of item.grades) {
          db.run(`
            INSERT INTO grades (id_course, jenis_nilai, nilai, bobot)
            VALUES (?, ?, ?, ?)
          `, [courseId, g.jenis, g.nilai, g.bobot]);
        }
      }
    }

    // 4. Populate semester_history table
    const existingHistory = db.all("SELECT semester FROM semester_history WHERE id_user = ?", [userId]);
    const existingSemesters = existingHistory.map(h => h.semester);

    // Semester 1 history
    if (!existingSemesters.includes(1)) {
      db.run(`
        INSERT INTO semester_history (id_user, semester, tahun_ajaran, total_sks, ips, ipk_kumulatif, status_semester, predikat, catatan)
        VALUES (?, 1, '2024/2025 Ganjil', 20, 3.83, 3.83, 'Selesai', 'Dengan Pujian (Magna Cumlaude)', 'Prestasi prima pada seluruh mata kuliah fondasi algoritma dan dasar komputasi.')
      `, [userId]);
    }

    // Semester 2 history
    if (!existingSemesters.includes(2)) {
      db.run(`
        INSERT INTO semester_history (id_user, semester, tahun_ajaran, total_sks, ips, ipk_kumulatif, status_semester, predikat, catatan)
        VALUES (?, 2, '2024/2025 Genap', 20, 3.70, 3.76, 'Selesai', 'Sangat Memuaskan', 'Konsistensi tinggi pada bidang struktur data lanjutan, arsitektur komputer, dan sistem operasi.')
      `, [userId]);
    }

    // Semester 3 history (Active)
    if (!existingSemesters.includes(3)) {
      db.run(`
        INSERT INTO semester_history (id_user, semester, tahun_ajaran, total_sks, ips, ipk_kumulatif, status_semester, predikat, catatan)
        VALUES (?, 3, '2025/2026 Ganjil', 19, 3.78, 3.77, 'Aktif', 'Sangat Memuaskan', 'Semester aktif berjalan dengan fokus utama Pemrograman Berorientasi Objek (PBO Java) dan Rekayasa Perangkat Lunak.')
      `, [userId]);
    }
  }

  db.save();
  console.log('✅ Academic Semester History Seeding Complete!');
}

module.exports = { seedSemesterHistory };

if (require.main === module) {
  seedSemesterHistory().then(() => process.exit(0)).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
