const bcrypt = require('bcryptjs');
const { initDatabase, db } = require('./config/database');

async function runSeed() {
  await initDatabase();

  console.log('Seeding initial data for Aura Improvement...');

  // Check if users table already has data
  const existingUser = db.get('SELECT COUNT(*) as count FROM users');
  if (existingUser && existingUser.count > 0) {
    console.log(`Database already has ${existingUser.count} users. Skipping seed.`);
    return;
  }

  const salt = bcrypt.genSaltSync(10);
  const adminPass = bcrypt.hashSync('admin123', salt);
  const studentPass = bcrypt.hashSync('mahasiswa123', salt);

  // 1. Users
  const adminUser = db.run(`
    INSERT INTO users (nama, nim, email, password, prodi, semester, role, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'Administrator Akademik',
    'ADMIN001',
    'admin@aura.ac.id',
    adminPass,
    'Teknik Informatika PENS',
    0,
    'admin',
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&h=200&q=80'
  ]);

  const galangUser = db.run(`
    INSERT INTO users (nama, nim, email, password, prodi, semester, role, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'Galang Dwi Bagus Kurniawan',
    '3125521055',
    'galang@aura.ac.id',
    studentPass,
    'D3 Teknik Informatika PSDKU Lamongan PENS',
    3,
    'mahasiswa',
    'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=200&h=200&q=80'
  ]);

  const revanoUser = db.run(`
    INSERT INTO users (nama, nim, email, password, prodi, semester, role, avatar)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    'Revano Ananda Wijaya',
    '3125521038',
    'revano@aura.ac.id',
    studentPass,
    'D3 Teknik Informatika PSDKU Lamongan PENS',
    3,
    'mahasiswa',
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80'
  ]);

  const adminId = adminUser.lastInsertRowid;
  const galangId = galangUser.lastInsertRowid;

  // 2. Courses for Galang
  const coursesData = [
    { kode: 'TI301', nama: 'Pemrograman Berorientasi Objek', sks: 3, dosen: 'Yunia Ikawati, S.ST, M.Tr.Kom.', warna: '#6366f1' },
    { kode: 'TI302', nama: 'Desain Basis Data Relasional', sks: 3, dosen: 'Ahmad Fauzi, M.Kom.', warna: '#0ea5e9' },
    { kode: 'TI303', nama: 'Rekayasa Perangkat Lunak', sks: 3, dosen: 'Nurul Hidayati, M.T.', warna: '#10b981' },
    { kode: 'TI304', nama: 'Jaringan Komputer & Komunikasi', sks: 3, dosen: 'Budi Santoso, M.Kom.', warna: '#f59e0b' },
    { kode: 'TI305', nama: 'Struktur Data & Algoritma', sks: 3, dosen: 'Eko Prasetyo, S.Kom., M.T.', warna: '#ec4899' },
    { kode: 'TI306', nama: 'Workshop Pengembangan Web', sks: 4, dosen: 'Rizky Pratama, M.Kom.', warna: '#8b5cf6' }
  ];

  const courseIds = [];
  for (const c of coursesData) {
    const res = db.run(`
      INSERT INTO courses (id_user, kode_mk, nama_mk, sks, dosen, warna)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [galangId, c.kode, c.nama, c.sks, c.dosen, c.warna]);
    courseIds.push(res.lastInsertRowid);
  }

  // 3. Schedules
  const schedulesData = [
    { courseIdx: 0, hari: 'Senin', mulai: '08:00', selesai: '10:30', ruangan: 'Lab Komputer 2' },
    { courseIdx: 1, hari: 'Senin', mulai: '13:00', selesai: '15:30', ruangan: 'Gedung B Lt. 3' },
    { courseIdx: 2, hari: 'Selasa', mulai: '08:00', selesai: '10:30', ruangan: 'R. Teori 204' },
    { courseIdx: 3, hari: 'Rabu', mulai: '09:40', selesai: '12:10', ruangan: 'Lab Jaringan' },
    { courseIdx: 4, hari: 'Kamis', mulai: '08:00', selesai: '10:30', ruangan: 'Gedung A Lt. 2' },
    { courseIdx: 5, hari: 'Jumat', mulai: '08:00', selesai: '11:30', ruangan: 'Lab Multimedia' }
  ];

  for (const s of schedulesData) {
    db.run(`
      INSERT INTO schedules (id_course, hari, jam_mulai, jam_selesai, ruangan)
      VALUES (?, ?, ?, ?, ?)
    `, [courseIds[s.courseIdx], s.hari, s.mulai, s.selesai, s.ruangan]);
  }

  // Helper date calculation
  const now = new Date();
  const formatIso = (d) => d.toISOString().replace('T', ' ').substring(0, 19);
  const addDays = (d, days) => {
    const res = new Date(d);
    res.setDate(res.getDate() + days);
    return res;
  };

  // 4. Tasks
  const tasksData = [
    {
      courseIdx: 0,
      judul: 'Tugas OOP: Implementasi Enkapsulasi, Pewarisan & Polimorfisme',
      deskripsi: 'Membuat program simulasi sistem perbankan Java dengan konsep abstraksi dan interface.',
      deadline: formatIso(addDays(now, 2)),
      prioritas: 'Tinggi',
      status: 'Dalam Proses'
    },
    {
      courseIdx: 1,
      judul: 'Tugas Normalisasi Basis Data 1NF s.d. BCNF',
      deskripsi: 'Menganalisis tabel faktur transaksi penjualan dan mendekomposisi hingga memenuhi standar 3NF.',
      deadline: formatIso(addDays(now, 4)),
      prioritas: 'Sedang',
      status: 'Belum Selesai'
    },
    {
      courseIdx: 2,
      judul: 'Perancangan Diagram Use Case & Activity Diagram',
      deskripsi: 'Menyusun dokumen SRS dan perancangan use case untuk sistem informasi perpustakaan.',
      deadline: formatIso(addDays(now, -1)),
      prioritas: 'Tinggi',
      status: 'Selesai',
      completed_at: formatIso(addDays(now, -1))
    },
    {
      courseIdx: 3,
      judul: 'Praktikum Analisis Paket dengan Wireshark',
      deskripsi: 'Merekam capture lalu lintas protokol TCP Three-way Handshake dan menganalisis payload.',
      deadline: formatIso(addDays(now, 5)),
      prioritas: 'Sedang',
      status: 'Belum Selesai'
    },
    {
      courseIdx: 4,
      judul: 'Implementasi Binary Search Tree & AVL Tree',
      deskripsi: 'Membuat modul rotasi kiri-kanan pada AVL Tree untuk menjaga keseimbangan tree.',
      deadline: formatIso(addDays(now, 3)),
      prioritas: 'Tinggi',
      status: 'Dalam Proses'
    },
    {
      courseIdx: 5,
      judul: 'Slicing UI Responsive Dashboard Aura',
      deskripsi: 'Membangun antarmuka modern dengan Tailwind CSS, grid responsif, dan dark/light friendly colors.',
      deadline: formatIso(addDays(now, -2)),
      prioritas: 'Tinggi',
      status: 'Selesai',
      completed_at: formatIso(addDays(now, -2))
    }
  ];

  for (const t of tasksData) {
    db.run(`
      INSERT INTO tasks (id_course, judul, deskripsi, deadline, prioritas, status, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [courseIds[t.courseIdx], t.judul, t.deskripsi, t.deadline, t.prioritas, t.status, t.completed_at || null]);
  }

  // 5. Grades
  const gradesData = [
    // PBO (course 0)
    { courseIdx: 0, jenis: 'Tugas 1 (Class & Object)', nilai: 90, bobot: 20 },
    { courseIdx: 0, jenis: 'Kuis 1 (Encapsulation)', nilai: 85, bobot: 15 },
    { courseIdx: 0, jenis: 'UTS Praktik', nilai: 88, bobot: 30 },
    { courseIdx: 0, jenis: 'Proyek Semester (PBO)', nilai: 92, bobot: 35 },
    // Basis Data (course 1)
    { courseIdx: 1, jenis: 'Tugas ERD & Relasi', nilai: 88, bobot: 25 },
    { courseIdx: 1, jenis: 'Kuis SQL Query', nilai: 82, bobot: 15 },
    { courseIdx: 1, jenis: 'UTS Teori & Praktik', nilai: 85, bobot: 30 },
    { courseIdx: 1, jenis: 'Tugas Besar Database', nilai: 90, bobot: 30 },
    // RPL (course 2)
    { courseIdx: 2, jenis: 'Tugas SRS & Use Case', nilai: 92, bobot: 25 },
    { courseIdx: 2, jenis: 'Kuis Agile & Scrum', nilai: 88, bobot: 15 },
    { courseIdx: 2, jenis: 'UTS Analisis Sistem', nilai: 86, bobot: 30 },
    { courseIdx: 2, jenis: 'Dokumentasi Proyek RPL', nilai: 90, bobot: 30 },
    // Jaringan Komputer (course 3)
    { courseIdx: 3, jenis: 'Praktikum Krimping Kabel', nilai: 85, bobot: 20 },
    { courseIdx: 3, jenis: 'Kuis Subnetting CIDR', nilai: 78, bobot: 15 },
    { courseIdx: 3, jenis: 'UTS Jaringan Komputer', nilai: 80, bobot: 30 },
    { courseIdx: 3, jenis: 'Simulasi Cisco Packet Tracer', nilai: 84, bobot: 35 },
    // Struktur Data (course 4)
    { courseIdx: 4, jenis: 'Tugas Linked List & Stack', nilai: 88, bobot: 25 },
    { courseIdx: 4, jenis: 'Kuis Rekursif & Queue', nilai: 84, bobot: 15 },
    { courseIdx: 4, jenis: 'UTS Struktur Data', nilai: 87, bobot: 30 },
    { courseIdx: 4, jenis: 'Implementasi Algoritma Graf', nilai: 89, bobot: 30 },
    // Workshop Web (course 5)
    { courseIdx: 5, jenis: 'Tugas Layouting HTML/CSS', nilai: 94, bobot: 20 },
    { courseIdx: 5, jenis: 'Kuis Javascript DOM', nilai: 90, bobot: 15 },
    { courseIdx: 5, jenis: 'UTS Pembuatan Web App', nilai: 92, bobot: 30 },
    { courseIdx: 5, jenis: 'Proyek Aplikasi Web Lengkap', nilai: 95, bobot: 35 }
  ];

  for (const g of gradesData) {
    db.run(`
      INSERT INTO grades (id_course, jenis_nilai, nilai, bobot)
      VALUES (?, ?, ?, ?)
    `, [courseIds[g.courseIdx], g.jenis, g.nilai, g.bobot]);
  }

  // 6. Academic Goals
  const goalsData = [
    { jenis: 'Target IPK Kumulatif', nilai: 3.85, deadline: '2026-12-31', status: 'Dalam Proses' },
    { jenis: 'Target IPS Semester 3', nilai: 3.80, deadline: '2026-12-31', status: 'Dalam Proses' },
    { jenis: 'Target Nilai A PBO (>=85)', nilai: 88.0, deadline: '2026-11-30', status: 'Tercapai' },
    { jenis: 'Target Nilai A Workshop Web', nilai: 90.0, deadline: '2026-12-15', status: 'Tercapai' }
  ];

  for (const goal of goalsData) {
    db.run(`
      INSERT INTO academic_goals (id_user, jenis_target, nilai_target, deadline, status)
      VALUES (?, ?, ?, ?, ?)
    `, [galangId, goal.jenis, goal.nilai, goal.deadline, goal.status]);
  }

  // 7. Study Notes
  const notesData = [
    {
      courseIdx: 0,
      judul: 'Ringkasan 4 Pilar OOP dalam Java',
      isi: `1. Encapsulation (Enkapsulasi): Membungkus data (atribut) dan metode dalam satu unit (class), serta membatasi akses langsung dengan access modifier (private, protected, public) dan getter/setter.
2. Inheritance (Pewarisan): Kemampuan class turunan (subclass) mewarisi atribut dan method dari class induk (superclass) menggunakan keyword 'extends'.
3. Polymorphism (Polimorfisme): Kemampuan suatu method memiliki banyak bentuk (Method Overloading: nama sama parameter berbeda; Method Overriding: method superclass diimplementasikan ulang di subclass).
4. Abstraction (Abstraksi): Menyembunyikan detail implementasi dan hanya menampilkan fungsi penting menggunakan abstract class atau interface.`,
      tanggal: '2026-10-15'
    },
    {
      courseIdx: 1,
      judul: 'Tahapan Normalisasi Basis Data (1NF - 3NF)',
      isi: `• 1NF (First Normal Form): Setiap kolom bernilai atomik (tidak ada multivalue/repeating group) dan memiliki primary key unik.
• 2NF (Second Normal Form): Memenuhi 1NF dan tidak memiliki Partial Functional Dependency (semua atribut non-key harus bergantung penuh pada seluruh composite primary key).
• 3NF (Third Normal Form): Memenuhi 2NF dan tidak memiliki Transitive Dependency (tidak ada atribut non-key yang bergantung pada atribut non-key lainnya: A -> B dan B -> C).`,
      tanggal: '2026-10-16'
    },
    {
      courseIdx: 3,
      judul: 'Konsep TCP 3-Way Handshake & Subnetting CIDR',
      isi: `Proses 3-Way Handshake TCP:
1. SYN: Klien mengirim paket SYN dengan sequence number x.
2. SYN-ACK: Server membalas paket SYN-ACK dengan sequence number y dan acknowledgment x+1.
3. ACK: Klien mengonfirmasi dengan mengirim paket ACK y+1. Koneksi TCP established!

Rumus Subnetting IPv4:
- Jumlah Subnet = 2^x (x = jumlah bit 1 pada host ID yang dipinjam)
- Jumlah Host per Subnet = 2^y - 2 (y = jumlah bit 0 pada subnet mask)`,
      tanggal: '2026-10-17'
    }
  ];

  for (const n of notesData) {
    db.run(`
      INSERT INTO study_notes (id_course, judul, isi, tanggal)
      VALUES (?, ?, ?, ?)
    `, [courseIds[n.courseIdx], n.judul, n.isi, n.tanggal]);
  }

  // 8. Study Sessions (Focus Timer)
  const sessionsData = [
    { courseIdx: 0, durasi: 50, tanggal: formatIso(addDays(now, -4)), catatan: 'Pemrograman OOP Java - Latihan polymorfisme' },
    { courseIdx: 1, durasi: 25, tanggal: formatIso(addDays(now, -3)), catatan: 'Review query relasional SQL join & index' },
    { courseIdx: 2, durasi: 50, tanggal: formatIso(addDays(now, -3)), catatan: 'Penyusunan use case diagram dan skenario alur' },
    { courseIdx: 3, durasi: 25, tanggal: formatIso(addDays(now, -2)), catatan: 'Latihan perhitungan subnetting CIDR /27' },
    { courseIdx: 5, durasi: 75, tanggal: formatIso(addDays(now, -1)), catatan: 'Slicing UI frontend Tailwind dan responsive testing' },
    { courseIdx: 0, durasi: 50, tanggal: formatIso(now), catatan: 'Persiapan tugas enkapsulasi dan debugging Java' }
  ];

  for (const s of sessionsData) {
    db.run(`
      INSERT INTO study_sessions (id_user, id_course, durasi_menit, tanggal, catatan)
      VALUES (?, ?, ?, ?, ?)
    `, [galangId, courseIds[s.courseIdx], s.durasi, s.tanggal, s.catatan]);
  }

  // 9. Aura Scores
  const rincianScore = JSON.stringify({
    taskCompletionRate: 92,
    goalProgress: 88,
    studyConsistency: 85,
    gradeAverage: 88.4,
    weightSummary: 'Tugas (30%), Target (20%), Konsistensi (25%), Nilai (25%)'
  });

  db.run(`
    INSERT INTO aura_scores (id_user, periode, skor, rincian, created_at)
    VALUES (?, ?, ?, ?, ?)
  `, [
    galangId,
    'Minggu 3 - Oktober 2026',
    88.5,
    rincianScore,
    formatIso(now)
  ]);

  // 10. Notifications
  const notifsData = [
    {
      pesan: 'Tugas: "Implementasi Enkapsulasi & Pewarisan Java" batas waktu tersisa 2 hari lagi.',
      waktu: formatIso(now),
      dibaca: 0,
      tipe: 'deadline'
    },
    {
      pesan: 'Jadwal Hari Ini: Pemrograman Berorientasi Objek di Lab Komputer 2 (08:00 - 10:30).',
      waktu: formatIso(now),
      dibaca: 0,
      tipe: 'jadwal'
    },
    {
      pesan: 'Aura Score mingguan Anda telah diperbarui menjadi 88.5 (Kategori: Sangat Baik)!',
      waktu: formatIso(addDays(now, -1)),
      dibaca: 1,
      tipe: 'score'
    },
    {
      pesan: 'Tips Belajar baru telah dipublikasikan oleh Admin: "Teknik Pomodoro untuk Mahasiswa IT".',
      waktu: formatIso(addDays(now, -2)),
      dibaca: 1,
      tipe: 'tips'
    }
  ];

  for (const notif of notifsData) {
    db.run(`
      INSERT INTO notifications (id_user, pesan, waktu, dibaca, tipe)
      VALUES (?, ?, ?, ?, ?)
    `, [galangId, notif.pesan, notif.waktu, notif.dibaca, notif.tipe]);
  }

  // 11. AI Evaluations
  const aiKesimpulan = `Berdasarkan analisis komprehensif terhadap performa akademik mahasiswa pada periode Oktober 2026, mahasiswa menunjukkan perkembangan belajar yang sangat dinamis, teratur, dan berdedikasi tinggi. Total 6 mata kuliah semester 3 berjalan lancar dengan estimasi Indeks Prestasi Semester (IPS) mencapai 3.82.`;
  const aiSaran = `1. Pertahankan ritme belajar teknik Pomodoro 25/50 menit per sesi, fokuskan pada modul Jaringan Komputer terutama topik subnetting.
2. Selesaikan draf tugas normalisasi database sebelum batas H-2 agar memiliki waktu verifikasi anomali pembaruan tabel.
3. Pertahankan standar kualitas pengerjaan proyek Workshop Web yang sudah berpredikat A+.`;
  const aiKekuatan = `• Kedisiplinan penyelesaian tugas tepat waktu mencapai 92%.
• Pemahaman konsep dasar pemrograman berorientasi objek (PBO) dan workshop web sangat unggul (rata-rata nilai > 90).
• Manajemen catatan materi tersusun rapi dan terstruktur memudahkan review materi.`;
  const aiKelemahan = `• Waktu belajar mandiri untuk mata kuliah Jaringan Komputer masih relatif minim dibandingkan mata kuliah koding.
• Penguasaan kalkulasi subnetting CIDR masih perlu latihan repetitif agar lebih cepat dan presisi.`;

  db.run(`
    INSERT INTO ai_evaluations (id_user, periode, kesimpulan, saran, kekuatan, kelemahan, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [galangId, 'Oktober 2026', aiKesimpulan, aiSaran, aiKekuatan, aiKelemahan, formatIso(now)]);

  // 12. Study Tips (Managed by Admin)
  const tipsData = [
    {
      judul: 'Teknik Pomodoro untuk Mahasiswa IT',
      isi: 'Belajar programming atau materi teknis seringkali melelahkan otak jika dilakukan non-stop. Terapkan siklus 25 menit fokus penuh (tanpa membuka media sosial/notifikasi), dilanjutkan istirahat 5 menit untuk peregangan mata. Setelah 4 siklus, ambil istirahat panjang 15-20 menit.',
      kategori: 'Metode Belajar'
    },
    {
      judul: 'Strategi Menguasai Pemrograman Berorientasi Objek (PBO)',
      isi: 'Jangan sekadar menghafal sintaks! Pahami analogi dunia nyata: blueprint rumah adalah Class, sedangkan rumah fisik yang dibangun adalah Object. Latihlah pembuatan diagram relasi antar objek (UML Class Diagram) sebelum mulai menulis kode di IDE.',
      kategori: 'Tips Akademik'
    },
    {
      judul: 'Tips Mengatur Deadline Tugas Perkuliahan Anti Keteteran',
      isi: 'Gunakan aturan H-2 (Dua hari sebelum batas pengumpulan tugas sudah harus tuntas 90%). Gunakan waktu 2 hari tersisa untuk proofreading, pengujian skenario error, dan memastikan format laporan atau repository kode sudah rapi sesuai petunjuk dosen.',
      kategori: 'Manajemen Waktu'
    },
    {
      judul: 'Menjaga Kesehatan Mental & Pola Tidur Saat Minggu Ujian',
      isi: 'Sistem Kebut Semalam (SKS) terbukti menurunkan fungsi kognitif hingga 40% saat menghadapi soal analitis atau praktikum koding. Pastikan tidur minimal 6-7 jam sehari, minum air putih yang cukup, dan review catatan belajar ringkas di pagi hari.',
      kategori: 'Kesehatan & Kebiasaan'
    }
  ];

  for (const tip of tipsData) {
    db.run(`
      INSERT INTO study_tips (id_user, judul, isi, kategori)
      VALUES (?, ?, ?, ?)
    `, [adminId, tip.judul, tip.isi, tip.kategori]);
  }

  console.log('Seed data successfully inserted!');
}

if (require.main === module) {
  runSeed().then(() => {
    console.log('Seed completed.');
    process.exit(0);
  }).catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}

module.exports = { runSeed };
