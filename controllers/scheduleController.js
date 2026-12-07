const { db } = require('../config/database');

const DAYS_ORDER = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

exports.getSchedules = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { hari, today } = req.query;

    let sql = `
      SELECT s.*, c.kode_mk, c.nama_mk, c.sks, c.dosen, c.warna
      FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE c.id_user = ?
    `;
    const params = [userId];

    if (hari) {
      sql += ' AND s.hari = ?';
      params.push(hari);
    } else if (today === 'true') {
      const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
      const todayDay = daysIndo[new Date().getDay()];
      sql += ' AND s.hari = ?';
      params.push(todayDay);
    }

    sql += `
      ORDER BY 
        CASE s.hari
          WHEN 'Senin' THEN 1
          WHEN 'Selasa' THEN 2
          WHEN 'Rabu' THEN 3
          WHEN 'Kamis' THEN 4
          WHEN 'Jumat' THEN 5
          WHEN 'Sabtu' THEN 6
          WHEN 'Minggu' THEN 7
          ELSE 8
        END, s.jam_mulai ASC
    `;

    const schedules = db.all(sql, params);

    return res.json({
      success: true,
      data: schedules
    });
  } catch (err) {
    console.error('Get schedules error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil jadwal kuliah: ' + err.message });
  }
};

exports.createSchedule = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, hari, jam_mulai, jam_selesai, ruangan } = req.body;

    if (!id_course || !hari || !jam_mulai || !jam_selesai) {
      return res.status(400).json({ success: false, message: 'Mata kuliah, hari, jam mulai, dan jam selesai wajib diisi.' });
    }

    if (jam_mulai >= jam_selesai) {
      return res.status(400).json({ success: false, message: 'Jam mulai harus lebih awal dari jam selesai.' });
    }

    // Verify course belongs to user
    const course = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
    if (!course) {
      return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
    }

    // Check for collision/conflict on same day for this user
    // Two intervals [A_start, A_end] and [B_start, B_end] overlap if A_start < B_end AND A_end > B_start
    const conflict = db.get(`
      SELECT s.*, c.nama_mk 
      FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE c.id_user = ? 
        AND s.hari = ? 
        AND s.jam_mulai < ? 
        AND s.jam_selesai > ?
      LIMIT 1
    `, [userId, hari, jam_selesai, jam_mulai]);

    if (conflict) {
      return res.status(400).json({
        success: false,
        message: `Jadwal bentrok! Pada hari ${hari} pukul ${conflict.jam_mulai} - ${conflict.jam_selesai} sudah ada jadwal untuk mata kuliah '${conflict.nama_mk}'. Silakan pilih waktu lain agar tidak bertabrakan.`
      });
    }

    const result = db.run(`
      INSERT INTO schedules (id_course, hari, jam_mulai, jam_selesai, ruangan)
      VALUES (?, ?, ?, ?, ?)
    `, [id_course, hari, jam_mulai, jam_selesai, ruangan ? ruangan.trim() : null]);

    const newSchedule = db.get(`
      SELECT s.*, c.kode_mk, c.nama_mk, c.warna
      FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_schedule = ?
    `, [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Jadwal kuliah berhasil ditambahkan.',
      data: newSchedule
    });
  } catch (err) {
    console.error('Create schedule error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan jadwal: ' + err.message });
  }
};

exports.updateSchedule = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;
    const { id_course, hari, jam_mulai, jam_selesai, ruangan } = req.body;

    const schedule = db.get(`
      SELECT s.* FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_schedule = ? AND c.id_user = ?
    `, [id, userId]);

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Jadwal kuliah tidak ditemukan.' });
    }

    let targetCourseId = schedule.id_course;
    if (id_course && id_course !== schedule.id_course) {
      const validCourse = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
      if (!validCourse) {
        return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
      }
      targetCourseId = id_course;
    }

    const targetHari = hari || schedule.hari;
    const targetMulai = jam_mulai || schedule.jam_mulai;
    const targetSelesai = jam_selesai || schedule.jam_selesai;

    if (targetMulai >= targetSelesai) {
      return res.status(400).json({ success: false, message: 'Jam mulai harus lebih awal dari jam selesai.' });
    }

    // Check collision with other schedules
    const conflict = db.get(`
      SELECT s.*, c.nama_mk 
      FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE c.id_user = ? 
        AND s.id_schedule != ?
        AND s.hari = ? 
        AND s.jam_mulai < ? 
        AND s.jam_selesai > ?
      LIMIT 1
    `, [userId, id, targetHari, targetSelesai, targetMulai]);

    if (conflict) {
      return res.status(400).json({
        success: false,
        message: `Jadwal bentrok! Pada hari ${targetHari} pukul ${conflict.jam_mulai} - ${conflict.jam_selesai} sudah ada jadwal untuk mata kuliah '${conflict.nama_mk}'. Silakan pilih waktu lain agar tidak bertabrakan.`
      });
    }

    db.run(`
      UPDATE schedules
      SET id_course = ?, hari = ?, jam_mulai = ?, jam_selesai = ?, ruangan = ?
      WHERE id_schedule = ?
    `, [
      targetCourseId,
      targetHari,
      targetMulai,
      targetSelesai,
      ruangan !== undefined ? ruangan.trim() : schedule.ruangan,
      id
    ]);

    const updated = db.get(`
      SELECT s.*, c.kode_mk, c.nama_mk, c.warna
      FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_schedule = ?
    `, [id]);

    return res.json({
      success: true,
      message: 'Jadwal kuliah berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update schedule error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui jadwal: ' + err.message });
  }
};

exports.deleteSchedule = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const schedule = db.get(`
      SELECT s.* FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE s.id_schedule = ? AND c.id_user = ?
    `, [id, userId]);

    if (!schedule) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }

    db.run('DELETE FROM schedules WHERE id_schedule = ?', [id]);

    return res.json({
      success: true,
      message: 'Jadwal kuliah berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete schedule error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus jadwal: ' + err.message });
  }
};
