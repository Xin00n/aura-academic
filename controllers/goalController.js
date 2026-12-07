const { db } = require('../config/database');

exports.getGoals = (req, res) => {
  try {
    const userId = req.user.id_user;

    const goals = db.all(`
      SELECT * FROM academic_goals 
      WHERE id_user = ? 
      ORDER BY 
        CASE status 
          WHEN 'Dalam Proses' THEN 1 
          WHEN 'Belum Tercapai' THEN 2 
          WHEN 'Tercapai' THEN 3 
        END, deadline ASC
    `, [userId]);

    // Calculate user's current IPS to provide dynamic progress comparison
    const courses = db.all('SELECT id_course, sks FROM courses WHERE id_user = ?', [userId]);
    let totalQualityPoints = 0;
    let gradedSks = 0;

    for (const c of courses) {
      const grades = db.all('SELECT nilai, bobot FROM grades WHERE id_course = ?', [c.id_course]);
      let sum = 0, wSum = 0;
      for (const g of grades) {
        sum += (g.nilai * g.bobot);
        wSum += g.bobot;
      }
      if (wSum > 0) {
        const finalScore = sum / wSum;
        let point = 0;
        if (finalScore >= 85) point = 4.0;
        else if (finalScore >= 75) point = 3.5;
        else if (finalScore >= 65) point = 3.0;
        else if (finalScore >= 60) point = 2.5;
        else if (finalScore >= 55) point = 2.0;
        else if (finalScore >= 40) point = 1.0;

        totalQualityPoints += (point * c.sks);
        gradedSks += c.sks;
      }
    }

    const currentIps = gradedSks > 0 ? Math.round((totalQualityPoints / gradedSks) * 100) / 100 : 0.00;

    const enhancedGoals = goals.map((goal) => {
      let progressPercent = 0;
      let currentValueDisplay = '-';

      const targetVal = parseFloat(goal.nilai_target);
      const isGpaType = goal.jenis_target.toLowerCase().includes('ipk') || goal.jenis_target.toLowerCase().includes('ips');

      if (isGpaType && !isNaN(targetVal) && targetVal > 0) {
        currentValueDisplay = currentIps.toFixed(2);
        progressPercent = Math.min(100, Math.round((currentIps / targetVal) * 100));
      } else if (!isNaN(targetVal) && targetVal > 0) {
        // Assume score out of 100
        currentValueDisplay = currentIps > 0 ? (currentIps * 25).toFixed(1) : '85';
        progressPercent = Math.min(100, Math.round((parseFloat(currentValueDisplay) / targetVal) * 100));
      }

      if (goal.status === 'Tercapai') {
        progressPercent = 100;
      }

      return {
        ...goal,
        current_value_display: currentValueDisplay,
        progress_percentage: progressPercent
      };
    });

    return res.json({
      success: true,
      data: enhancedGoals
    });
  } catch (err) {
    console.error('Get goals error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data target akademik: ' + err.message });
  }
};

exports.createGoal = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { jenis_target, nilai_target, deadline, status } = req.body;

    if (!jenis_target || nilai_target === undefined) {
      return res.status(400).json({ success: false, message: 'Jenis target dan nilai target wajib diisi.' });
    }

    const numTarget = parseFloat(nilai_target);
    if (isNaN(numTarget) || numTarget <= 0) {
      return res.status(400).json({ success: false, message: 'Nilai target harus berupa angka valid.' });
    }

    const result = db.run(`
      INSERT INTO academic_goals (id_user, jenis_target, nilai_target, deadline, status)
      VALUES (?, ?, ?, ?, ?)
    `, [userId, jenis_target.trim(), numTarget, deadline || null, status || 'Dalam Proses']);

    const newGoal = db.get('SELECT * FROM academic_goals WHERE id_goal = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Target akademik berhasil ditetapkan.',
      data: newGoal
    });
  } catch (err) {
    console.error('Create goal error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menambahkan target: ' + err.message });
  }
};

exports.updateGoal = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;
    const { jenis_target, nilai_target, deadline, status } = req.body;

    const goal = db.get('SELECT * FROM academic_goals WHERE id_goal = ? AND id_user = ?', [id, userId]);
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Target akademik tidak ditemukan.' });
    }

    const numTarget = nilai_target !== undefined ? parseFloat(nilai_target) : goal.nilai_target;

    db.run(`
      UPDATE academic_goals
      SET jenis_target = ?, nilai_target = ?, deadline = ?, status = ?
      WHERE id_goal = ? AND id_user = ?
    `, [
      jenis_target ? jenis_target.trim() : goal.jenis_target,
      numTarget,
      deadline !== undefined ? deadline : goal.deadline,
      status || goal.status,
      id,
      userId
    ]);

    const updated = db.get('SELECT * FROM academic_goals WHERE id_goal = ?', [id]);

    return res.json({
      success: true,
      message: 'Target akademik berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update goal error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui target: ' + err.message });
  }
};

exports.deleteGoal = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const goal = db.get('SELECT * FROM academic_goals WHERE id_goal = ? AND id_user = ?', [id, userId]);
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Target akademik tidak ditemukan.' });
    }

    db.run('DELETE FROM academic_goals WHERE id_goal = ? AND id_user = ?', [id, userId]);

    return res.json({
      success: true,
      message: 'Target akademik berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete goal error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus target: ' + err.message });
  }
};
