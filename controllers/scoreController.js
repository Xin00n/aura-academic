const { db } = require('../config/database');

function calculateUserAuraScore(userId) {
  // 1. Task Completion & On-Time Rate (Weight: 30%)
  const tasks = db.all(`
    SELECT t.* FROM tasks t
    JOIN courses c ON t.id_course = c.id_course
    WHERE c.id_user = ?
  `, [userId]);

  let taskScore = 80; // default if empty
  let completedCount = 0;
  let onTimeCount = 0;
  let overdueCount = 0;

  if (tasks.length > 0) {
    tasks.forEach((t) => {
      if (t.status === 'Selesai') {
        completedCount++;
        if (t.completed_at && t.deadline && new Date(t.completed_at) <= new Date(t.deadline)) {
          onTimeCount++;
        } else {
          onTimeCount += 0.8; // small penalty if submitted late but finished
        }
      } else {
        if (new Date() > new Date(t.deadline)) {
          overdueCount++;
        }
      }
    });

    const completionRatio = (completedCount / tasks.length) * 100;
    const punctualityRatio = (onTimeCount / Math.max(1, completedCount)) * 100;
    const overduePenalty = (overdueCount / tasks.length) * 30;

    taskScore = Math.max(0, Math.min(100, Math.round((completionRatio * 0.6 + punctualityRatio * 0.4) - overduePenalty)));
  }

  // 2. Academic Goals Progress (Weight: 20%)
  const goals = db.all('SELECT * FROM academic_goals WHERE id_user = ?', [userId]);
  let goalScore = 75; // default if empty

  if (goals.length > 0) {
    let totalProgress = 0;
    goals.forEach((g) => {
      if (g.status === 'Tercapai') {
        totalProgress += 100;
      } else if (g.status === 'Dalam Proses') {
        totalProgress += 75;
      } else {
        totalProgress += 40;
      }
    });
    goalScore = Math.round(totalProgress / goals.length);
  }

  // 3. Study Consistency & Focus Timer (Weight: 25%)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const oneWeekAgoStr = oneWeekAgo.toISOString().replace('T', ' ').substring(0, 19);

  const sessions = db.all(`
    SELECT durasi_menit FROM study_sessions 
    WHERE id_user = ? AND tanggal >= ?
  `, [userId, oneWeekAgoStr]);

  const allSessions = db.all('SELECT durasi_menit FROM study_sessions WHERE id_user = ?', [userId]);

  let totalWeeklyMinutes = 0;
  sessions.forEach(s => totalWeeklyMinutes += s.durasi_menit);

  // Target standard study per week = 150 minutes (e.g. 6 pomodoros)
  const targetMinutes = 150;
  let studyScore = Math.min(100, Math.round((totalWeeklyMinutes / targetMinutes) * 100));
  if (studyScore < 50 && allSessions.length > 0) {
    studyScore = Math.max(studyScore, 65); // baseline credit for past effort
  }

  // 4. Grade Average & Academic Performance (Weight: 25%)
  const courses = db.all('SELECT id_course FROM courses WHERE id_user = ?', [userId]);
  let gradeScore = 80;
  let totalGradeScore = 0;
  let gradedCoursesCount = 0;

  for (const c of courses) {
    const grades = db.all('SELECT nilai, bobot FROM grades WHERE id_course = ?', [c.id_course]);
    let sum = 0, wSum = 0;
    for (const g of grades) {
      sum += (g.nilai * g.bobot);
      wSum += g.bobot;
    }
    if (wSum > 0) {
      totalGradeScore += (sum / wSum);
      gradedCoursesCount++;
    }
  }

  if (gradedCoursesCount > 0) {
    gradeScore = Math.round((totalGradeScore / gradedCoursesCount) * 10) / 10;
  }

  // Combined Aura Score calculation
  const totalScore = Math.round(
    ((taskScore * 0.30) + (goalScore * 0.20) + (studyScore * 0.25) + (gradeScore * 0.25)) * 10
  ) / 10;

  let badge = 'Aura Biru';
  let badgeColor = '#3b82f6';
  let categoryDesc = 'Performa Sangat Baik & Konsisten';

  if (totalScore >= 90) {
    badge = 'Aura Emas';
    badgeColor = '#eab308';
    categoryDesc = 'Performa Sangat Unggul (Top Tier)';
  } else if (totalScore >= 80) {
    badge = 'Aura Biru';
    badgeColor = '#3b82f6';
    categoryDesc = 'Performa Sangat Baik & Konsisten';
  } else if (totalScore >= 70) {
    badge = 'Aura Hijau';
    badgeColor = '#10b981';
    categoryDesc = 'Performa Baik & Stabil';
  } else if (totalScore >= 60) {
    badge = 'Aura Kuning';
    badgeColor = '#f59e0b';
    categoryDesc = 'Performa Cukup (Perlu Ditingkatkan)';
  } else {
    badge = 'Aura Oranye';
    badgeColor = '#ef4444';
    categoryDesc = 'Perlu Perhatian & Tindakan Khusus';
  }

  const breakdown = {
    task_punctuality: {
      score: taskScore,
      weight: 30,
      label: 'Ketepatan Waktu Tugas',
      total_tasks: tasks.length,
      completed: completedCount,
      overdue: overdueCount
    },
    goal_progress: {
      score: goalScore,
      weight: 20,
      label: 'Progres Target Akademik',
      total_goals: goals.length
    },
    study_consistency: {
      score: studyScore,
      weight: 25,
      label: 'Konsistensi Belajar (Timer)',
      weekly_minutes: totalWeeklyMinutes,
      sessions_count: sessions.length
    },
    grade_average: {
      score: gradeScore,
      weight: 25,
      label: 'Rata-rata Nilai Akademik',
      graded_courses: gradedCoursesCount
    }
  };

  return {
    skor: totalScore,
    badge,
    badge_color: badgeColor,
    category_desc: categoryDesc,
    breakdown
  };
}

