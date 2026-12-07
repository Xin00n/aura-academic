const { db } = require('../config/database');

// Helper to convert numeric score to letter grade and 4.0 scale point
function calculateGradeLetter(score) {
  if (score >= 85) return { letter: 'A', point: 4.0 };
  if (score >= 75) return { letter: 'AB', point: 3.5 };
  if (score >= 65) return { letter: 'B', point: 3.0 };
  if (score >= 60) return { letter: 'BC', point: 2.5 };
  if (score >= 55) return { letter: 'C', point: 2.0 };
  if (score >= 40) return { letter: 'D', point: 1.0 };
  return { letter: 'E', point: 0.0 };
}

exports.getCourses = (req, res) => {
  try {
    const userId = req.user.id_user;
    const courses = db.all(`
      SELECT * FROM courses 
      WHERE id_user = ? 
      ORDER BY kode_mk ASC
    `, [userId]);

    // Enhance each course with schedules and grade summary
    const enhancedCourses = courses.map((course) => {
      const schedules = db.all(`
        SELECT * FROM schedules 
        WHERE id_course = ? 
        ORDER BY 
          CASE hari
            WHEN 'Senin' THEN 1
            WHEN 'Selasa' THEN 2
            WHEN 'Rabu' THEN 3
            WHEN 'Kamis' THEN 4
            WHEN 'Jumat' THEN 5
            WHEN 'Sabtu' THEN 6
            WHEN 'Minggu' THEN 7
            ELSE 8
          END, jam_mulai ASC
      `, [course.id_course]);

      const tasks = db.all(`
        SELECT id_task, status, deadline FROM tasks 
        WHERE id_course = ?
      `, [course.id_course]);

      const pendingTasksCount = tasks.filter(t => t.status !== 'Selesai').length;

      const grades = db.all(`
        SELECT jenis_nilai, nilai, bobot FROM grades 
        WHERE id_course = ?
      `, [course.id_course]);

      let totalWeightedScore = 0;
      let totalWeight = 0;
      for (const g of grades) {
        totalWeightedScore += (g.nilai * g.bobot);
        totalWeight += g.bobot;
      }

      let finalScore = null;
      let gradeInfo = { letter: '-', point: 0 };
      if (totalWeight > 0) {
        finalScore = Math.round((totalWeightedScore / totalWeight) * 10) / 10;
        gradeInfo = calculateGradeLetter(finalScore);
      }

      return {
        ...course,
        schedules,
        tasks_count: tasks.length,
        pending_tasks_count: pendingTasksCount,
        grades_count: grades.length,
        total_weight: totalWeight,
        final_score: finalScore,
        grade_letter: gradeInfo.letter,
        grade_point: gradeInfo.point
      };
    });

    return res.json({
      success: true,
      data: enhancedCourses
    });
  } catch (err) {
    console.error('Get courses error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data mata kuliah: ' + err.message });
  }
};

exports.getCourseById = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const course = db.get(`
      SELECT * FROM courses 
      WHERE id_course = ? AND id_user = ?
    `, [id, userId]);

    if (!course) {
      return res.status(404).json({ success: false, message: 'Mata kuliah tidak ditemukan.' });
    }

    const schedules = db.all(`SELECT * FROM schedules WHERE id_course = ?`, [course.id_course]);
    const tasks = db.all(`SELECT * FROM tasks WHERE id_course = ? ORDER BY deadline ASC`, [course.id_course]);
    const grades = db.all(`SELECT * FROM grades WHERE id_course = ?`, [course.id_course]);
    const notes = db.all(`SELECT * FROM study_notes WHERE id_course = ? ORDER BY tanggal DESC`, [course.id_course]);

    return res.json({
      success: true,
      data: {
        ...course,
        schedules,
        tasks,
        grades,
        notes
      }
    });
  } catch (err) {
    console.error('Get course by id error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil detail mata kuliah.' });
  }
};

exports.createCourse = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { kode_mk, nama_mk, sks, dosen, warna } = req.body;

    if (!nama_mk || !nama_mk.trim()) {
      return res.status(400).json({ success: false, message: 'Nama mata kuliah wajib diisi.' });
    }

    const finalKode = (kode_mk && kode_mk.trim()) 
      ? kode_mk.trim().toUpperCase() 
      : (nama_mk.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 6) || 'MK');
    const finalSks = sks ? (parseInt(sks) || 1) : 1;
    const color = warna || '#4f46e5';

    const result = db.run(`
      INSERT INTO courses (id_user, kode_mk, nama_mk, sks, dosen, warna)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [userId, finalKode, nama_mk.trim(), finalSks, dosen ? dosen.trim() : null, color]);

    const newCourse = db.get('SELECT * FROM courses WHERE id_course = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Mata kuliah berhasil ditambahkan.',
      data: newCourse
    });
  } catch (err) {
    console.error('Create course error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan mata kuliah: ' + err.message });
  }
};

exports.updateCourse = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;
    const { kode_mk, nama_mk, sks, dosen, warna } = req.body;

    const existing = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id, userId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Mata kuliah tidak ditemukan.' });
    }

    const finalKode = (kode_mk && kode_mk.trim()) ? kode_mk.trim().toUpperCase() : existing.kode_mk;
    const finalSks = sks ? (parseInt(sks) || existing.sks || 1) : (existing.sks || 1);

    db.run(`
      UPDATE courses 
      SET kode_mk = ?, nama_mk = ?, sks = ?, dosen = ?, warna = ?
      WHERE id_course = ? AND id_user = ?
    `, [
      finalKode,
      nama_mk ? nama_mk.trim() : existing.nama_mk,
      finalSks,
      dosen !== undefined ? (dosen ? dosen.trim() : null) : existing.dosen,
      warna || existing.warna,
      id,
      userId
    ]);

    const updated = db.get('SELECT * FROM courses WHERE id_course = ?', [id]);
    return res.json({
      success: true,
      message: 'Mata kuliah berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update course error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui mata kuliah: ' + err.message });
  }
};

exports.deleteCourse = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const existing = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id, userId]);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Mata kuliah tidak ditemukan.' });
    }

    db.run('DELETE FROM courses WHERE id_course = ? AND id_user = ?', [id, userId]);

    return res.json({
      success: true,
      message: 'Mata kuliah berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete course error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus mata kuliah: ' + err.message });
  }
};
