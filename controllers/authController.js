const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/database');
const { JWT_SECRET } = require('../middleware/auth');

function generateToken(user) {
  return jwt.sign(
    {
      id_user: user.id_user,
      email: user.email,
      role: user.role
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

exports.register = (req, res) => {
  try {
    const { nama, nim, email, password, prodi, semester, role } = req.body;

    if (!nama || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi.' });
    }

    // Check if email already exists
    const existing = db.get('SELECT id_user FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email sudah terdaftar. Silakan gunakan email lain.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    const assignedRole = role === 'admin' ? 'admin' : 'mahasiswa';
    const userSemester = semester ? parseInt(semester) : 1;

    const result = db.run(`
      INSERT INTO users (nama, nim, email, password, prodi, semester, role, avatar)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      nama.trim(),
      nim ? nim.trim() : null,
      email.trim().toLowerCase(),
      hashedPassword,
      prodi ? prodi.trim() : 'Teknik Informatika',
      userSemester,
      assignedRole,
      'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&h=200&q=80'
    ]);

    const newUser = db.get('SELECT id_user, nama, nim, email, prodi, semester, role, avatar FROM users WHERE id_user = ?', [result.lastInsertRowid]);
    const token = generateToken(newUser);

    // Initial welcome notification
    db.run(`
      INSERT INTO notifications (id_user, pesan, tipe)
      VALUES (?, ?, ?)
    `, [newUser.id_user, 'Selamat datang di Aura Improvement! Profil akademik Anda berhasil dikonfigurasi.', 'sistem']);

    // Set initial target IPS if provided
    if (req.body.target_ips) {
      const targetIps = parseFloat(req.body.target_ips) || 3.85;
      db.run(`
        INSERT INTO academic_goals (id_user, jenis_target, nilai_target, deadline, status)
        VALUES (?, 'Target Indeks Prestasi (IPS)', ?, DATE('now', '+6 months'), 'Dalam Proses')
      `, [newUser.id_user, targetIps]);
    }

    // Set initial academic interest / focus if provided
    if (req.body.bidang_minat) {
      db.run(`
        INSERT INTO notifications (id_user, pesan, tipe)
        VALUES (?, ?, ?)
      `, [newUser.id_user, `Minat keahlian utama diset: ${req.body.bidang_minat}. Asisten AI siap mendampingi target belajar Anda.`, 'akademik']);
    }

    // Initialize base Aura Score
    const now = new Date();
    const defaultPeriode = `Minggu ${Math.ceil(now.getDate() / 7)} - ${now.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}`;
    const baseRincian = JSON.stringify({
      skor_tugas: 25,
      skor_kehadiran: 20,
      skor_timer: 15,
      skor_nilai: 20,
      total: 80,
      badge: 'Aura Biru (Konsisten)',
      keterangan: 'Akun akademik aktif. Mulai selesaikan tugas dan sesi belajar untuk menambah poin Aura!'
    });

    db.run(`
      INSERT INTO aura_scores (id_user, periode, skor, rincian)
      VALUES (?, ?, 80, ?)
    `, [newUser.id_user, defaultPeriode, baseRincian]);

    return res.status(201).json({
      success: true,
      message: 'Registrasi akun berhasil!',
      data: {
        token,
        user: newUser
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ success: false, message: 'Gagal melakukan registrasi: ' + err.message });
  }
};

exports.login = (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi.' });
    }

    const user = db.get('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email atau password tidak sesuai.' });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email atau password tidak sesuai.' });
    }

    const safeUser = {
      id_user: user.id_user,
      nama: user.nama,
      nim: user.nim,
      email: user.email,
      prodi: user.prodi,
      semester: user.semester,
      role: user.role,
      avatar: user.avatar
    };

    const token = generateToken(safeUser);

    return res.json({
      success: true,
      message: 'Login berhasil!',
      data: {
        token,
        user: safeUser
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ success: false, message: 'Gagal melakukan login: ' + err.message });
  }
};

exports.getMe = (req, res) => {
  return res.json({
    success: true,
    data: req.user
  });
};

exports.updateProfile = (req, res) => {
  try {
    const { nama, nim, prodi, semester, avatar, password } = req.body;
    const userId = req.user.id_user;

    let updateSql = 'UPDATE users SET nama = ?, nim = ?, prodi = ?, semester = ?, avatar = ? WHERE id_user = ?';
    let params = [
      nama ? nama.trim() : req.user.nama,
      nim !== undefined ? nim : req.user.nim,
      prodi ? prodi.trim() : req.user.prodi,
      semester ? parseInt(semester) : req.user.semester,
      avatar ? avatar.trim() : req.user.avatar,
      userId
    ];

    if (password && password.trim().length > 0) {
      const salt = bcrypt.genSaltSync(10);
      const hashedPassword = bcrypt.hashSync(password.trim(), salt);
      updateSql = 'UPDATE users SET nama = ?, nim = ?, prodi = ?, semester = ?, avatar = ?, password = ? WHERE id_user = ?';
      params = [
        nama ? nama.trim() : req.user.nama,
        nim !== undefined ? nim : req.user.nim,
        prodi ? prodi.trim() : req.user.prodi,
        semester ? parseInt(semester) : req.user.semester,
        avatar ? avatar.trim() : req.user.avatar,
        hashedPassword,
        userId
      ];
    }

    db.run(updateSql, params);

    const updatedUser = db.get('SELECT id_user, nama, nim, email, prodi, semester, role, avatar FROM users WHERE id_user = ?', [userId]);

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: updatedUser
    });
  } catch (err) {
    console.error('Update profile error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui profil: ' + err.message });
  }
};

exports.quickSwitch = (req, res) => {
  try {
    const { role, email } = req.body;
    let targetEmail = email;

    if (!targetEmail) {
      if (role === 'admin') {
        targetEmail = 'admin@aura.ac.id';
      } else {
        targetEmail = 'galang@aura.ac.id';
      }
    }

    const user = db.get('SELECT id_user, nama, nim, email, prodi, semester, role, avatar FROM users WHERE email = ?', [targetEmail]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User demo tidak ditemukan.' });
    }

    const token = generateToken(user);
    return res.json({
      success: true,
      message: `Beralih ke akun ${user.nama} (${user.role})`,
      data: {
        token,
        user
      }
    });
  } catch (err) {
    console.error('Quick switch error:', err);
    return res.status(500).json({ success: false, message: 'Gagal beralih akun: ' + err.message });
  }
};
