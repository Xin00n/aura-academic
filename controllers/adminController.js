const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { db } = require('../config/database');
const { getAiConfig } = require('../config/aiConfig');

exports.getStats = (req, res) => {
  try {
    const totalUsers = db.get('SELECT COUNT(*) as count FROM users')?.count || 0;
    const totalMahasiswa = db.get("SELECT COUNT(*) as count FROM users WHERE role = 'mahasiswa'")?.count || 0;
    const totalAdmin = db.get("SELECT COUNT(*) as count FROM users WHERE role = 'admin'")?.count || 0;

    const totalCourses = db.get('SELECT COUNT(*) as count FROM courses')?.count || 0;
    const totalTasks = db.get('SELECT COUNT(*) as count FROM tasks')?.count || 0;
    const completedTasks = db.get("SELECT COUNT(*) as count FROM tasks WHERE status = 'Selesai'")?.count || 0;

    const studyMinutesResult = db.get('SELECT SUM(durasi_menit) as total FROM study_sessions');
    const totalStudyMinutes = studyMinutesResult?.total || 0;

    const totalNotes = db.get('SELECT COUNT(*) as count FROM study_notes')?.count || 0;
    const totalTips = db.get('SELECT COUNT(*) as count FROM study_tips')?.count || 0;

    const avgScoreResult = db.get('SELECT AVG(skor) as avg FROM aura_scores');
    const avgAuraScore = avgScoreResult?.avg ? Math.round(avgScoreResult.avg * 10) / 10 : 0.0;

    // 7-day platform study activity
    const dailyActivity = [];
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];
      const minutes = db.get(`SELECT SUM(durasi_menit) as m FROM study_sessions WHERE tanggal LIKE ?`, [`${dateStr}%`])?.m || 0;
      dailyActivity.push({
        date: dateStr,
        day: dayName,
        minutes: minutes,
        hours: Math.round((minutes / 60) * 10) / 10
      });
    }

    // Aura score distribution
    const allScores = db.all('SELECT skor FROM aura_scores');
    const scoreDistribution = {
      emas: allScores.filter(s => s.skor >= 90).length,
      biru: allScores.filter(s => s.skor >= 80 && s.skor < 90).length,
      hijau: allScores.filter(s => s.skor >= 70 && s.skor < 80).length,
      kuning: allScores.filter(s => s.skor < 70).length
    };

    // Course completion summary
    const coursesSummary = db.all(`
      SELECT c.kode_mk, c.nama_mk, c.warna,
             COUNT(t.id_task) as total_tasks,
             SUM(CASE WHEN t.status = 'Selesai' THEN 1 ELSE 0 END) as completed_tasks
      FROM courses c
      LEFT JOIN tasks t ON c.id_course = t.id_course
      GROUP BY c.id_course
      LIMIT 6
    `);

    // Table counts for System Health
    const tablesHealth = [
      { name: 'users', count: totalUsers },
      { name: 'courses', count: totalCourses },
      { name: 'schedules', count: db.get('SELECT COUNT(*) as c FROM schedules')?.c || 0 },
      { name: 'tasks', count: totalTasks },
      { name: 'grades', count: db.get('SELECT COUNT(*) as c FROM grades')?.c || 0 },
      { name: 'academic_goals', count: db.get('SELECT COUNT(*) as c FROM academic_goals')?.c || 0 },
      { name: 'study_notes', count: totalNotes },
      { name: 'study_sessions', count: db.get('SELECT COUNT(*) as c FROM study_sessions')?.c || 0 },
      { name: 'aura_scores', count: allScores.length },
      { name: 'notifications', count: db.get('SELECT COUNT(*) as c FROM notifications')?.c || 0 },
      { name: 'ai_evaluations', count: db.get('SELECT COUNT(*) as c FROM ai_evaluations')?.c || 0 },
      { name: 'study_tips', count: totalTips }
    ];

    // Recent activity
    const recentUsers = db.all(`
      SELECT id_user, nama, nim, email, role, created_at 
      FROM users 
      ORDER BY id_user DESC LIMIT 5
    `);

    return res.json({
      success: true,
      data: {
        total_users: totalUsers,
        total_mahasiswa: totalMahasiswa,
        total_admin: totalAdmin,
        total_courses: totalCourses,
        total_tasks: totalTasks,
        completed_tasks: completedTasks,
        completion_rate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0,
        total_study_minutes: totalStudyMinutes,
        total_study_hours: Math.round((totalStudyMinutes / 60) * 10) / 10,
        total_notes: totalNotes,
        total_tips: totalTips,
        avg_aura_score: avgAuraScore,
        daily_activity: dailyActivity,
        score_distribution: scoreDistribution,
        courses_summary: coursesSummary,
        tables_health: tablesHealth,
        recent_users: recentUsers,
        ai_config: getAiConfig()
      }
    });
  } catch (err) {
    console.error('Admin getStats error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil statistik sistem: ' + err.message });
  }
};

