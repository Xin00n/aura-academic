const { db } = require('../config/database');

exports.getTips = (req, res) => {
  try {
    const { kategori, search } = req.query;

    let sql = `
      SELECT t.*, u.nama as author_name
      FROM study_tips t
      JOIN users u ON t.id_user = u.id_user
      WHERE 1=1
    `;
    const params = [];

    if (kategori && kategori !== 'Semua') {
      sql += ' AND t.kategori = ?';
      params.push(kategori);
    }

    if (search) {
      sql += ' AND (t.judul LIKE ? OR t.isi LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY t.created_at DESC';

    const tips = db.all(sql, params);

    // Get list of distinct categories for filters
    const categoriesRows = db.all('SELECT DISTINCT kategori FROM study_tips ORDER BY kategori ASC');
    const categories = ['Semua', ...categoriesRows.map(r => r.kategori)];

    return res.json({
      success: true,
      data: {
        categories,
        tips
      }
    });
  } catch (err) {
    console.error('Get tips error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil tips belajar: ' + err.message });
  }
};

exports.createTip = (req, res) => {
  try {
    const adminId = req.user.id_user;
    const { judul, isi, kategori } = req.body;

    if (!judul || !isi) {
      return res.status(400).json({ success: false, message: 'Judul dan isi tips belajar wajib diisi.' });
    }

    const tipCat = kategori ? kategori.trim() : 'Umum';

    const result = db.run(`
      INSERT INTO study_tips (id_user, judul, isi, kategori)
      VALUES (?, ?, ?, ?)
    `, [adminId, judul.trim(), isi.trim(), tipCat]);

    // Send announcement notification to all students
    const students = db.all("SELECT id_user FROM users WHERE role = 'mahasiswa'");
    students.forEach((s) => {
      db.run(`
        INSERT INTO notifications (id_user, pesan, tipe)
        VALUES (?, ?, ?)
      `, [s.id_user, `Tips Belajar baru: "${judul}" telah diterbitkan di Aura Improvement!`, 'tips']);
    });

    const newTip = db.get(`
      SELECT t.*, u.nama as author_name 
      FROM study_tips t 
      JOIN users u ON t.id_user = u.id_user 
      WHERE t.id_tip = ?
    `, [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Tips belajar berhasil dipublikasikan!',
      data: newTip
    });
  } catch (err) {
    console.error('Create tip error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mempublikasikan tips: ' + err.message });
  }
};

exports.updateTip = (req, res) => {
  try {
    const { id } = req.params;
    const { judul, isi, kategori } = req.body;

    const tip = db.get('SELECT * FROM study_tips WHERE id_tip = ?', [id]);
    if (!tip) {
      return res.status(404).json({ success: false, message: 'Tips tidak ditemukan.' });
    }

    db.run(`
      UPDATE study_tips
      SET judul = ?, isi = ?, kategori = ?
      WHERE id_tip = ?
    `, [
      judul ? judul.trim() : tip.judul,
      isi ? isi.trim() : tip.isi,
      kategori ? kategori.trim() : tip.kategori,
      id
    ]);

    const updated = db.get(`
      SELECT t.*, u.nama as author_name 
      FROM study_tips t 
      JOIN users u ON t.id_user = u.id_user 
      WHERE t.id_tip = ?
    `, [id]);

    return res.json({
      success: true,
      message: 'Tips belajar berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update tip error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui tips: ' + err.message });
  }
};

exports.deleteTip = (req, res) => {
  try {
    const { id } = req.params;

    const tip = db.get('SELECT * FROM study_tips WHERE id_tip = ?', [id]);
    if (!tip) {
      return res.status(404).json({ success: false, message: 'Tips tidak ditemukan.' });
    }

    db.run('DELETE FROM study_tips WHERE id_tip = ?', [id]);

    return res.json({
      success: true,
      message: 'Tips belajar berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete tip error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus tips: ' + err.message });
  }
};
