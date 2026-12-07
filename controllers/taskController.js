const { db } = require('../config/database');

exports.getTasks = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { status, prioritas, id_course, search } = req.query;

    let sql = `
      SELECT t.*, c.kode_mk, c.nama_mk, c.warna
      FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE c.id_user = ?
    `;
    const params = [userId];

    if (status) {
      sql += ' AND t.status = ?';
      params.push(status);
    }

    if (prioritas) {
      sql += ' AND t.prioritas = ?';
      params.push(prioritas);
    }

    if (id_course) {
      sql += ' AND t.id_course = ?';
      params.push(id_course);
    }

    if (search) {
      sql += ' AND (t.judul LIKE ? OR t.deskripsi LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += `
      ORDER BY 
        CASE t.status
          WHEN 'Belum Selesai' THEN 1
          WHEN 'Dalam Proses' THEN 2
          WHEN 'Selesai' THEN 3
        END,
        t.deadline ASC
    `;

    const tasks = db.all(sql, params);
    const now = new Date();

    const enhancedTasks = tasks.map((t) => {
      const deadlineDate = new Date(t.deadline);
      const diffMs = deadlineDate - now;
      const diffHours = Math.round(diffMs / (1000 * 60 * 60));
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      let deadlineStatus = 'upcoming';
      if (t.status === 'Selesai') {
        deadlineStatus = 'completed';
      } else if (diffMs < 0) {
        deadlineStatus = 'overdue';
      } else if (diffHours <= 24) {
        deadlineStatus = 'due_today';
      } else if (diffDays <= 3) {
        deadlineStatus = 'due_soon';
      }

      return {
        ...t,
        diff_hours: diffHours,
        diff_days: diffDays,
        deadline_status: deadlineStatus
      };
    });

    return res.json({
      success: true,
      data: enhancedTasks
    });
  } catch (err) {
    console.error('Get tasks error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data tugas: ' + err.message });
  }
};

exports.createTask = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, judul, deskripsi, deadline, prioritas, status } = req.body;

    if (!id_course || !judul || !deadline) {
      return res.status(400).json({ success: false, message: 'Mata kuliah, judul tugas, dan deadline wajib diisi.' });
    }

    const course = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
    if (!course) {
      return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
    }

    const taskPriority = prioritas || 'Sedang';
    const taskStatus = status || 'Belum Selesai';
    const completedAt = taskStatus === 'Selesai' ? new Date().toISOString() : null;

    const result = db.run(`
      INSERT INTO tasks (id_course, judul, deskripsi, deadline, prioritas, status, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id_course, judul.trim(), deskripsi ? deskripsi.trim() : null, deadline, taskPriority, taskStatus, completedAt]);

    const newTask = db.get(`
      SELECT t.*, c.kode_mk, c.nama_mk, c.warna
      FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE t.id_task = ?
    `, [result.lastInsertRowid]);

    // Check if deadline is close and create a reminder notification
    const deadlineDate = new Date(deadline);
    const now = new Date();
    const diffHours = (deadlineDate - now) / (1000 * 60 * 60);
    if (diffHours > 0 && diffHours <= 72) {
      db.run(`
        INSERT INTO notifications (id_user, pesan, tipe)
        VALUES (?, ?, ?)
      `, [userId, `Tugas baru "${judul}" untuk ${course.nama_mk} memiliki tenggat dalam ${Math.round(diffHours)} jam.`, 'deadline']);
    }

    return res.status(201).json({
      success: true,
      message: 'Tugas berhasil ditambahkan.',
      data: newTask
    });
  } catch (err) {
    console.error('Create task error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan tugas: ' + err.message });
  }
};

exports.updateTask = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;
    const { id_course, judul, deskripsi, deadline, prioritas, status } = req.body;

    const task = db.get(`
      SELECT t.* FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE t.id_task = ? AND c.id_user = ?
    `, [id, userId]);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Tugas tidak ditemukan.' });
    }

    let targetCourseId = task.id_course;
    if (id_course && id_course !== task.id_course) {
      const validCourse = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
      if (!validCourse) {
        return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
      }
      targetCourseId = id_course;
    }

    const newStatus = status || task.status;
    let completedAt = task.completed_at;
    if (newStatus === 'Selesai' && task.status !== 'Selesai') {
      completedAt = new Date().toISOString();
    } else if (newStatus !== 'Selesai') {
      completedAt = null;
    }

    db.run(`
      UPDATE tasks
      SET id_course = ?, judul = ?, deskripsi = ?, deadline = ?, prioritas = ?, status = ?, completed_at = ?
      WHERE id_task = ?
    `, [
      targetCourseId,
      judul ? judul.trim() : task.judul,
      deskripsi !== undefined ? (deskripsi ? deskripsi.trim() : null) : task.deskripsi,
      deadline || task.deadline,
      prioritas || task.prioritas,
      newStatus,
      completedAt,
      id
    ]);

    const updated = db.get(`
      SELECT t.*, c.kode_mk, c.nama_mk, c.warna
      FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE t.id_task = ?
    `, [id]);

    return res.json({
      success: true,
      message: 'Tugas berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update task error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui tugas: ' + err.message });
  }
};

exports.toggleTaskStatus = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const task = db.get(`
      SELECT t.*, c.nama_mk FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE t.id_task = ? AND c.id_user = ?
    `, [id, userId]);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Tugas tidak ditemukan.' });
    }

    const isCurrentlyDone = task.status === 'Selesai';
    const nextStatus = isCurrentlyDone ? 'Belum Selesai' : 'Selesai';
    const completedAt = isCurrentlyDone ? null : new Date().toISOString();

    db.run(`
      UPDATE tasks
      SET status = ?, completed_at = ?
      WHERE id_task = ?
    `, [nextStatus, completedAt, id]);

    if (!isCurrentlyDone) {
      db.run(`
        INSERT INTO notifications (id_user, pesan, tipe)
        VALUES (?, ?, ?)
      `, [userId, `Kerja bagus! Tugas "${task.judul}" telah berhasil diselesaikan.`, 'tugas']);
    }

    const updated = db.get(`
      SELECT t.*, c.kode_mk, c.nama_mk, c.warna
      FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE t.id_task = ?
    `, [id]);

    return res.json({
      success: true,
      message: `Status tugas diubah menjadi "${nextStatus}".`,
      data: updated
    });
  } catch (err) {
    console.error('Toggle task status error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui status tugas: ' + err.message });
  }
};

exports.deleteTask = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const task = db.get(`
      SELECT t.* FROM tasks t
      JOIN courses c ON t.id_course = c.id_course
      WHERE t.id_task = ? AND c.id_user = ?
    `, [id, userId]);

    if (!task) {
      return res.status(404).json({ success: false, message: 'Tugas tidak ditemukan.' });
    }

    db.run('DELETE FROM tasks WHERE id_task = ?', [id]);

    return res.json({
      success: true,
      message: 'Tugas berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete task error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus tugas: ' + err.message });
  }
};