exports.getUsers = (req, res) => {
  try {
    const users = db.all(`
      SELECT id_user, nama, nim, email, prodi, semester, role, avatar, created_at
      FROM users
      ORDER BY id_user ASC
    `);

    const enhancedUsers = users.map((u) => {
      const coursesCount = db.get('SELECT COUNT(*) as c FROM courses WHERE id_user = ?', [u.id_user])?.c || 0;
      const tasksCount = db.get(`
        SELECT COUNT(*) as c FROM tasks t 
        JOIN courses c ON t.id_course = c.id_course 
        WHERE c.id_user = ?
      `, [u.id_user])?.c || 0;
      const completedTasksCount = db.get(`
        SELECT COUNT(*) as c FROM tasks t 
        JOIN courses c ON t.id_course = c.id_course 
        WHERE c.id_user = ? AND t.status = 'Selesai'
      `, [u.id_user])?.c || 0;
      const studyMinutes = db.get('SELECT SUM(durasi_menit) as s FROM study_sessions WHERE id_user = ?', [u.id_user])?.s || 0;
      const latestScore = db.get('SELECT skor FROM aura_scores WHERE id_user = ? ORDER BY id_score DESC LIMIT 1', [u.id_user])?.skor || null;
      const goalsCount = db.get('SELECT COUNT(*) as c FROM academic_goals WHERE id_user = ?', [u.id_user])?.c || 0;
      const notesCount = db.get(`
        SELECT COUNT(*) as c FROM study_notes n
        JOIN courses c ON n.id_course = c.id_course
        WHERE c.id_user = ?
      `, [u.id_user])?.c || 0;

      const badge = !latestScore ? '-' : (latestScore >= 90 ? 'Aura Emas' : (latestScore >= 80 ? 'Aura Biru' : (latestScore >= 70 ? 'Aura Hijau' : 'Aura Kuning')));

      return {
        ...u,
        courses_count: coursesCount,
        tasks_count: tasksCount,
        completed_tasks_count: completedTasksCount,
        study_minutes: studyMinutes,
        study_hours: Math.round((studyMinutes / 60) * 10) / 10,
        latest_aura_score: latestScore,
        aura_badge: badge,
        goals_count: goalsCount,
        notes_count: notesCount
      };
    });

    return res.json({
      success: true,
      data: enhancedUsers
    });
  } catch (err) {
    console.error('Admin getUsers error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data pengguna: ' + err.message });
  }
};

