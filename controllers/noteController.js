const { db } = require('../config/database');

exports.getNotes = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, search } = req.query;

    let sql = `
      SELECT n.*, c.kode_mk, c.nama_mk, c.warna
      FROM study_notes n
      JOIN courses c ON n.id_course = c.id_course
      WHERE c.id_user = ?
    `;
    const params = [userId];

    if (id_course) {
      sql += ' AND n.id_course = ?';
      params.push(id_course);
    }

    if (search) {
      sql += ' AND (n.judul LIKE ? OR n.isi LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY n.tanggal DESC, n.created_at DESC';

    const notes = db.all(sql, params);

    return res.json({
      success: true,
      data: notes
    });
  } catch (err) {
    console.error('Get notes error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil catatan belajar: ' + err.message });
  }
};

exports.createNote = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, judul, isi, tanggal } = req.body;

    if (!id_course || !judul || !isi) {
      return res.status(400).json({ success: false, message: 'Mata kuliah, judul, dan isi catatan wajib diisi.' });
    }

    const course = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
    if (!course) {
      return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
    }

    const noteDate = tanggal || new Date().toISOString().split('T')[0];

    const result = db.run(`
      INSERT INTO study_notes (id_course, judul, isi, tanggal)
      VALUES (?, ?, ?, ?)
    `, [id_course, judul.trim(), isi.trim(), noteDate]);

    const newNote = db.get(`
      SELECT n.*, c.kode_mk, c.nama_mk, c.warna
      FROM study_notes n
      JOIN courses c ON n.id_course = c.id_course
      WHERE n.id_note = ?
    `, [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Catatan belajar berhasil disimpan.',
      data: newNote
    });
  } catch (err) {
    console.error('Create note error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyimpan catatan: ' + err.message });
  }
};

exports.updateNote = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;
    const { id_course, judul, isi, tanggal } = req.body;

    const note = db.get(`
      SELECT n.* FROM study_notes n
      JOIN courses c ON n.id_course = c.id_course
      WHERE n.id_note = ? AND c.id_user = ?
    `, [id, userId]);

    if (!note) {
      return res.status(404).json({ success: false, message: 'Catatan tidak ditemukan.' });
    }

    let targetCourseId = note.id_course;
    if (id_course && id_course !== note.id_course) {
      const validCourse = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
      if (!validCourse) {
        return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
      }
      targetCourseId = id_course;
    }

    db.run(`
      UPDATE study_notes
      SET id_course = ?, judul = ?, isi = ?, tanggal = ?
      WHERE id_note = ?
    `, [
      targetCourseId,
      judul ? judul.trim() : note.judul,
      isi ? isi.trim() : note.isi,
      tanggal || note.tanggal,
      id
    ]);

    const updated = db.get(`
      SELECT n.*, c.kode_mk, c.nama_mk, c.warna
      FROM study_notes n
      JOIN courses c ON n.id_course = c.id_course
      WHERE n.id_note = ?
    `, [id]);

    return res.json({
      success: true,
      message: 'Catatan berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update note error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui catatan: ' + err.message });
  }
};

exports.deleteNote = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const note = db.get(`
      SELECT n.* FROM study_notes n
      JOIN courses c ON n.id_course = c.id_course
      WHERE n.id_note = ? AND c.id_user = ?
    `, [id, userId]);

    if (!note) {
      return res.status(404).json({ success: false, message: 'Catatan tidak ditemukan.' });
    }

    db.run('DELETE FROM study_notes WHERE id_note = ?', [id]);

    return res.json({
      success: true,
      message: 'Catatan berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete note error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus catatan: ' + err.message });
  }
};