exports.getAuraScore = (req, res) => {
  try {
    const userId = req.user.id_user;

    const calculation = calculateUserAuraScore(userId);

    // Get latest recorded score from db
    const latestRecorded = db.get(`
      SELECT * FROM aura_scores 
      WHERE id_user = ? 
      ORDER BY id_score DESC LIMIT 1
    `, [userId]);

    // History
    const history = db.all(`
      SELECT * FROM aura_scores 
      WHERE id_user = ? 
      ORDER BY created_at DESC LIMIT 10
    `, [userId]);

    return res.json({
      success: true,
      data: {
        current: calculation,
        latest_record: latestRecorded,
        history
      }
    });
  } catch (err) {
    console.error('Get Aura Score error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil Aura Score: ' + err.message });
  }
};

exports.calculateAndSaveAuraScore = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { periode } = req.body;

    const calculation = calculateUserAuraScore(userId);

    const now = new Date();
    const defaultPeriode = periode || `Minggu ${Math.ceil(now.getDate() / 7)} - ${now.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}`;

    const rincianJson = JSON.stringify(calculation.breakdown);

    const result = db.run(`
      INSERT INTO aura_scores (id_user, periode, skor, rincian)
      VALUES (?, ?, ?, ?)
    `, [userId, defaultPeriode, calculation.skor, rincianJson]);

    // Send notification
    db.run(`
      INSERT INTO notifications (id_user, pesan, tipe)
      VALUES (?, ?, ?)
    `, [userId, `Aura Score Anda periode ${defaultPeriode} telah dihitung: ${calculation.skor} (${calculation.badge})`, 'score']);

    const newScore = db.get('SELECT * FROM aura_scores WHERE id_score = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Aura Score berhasil dihitung dan disimpan!',
      data: {
        ...newScore,
        calculation
      }
    });
  } catch (err) {
    console.error('Calculate Aura Score error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui Aura Score: ' + err.message });
  }
};
