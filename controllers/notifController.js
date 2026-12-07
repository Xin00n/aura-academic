const { db } = require('../config/database');

exports.getNotifications = (req, res) => {
  try {
    const userId = req.user.id_user;

    // First auto-check reminders for today's classes and urgent deadlines
    checkAndGenerateUrgentReminders(userId);

    const notifications = db.all(`
      SELECT * FROM notifications 
      WHERE id_user = ? 
      ORDER BY waktu DESC LIMIT 20
    `, [userId]);

    const unreadCount = db.get(`
      SELECT COUNT(*) as count FROM notifications 
      WHERE id_user = ? AND dibaca = 0
    `, [userId])?.count || 0;

    return res.json({
      success: true,
      data: {
        unread_count: unreadCount,
        notifications
      }
    });
  } catch (err) {
    console.error('Get notifications error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil notifikasi: ' + err.message });
  }
};

exports.markAsRead = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    db.run('UPDATE notifications SET dibaca = 1 WHERE id_notif = ? AND id_user = ?', [id, userId]);

    return res.json({
      success: true,
      message: 'Notifikasi ditandai dibaca.'
    });
  } catch (err) {
    console.error('Mark as read error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui status notifikasi: ' + err.message });
  }
};

exports.markAllAsRead = (req, res) => {
  try {
    const userId = req.user.id_user;

    db.run('UPDATE notifications SET dibaca = 1 WHERE id_user = ?', [userId]);

    return res.json({
      success: true,
      message: 'Semua notifikasi ditandai dibaca.'
    });
  } catch (err) {
    console.error('Mark all as read error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi: ' + err.message });
  }
};

function checkAndGenerateUrgentReminders(userId) {
  try {
    const now = new Date();
    const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const todayName = daysIndo[now.getDay()];

    // 1. Check today's schedule
    const todaySchedules = db.all(`
      SELECT s.*, c.nama_mk 
      FROM schedules s
      JOIN courses c ON s.id_course = c.id_course
      WHERE c.id_user = ? AND s.hari = ?
    `, [userId, todayName]);

    const todayDateStr = now.toISOString().split('T')[0];

    todaySchedules.forEach((sch) => {
      // Check if already notified today
      const alreadyNotified = db.get(`
        SELECT id_notif FROM notifications 
        WHERE id_user = ? AND tipe = 'jadwal' AND waktu LIKE ? AND pesan LIKE ?
      `, [userId, `${todayDateStr}%`, `%${sch.nama_mk}%`]);

      if (!alreadyNotified) {
        db.run(`
          INSERT INTO notifications (id_user, pesan, tipe)
          VALUES (?, ?, ?)
        `, [
          userId,
          `Jadwal Kuliah Hari Ini: ${sch.nama_mk} (${sch.jam_mulai} - ${sch.jam_selesai}) di ${sch.ruangan || 'Ruang Kuliah'}.`,
          'jadwal'
        ]);
      }
    });

    // 2. Check urgent tasks due within 24 hours
    const urgentTasks = db.all(`
      SELECT t.*, c.nama_mk 
      FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE c.id_user = ? AND t.status != 'Selesai'
    `, [userId]);

    urgentTasks.forEach((task) => {
      const deadlineDate = new Date(task.deadline);
      const diffHours = (deadlineDate - now) / (1000 * 60 * 60);

      if (diffHours > 0 && diffHours <= 24) {
        const alreadyNotified = db.get(`
          SELECT id_notif FROM notifications 
          WHERE id_user = ? AND tipe = 'deadline' AND waktu LIKE ? AND pesan LIKE ?
        `, [userId, `${todayDateStr}%`, `%${task.judul}%`]);

        if (!alreadyNotified) {
          db.run(`
            INSERT INTO notifications (id_user, pesan, tipe)
            VALUES (?, ?, ?)
          `, [
            userId,
            `Perhatian: Batas waktu tugas "${task.judul}" (${task.nama_mk}) kurang dari ${Math.max(1, Math.round(diffHours))} jam lagi!`,
            'deadline'
          ]);
        }
      }
    });
  } catch (e) {
    console.warn('Reminder scan warning:', e.message);
  }
}