exports.getUserAcademicDetail = (req, res) => {
  try {
    const { id } = req.params;
    const user = db.get('SELECT id_user, nama, nim, email, prodi, semester, role, avatar, created_at FROM users WHERE id_user = ?', [id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    const courses = db.all('SELECT * FROM courses WHERE id_user = ? ORDER BY id_course ASC', [id]);
    const coursesWithGrades = courses.map(c => {
      const grades = db.all('SELECT * FROM grades WHERE id_course = ?', [c.id_course]);
      let totalBobot = 0;
      let totalNilai = 0;
      grades.forEach(g => {
        totalBobot += g.bobot;
        totalNilai += (g.nilai * (g.bobot / 100));
      });
      const finalScore = totalBobot > 0 ? (totalNilai / (totalBobot / 100)) : 0;
      return {
        ...c,
        grades,
        final_score: Math.round(finalScore * 10) / 10
      };
    });

    const tasks = db.all(`
      SELECT t.*, c.kode_mk, c.nama_mk, c.warna
      FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE c.id_user = ?
      ORDER BY t.deadline ASC
    `, [id]);

    const studySessions = db.all(`
      SELECT s.*, c.kode_mk, c.nama_mk 
      FROM study_sessions s
      LEFT JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_user = ?
      ORDER BY s.tanggal DESC LIMIT 5
    `, [id]);

    const goals = db.all('SELECT * FROM academic_goals WHERE id_user = ? ORDER BY id_goal DESC', [id]);
    const latestScore = db.get('SELECT * FROM aura_scores WHERE id_user = ? ORDER BY id_score DESC LIMIT 1', [id]);
    const latestAi = db.get('SELECT * FROM ai_evaluations WHERE id_user = ? ORDER BY id_eval DESC LIMIT 1', [id]);

    return res.json({
      success: true,
      data: {
        user,
        courses: coursesWithGrades,
        tasks,
        study_sessions: studySessions,
        goals,
        aura_score: latestScore,
        ai_evaluation: latestAi
      }
    });
  } catch (err) {
    console.error('getUserAcademicDetail error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil detail akademik: ' + err.message });
  }
};

exports.createUser = (req, res) => {
  try {
    const { nama, nim, email, password, prodi, semester, role } = req.body;

    if (!nama || !email || !password) {
      return res.status(400).json({ success: false, message: 'Nama, email, dan password wajib diisi.' });
    }

    const existing = db.get('SELECT id_user FROM users WHERE email = ?', [email.trim().toLowerCase()]);
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email sudah terdaftar dalam sistem.' });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);
    const assignedRole = role === 'admin' ? 'admin' : 'mahasiswa';

    const result = db.run(`
      INSERT INTO users (nama, nim, email, password, prodi, semester, role, avatar)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      nama.trim(),
      nim ? nim.trim() : null,
      email.trim().toLowerCase(),
      hashedPassword,
      prodi ? prodi.trim() : 'D3 Teknik Informatika PSDKU Lamongan PENS',
      semester ? parseInt(semester) : 1,
      assignedRole,
      assignedRole === 'admin'
        ? 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'
    ]);

    const newUser = db.get('SELECT id_user, nama, nim, email, prodi, semester, role, avatar FROM users WHERE id_user = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Pengguna baru berhasil ditambahkan.',
      data: newUser
    });
  } catch (err) {
    console.error('Admin createUser error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan pengguna: ' + err.message });
  }
};

exports.updateUser = (req, res) => {
  try {
    const { id } = req.params;
    const { nama, nim, prodi, semester, role, email } = req.body;

    const user = db.get('SELECT * FROM users WHERE id_user = ?', [id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    if (email && email.trim().toLowerCase() !== user.email) {
      const emailExist = db.get('SELECT id_user FROM users WHERE email = ? AND id_user != ?', [email.trim().toLowerCase(), id]);
      if (emailExist) {
        return res.status(400).json({ success: false, message: 'Email sudah digunakan oleh akun lain.' });
      }
    }

    db.run(`
      UPDATE users SET
        nama = ?,
        nim = ?,
        prodi = ?,
        semester = ?,
        role = ?,
        email = ?
      WHERE id_user = ?
    `, [
      nama ? nama.trim() : user.nama,
      nim !== undefined ? (nim ? nim.trim() : null) : user.nim,
      prodi ? prodi.trim() : user.prodi,
      semester ? parseInt(semester) : user.semester,
      role ? role : user.role,
      email ? email.trim().toLowerCase() : user.email,
      id
    ]);

    const updated = db.get('SELECT id_user, nama, nim, email, prodi, semester, role, avatar FROM users WHERE id_user = ?', [id]);

    return res.json({
      success: true,
      message: 'Data pengguna berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Admin updateUser error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui pengguna: ' + err.message });
  }
};

exports.deleteUser = (req, res) => {
  try {
    const { id } = req.params;
    const currentAdminId = req.user.id_user;

    if (parseInt(id) === currentAdminId) {
      return res.status(400).json({ success: false, message: 'Anda tidak dapat menghapus akun Anda sendiri.' });
    }

    const user = db.get('SELECT * FROM users WHERE id_user = ?', [id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    db.run('DELETE FROM users WHERE id_user = ?', [id]);

    return res.json({
      success: true,
      message: `Pengguna "${user.nama}" berhasil dihapus.`
    });
  } catch (err) {
    console.error('Admin deleteUser error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus pengguna: ' + err.message });
  }
};

exports.resetPassword = (req, res) => {
  try {
    const { id } = req.params;
    const { new_password } = req.body;

    const user = db.get('SELECT id_user, nama FROM users WHERE id_user = ?', [id]);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    const resetPass = new_password || 'mahasiswa123';
    const salt = bcrypt.genSaltSync(10);
    const hashed = bcrypt.hashSync(resetPass, salt);

    db.run('UPDATE users SET password = ? WHERE id_user = ?', [hashed, id]);

    return res.json({
      success: true,
      message: `Password pengguna ${user.nama} berhasil direset ke "${resetPass}".`
    });
  } catch (err) {
    console.error('Admin resetPassword error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mereset password: ' + err.message });
  }
};

exports.exportDatabase = (req, res) => {
  try {
    const dbPath = path.join(__dirname, '..', 'aura.sqlite');
    if (!fs.existsSync(dbPath)) {
      return res.status(404).json({ success: false, message: 'File database tidak ditemukan.' });
    }
    const filename = `aura-database-backup-${new Date().toISOString().split('T')[0]}.sqlite`;
    return res.download(dbPath, filename);
  } catch (err) {
    console.error('exportDatabase error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengunduh database: ' + err.message });
  }
};

