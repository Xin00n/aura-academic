const { db } = require('../config/database');

exports.logSession = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, durasi_menit, catatan, tanggal } = req.body;

    if (!durasi_menit || parseInt(durasi_menit) <= 0) {
      return res.status(400).json({ success: false, message: 'Durasi belajar harus lebih dari 0 menit.' });
    }

    let courseId = null;
    let courseName = 'Umum / Belajar Mandiri';
    if (id_course) {
      const course = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
      if (course) {
        courseId = course.id_course;
        courseName = course.nama_mk;
      }
    }

    const sessionDate = tanggal || new Date().toISOString().replace('T', ' ').substring(0, 19);

    const result = db.run(`
      INSERT INTO study_sessions (id_user, id_course, durasi_menit, tanggal, catatan)
      VALUES (?, ?, ?, ?, ?)
    `, [userId, courseId, parseInt(durasi_menit), sessionDate, catatan ? catatan.trim() : null]);

    // Send a positive achievement notification
    db.run(`
      INSERT INTO notifications (id_user, pesan, tipe)
      VALUES (?, ?, ?)
    `, [userId, `Fokus tercapai! Sesi belajar selama ${durasi_menit} menit untuk ${courseName} berhasil dicatat.`, 'fokus']);

    const newSession = db.get(`
      SELECT s.*, c.kode_mk, c.nama_mk, c.warna
      FROM study_sessions s
      LEFT JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_session = ?
    `, [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Sesi belajar berhasil disimpan.',
      data: newSession
    });
  } catch (err) {
    console.error('Log session error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mencatat sesi belajar: ' + err.message });
  }
};

exports.getSessions = (req, res) => {
  try {
    const userId = req.user.id_user;

    const sessions = db.all(`
      SELECT s.*, c.kode_mk, c.nama_mk, c.warna
      FROM study_sessions s
      LEFT JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_user = ?
      ORDER BY s.tanggal DESC
    `, [userId]);

    // Compute aggregations
    let totalMinutes = 0;
    const courseStats = {};
    const last7DaysMap = {};

    // Initialize last 7 days keys
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateKey = d.toISOString().split('T')[0];
      last7DaysMap[dateKey] = 0;
    }

    sessions.forEach((s) => {
      totalMinutes += s.durasi_menit;

      const cName = s.nama_mk || 'Belajar Mandiri';
      if (!courseStats[cName]) {
        courseStats[cName] = { minutes: 0, color: s.warna || '#64748b', count: 0 };
      }
      courseStats[cName].minutes += s.durasi_menit;
      courseStats[cName].count += 1;

      const sessionDateStr = s.tanggal.split(' ')[0];
      if (last7DaysMap[sessionDateStr] !== undefined) {
        last7DaysMap[sessionDateStr] += s.durasi_menit;
      }
    });

    const dailyChartData = Object.keys(last7DaysMap).map((date) => {
      const d = new Date(date + 'T00:00:00');
      const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
      return {
        date,
        day: dayNames[d.getDay()],
        minutes: last7DaysMap[date]
      };
    });

    return res.json({
      success: true,
      data: {
        total_sessions: sessions.length,
        total_minutes: totalMinutes,
        total_hours: Math.round((totalMinutes / 60) * 10) / 10,
        course_breakdown: courseStats,
        daily_last_7_days: dailyChartData,
        sessions
      }
    });
  } catch (err) {
    console.error('Get sessions error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data sesi belajar: ' + err.message });
  }
};
