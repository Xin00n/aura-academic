const { db } = require('../config/database');
const AiService = require('../services/aiService');

function getGradeLetterAndPoint(score) {
  if (score >= 85) return { letter: 'A', point: 4.0, description: 'Sangat Baik' };
  if (score >= 75) return { letter: 'AB', point: 3.5, description: 'Antara Baik & Sangat Baik' };
  if (score >= 65) return { letter: 'B', point: 3.0, description: 'Baik' };
  if (score >= 60) return { letter: 'BC', point: 2.5, description: 'Cukup Baik' };
  if (score >= 55) return { letter: 'C', point: 2.0, description: 'Cukup' };
  if (score >= 40) return { letter: 'D', point: 1.0, description: 'Kurang' };
  return { letter: 'E', point: 0.0, description: 'Gagal' };
}

// Helper to calculate course details with grades
function formatCourseWithGrades(course) {
  const grades = db.all(`
    SELECT * FROM grades 
    WHERE id_course = ? 
    ORDER BY id_grade ASC
  `, [course.id_course]);

  let weightedSum = 0;
  let totalWeight = 0;

  for (const g of grades) {
    weightedSum += (g.nilai * g.bobot);
    totalWeight += g.bobot;
  }

  let finalScore = null;
  let gradeLetter = '-';
  let gradePoint = 0;
  let gradeDesc = 'Belum ada nilai';

  if (totalWeight > 0) {
    finalScore = Math.round((weightedSum / totalWeight) * 10) / 10;
    const info = getGradeLetterAndPoint(finalScore);
    gradeLetter = info.letter;
    gradePoint = info.point;
    gradeDesc = info.description;
  }

  return {
    id_course: course.id_course,
    semester: course.semester || 3,
    tipe_mk: course.tipe_mk || 'Campuran',
    kode_mk: course.kode_mk,
    nama_mk: course.nama_mk,
    sks: course.sks,
    dosen: course.dosen,
    warna: course.warna,
    grades,
    total_weight: totalWeight,
    final_score: finalScore,
    grade_letter: gradeLetter,
    grade_point: gradePoint,
    grade_desc: gradeDesc,
    quality_point: gradePoint * course.sks
  };
}

exports.getGradesSummary = (req, res) => {
  try {
    const userId = req.user.id_user;
    const requestedSemester = req.query.semester; // 'all', '1', '2', '3', or undefined

    const user = db.get('SELECT id_user, nama, nim, email, prodi, semester FROM users WHERE id_user = ?', [userId]);
    const activeSemester = user?.semester || 3;

    // Fetch all courses for this user
    const allCoursesRaw = db.all(`
      SELECT * FROM courses 
      WHERE id_user = ? 
      ORDER BY semester ASC, kode_mk ASC
    `, [userId]);

    const allCoursesEnhanced = allCoursesRaw.map(formatCourseWithGrades);

    // Group all courses by semester
    const allCoursesBySemester = {};
    for (const c of allCoursesEnhanced) {
      const s = c.semester || 3;
      if (!allCoursesBySemester[s]) allCoursesBySemester[s] = [];
      allCoursesBySemester[s].push(c);
    }

    // Cumulative stats across all courses
    let totalCumulativeSks = 0;
    let gradedCumulativeSks = 0;
    let totalCumulativeQualityPoints = 0;

    for (const c of allCoursesEnhanced) {
      totalCumulativeSks += c.sks;
      if (c.final_score !== null) {
        gradedCumulativeSks += c.sks;
        totalCumulativeQualityPoints += c.quality_point;
      }
    }

    const ipkKumulatif = gradedCumulativeSks > 0
      ? Math.round((totalCumulativeQualityPoints / gradedCumulativeSks) * 100) / 100
      : 0.00;

    // Fetch or calculate semester_history table
    let semesterHistory = db.all(`
      SELECT * FROM semester_history 
      WHERE id_user = ? 
      ORDER BY semester ASC
    `, [userId]);

    // If semester_history table is empty, auto-generate from courses
    if (semesterHistory.length === 0) {
      const semKeys = Object.keys(allCoursesBySemester).map(Number).sort();
      let runningSks = 0;
      let runningPoints = 0;

      for (const semNum of semKeys) {
        const sCourses = allCoursesBySemester[semNum] || [];
        const sTotalSks = sCourses.reduce((sum, c) => sum + c.sks, 0);
        let sGradedSks = 0;
        let sPoints = 0;
        for (const c of sCourses) {
          if (c.final_score !== null) {
            sGradedSks += c.sks;
            sPoints += c.quality_point;
          }
        }
        const sIps = sGradedSks > 0 ? Math.round((sPoints / sGradedSks) * 100) / 100 : 0.00;
        runningSks += sGradedSks;
        runningPoints += sPoints;
        const sIpk = runningSks > 0 ? Math.round((runningPoints / runningSks) * 100) / 100 : sIps;

        const isCurrent = semNum === activeSemester;
        const status = isCurrent ? 'Aktif' : 'Selesai';
        const tahun = semNum === 1 ? '2024/2025 Ganjil' : (semNum === 2 ? '2024/2025 Genap' : '2025/2026 Ganjil');
        const predikat = sIps >= 3.75 ? 'Dengan Pujian (Magna Cumlaude)' : (sIps >= 3.0 ? 'Sangat Memuaskan' : 'Memuaskan');

        try {
          db.run(`
            INSERT INTO semester_history (id_user, semester, tahun_ajaran, total_sks, ips, ipk_kumulatif, status_semester, predikat, catatan)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
          `, [userId, semNum, tahun, sTotalSks, sIps, sIpk, status, predikat, `Catatan akademik Semester ${semNum}`]);
        } catch (e) {}
      }

      semesterHistory = db.all('SELECT * FROM semester_history WHERE id_user = ? ORDER BY semester ASC', [userId]);
    }

    // Determine target filtered courses
    let selectedCourses = [];
    const selectedSem = requestedSemester ? (requestedSemester === 'all' ? 'all' : parseInt(requestedSemester)) : 'all';

    if (selectedSem === 'all') {
      selectedCourses = allCoursesEnhanced;
    } else {
      selectedCourses = allCoursesEnhanced.filter(c => c.semester === selectedSem);
    }

    // Calculate metrics for selected courses
    let selectedTotalSks = 0;
    let selectedGradedSks = 0;
    let selectedQualityPoints = 0;
    let selectedAverageScoreSum = 0;
    const gradeDistribution = { 'A': 0, 'AB': 0, 'B': 0, 'BC': 0, 'C': 0, 'D': 0, 'E': 0 };

    for (const c of selectedCourses) {
      selectedTotalSks += c.sks;
      if (c.final_score !== null) {
        selectedGradedSks += c.sks;
        selectedQualityPoints += c.quality_point;
        selectedAverageScoreSum += c.final_score;
        gradeDistribution[c.grade_letter] = (gradeDistribution[c.grade_letter] || 0) + 1;
      }
    }

    const calculatedIps = selectedGradedSks > 0
      ? Math.round((selectedQualityPoints / selectedGradedSks) * 100) / 100
      : 0.00;
    
    const gradedCount = selectedCourses.filter(c => c.final_score !== null).length;
    const calculatedAvg = gradedCount > 0
      ? Math.round((selectedAverageScoreSum / gradedCount) * 10) / 10
      : 0.0;

    // Trend line data for Chart.js
    const trendData = semesterHistory.map(h => ({
      semester: `Sem ${h.semester}`,
      semester_num: h.semester,
      tahun_ajaran: h.tahun_ajaran,
      ips: h.ips,
      ipk: h.ipk_kumulatif,
      total_sks: h.total_sks,
      status: h.status_semester
    }));

    return res.json({
      success: true,
      data: {
        selected_semester: selectedSem,
        active_semester: activeSemester,
        ips: calculatedIps,
        ipk_estimasi: ipkKumulatif,
        total_sks: selectedTotalSks,
        graded_sks: selectedGradedSks,
        average_score: calculatedAvg,
        grade_distribution: gradeDistribution,
        courses: selectedCourses,
        all_courses_by_semester: allCoursesBySemester,
        semesters_summary: semesterHistory,
        cumulative: {
          total_sks: totalCumulativeSks,
          graded_sks: gradedCumulativeSks,
          quality_points: totalCumulativeQualityPoints,
          ipk_kumulatif: ipkKumulatif,
          predikat: ipkKumulatif >= 3.75 ? 'Dengan Pujian (Magna Cumlaude)' : (ipkKumulatif >= 3.0 ? 'Sangat Memuaskan' : 'Memuaskan'),
          trend_ips: trendData,
          total_courses: allCoursesEnhanced.length
        }
      }
    });
  } catch (err) {
    console.error('Get grades error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil data nilai: ' + err.message });
  }
};

exports.getSemestersHistory = (req, res) => {
  try {
    const userId = req.user.id_user;
    const history = db.all(`
      SELECT * FROM semester_history 
      WHERE id_user = ? 
      ORDER BY semester ASC
    `, [userId]);

    return res.json({
      success: true,
      data: history
    });
  } catch (err) {
    console.error('Get semesters history error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat riwayat semester: ' + err.message });
  }
};

exports.getTranskrip = (req, res) => {
  try {
    const userId = req.user.id_user;
    const user = db.get('SELECT id_user, nama, nim, email, prodi, semester FROM users WHERE id_user = ?', [userId]);
    const history = db.all('SELECT * FROM semester_history WHERE id_user = ? ORDER BY semester ASC', [userId]);

    const allCoursesRaw = db.all(`
      SELECT * FROM courses 
      WHERE id_user = ? 
      ORDER BY semester ASC, kode_mk ASC
    `, [userId]);

    const allCoursesEnhanced = allCoursesRaw.map(formatCourseWithGrades);

    const semestersGrouped = [];
    const groupedMap = {};

    for (const c of allCoursesEnhanced) {
      const s = c.semester || 3;
      if (!groupedMap[s]) {
        const hist = history.find(h => h.semester === s);
        groupedMap[s] = {
          semester: s,
          tahun_ajaran: hist ? hist.tahun_ajaran : `Semester ${s}`,
          ips: hist ? hist.ips : 0.00,
          ipk: hist ? hist.ipk_kumulatif : 0.00,
          status: hist ? hist.status_semester : 'Aktif',
          predikat: hist ? hist.predikat : '-',
          courses: []
        };
        semestersGrouped.push(groupedMap[s]);
      }
      groupedMap[s].courses.push(c);
    }

    let totalSks = 0;
    let totalQualityPoints = 0;
    for (const c of allCoursesEnhanced) {
      totalSks += c.sks;
      if (c.final_score !== null) {
        totalQualityPoints += c.quality_point;
      }
    }

    const ipkKumulatif = totalSks > 0 ? Math.round((totalQualityPoints / totalSks) * 100) / 100 : 0.00;

    return res.json({
      success: true,
      data: {
        student: user,
        nomor_transkrip: `TR-PENS-${user.nim || '2026'}-${Date.now().toString().slice(-4)}`,
        tanggal_cetak: new Date().toLocaleDateString('id-ID', { dateStyle: 'long' }),
        total_sks: totalSks,
        ipk_kumulatif: ipkKumulatif,
        predikat_kelulusan: ipkKumulatif >= 3.75 ? 'Dengan Pujian (Magna Cumlaude)' : 'Sangat Memuaskan',
        semesters: semestersGrouped
      }
    });
  } catch (err) {
    console.error('Get transkrip error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memuat transkrip: ' + err.message });
  }
};

exports.createGrade = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, jenis_nilai, nilai, bobot } = req.body;

    if (!id_course || !jenis_nilai || nilai === undefined || bobot === undefined) {
      return res.status(400).json({ success: false, message: 'Mata kuliah, jenis penilaian, nilai, dan bobot wajib diisi.' });
    }

    const course = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
    if (!course) {
      return res.status(403).json({ success: false, message: 'Mata kuliah tidak valid.' });
    }

    const numNilai = parseFloat(nilai);
    const numBobot = parseFloat(bobot);

    if (isNaN(numNilai) || numNilai < 0 || numNilai > 100) {
      return res.status(400).json({ success: false, message: 'Nilai harus berupa angka antara 0 dan 100.' });
    }

    if (isNaN(numBobot) || numBobot <= 0 || numBobot > 100) {
      return res.status(400).json({ success: false, message: 'Bobot harus berupa persentase antara 1% dan 100%.' });
    }

    const result = db.run(`
      INSERT INTO grades (id_course, jenis_nilai, nilai, bobot)
      VALUES (?, ?, ?, ?)
    `, [id_course, jenis_nilai.trim(), numNilai, numBobot]);

    const newGrade = db.get('SELECT * FROM grades WHERE id_grade = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Nilai komponen berhasil dicatat.',
      data: newGrade
    });
  } catch (err) {
    console.error('Create grade error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mencatat nilai: ' + err.message });
  }
};

exports.updateGrade = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;
    const { jenis_nilai, nilai, bobot } = req.body;

    const grade = db.get(`
      SELECT g.* FROM grades g
      JOIN courses c ON g.id_course = c.id_course
      WHERE g.id_grade = ? AND c.id_user = ?
    `, [id, userId]);

    if (!grade) {
      return res.status(404).json({ success: false, message: 'Data nilai tidak ditemukan.' });
    }

    const numNilai = nilai !== undefined ? parseFloat(nilai) : grade.nilai;
    const numBobot = bobot !== undefined ? parseFloat(bobot) : grade.bobot;

    db.run(`
      UPDATE grades
      SET jenis_nilai = ?, nilai = ?, bobot = ?
      WHERE id_grade = ?
    `, [
      jenis_nilai ? jenis_nilai.trim() : grade.jenis_nilai,
      numNilai,
      numBobot,
      id
    ]);

    const updated = db.get('SELECT * FROM grades WHERE id_grade = ?', [id]);

    return res.json({
      success: true,
      message: 'Nilai berhasil diperbarui.',
      data: updated
    });
  } catch (err) {
    console.error('Update grade error:', err);
    return res.status(500).json({ success: false, message: 'Gagal memperbarui nilai: ' + err.message });
  }
};

exports.deleteGrade = (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id } = req.params;

    const grade = db.get(`
      SELECT g.* FROM grades g
      JOIN courses c ON g.id_course = c.id_course
      WHERE g.id_grade = ? AND c.id_user = ?
    `, [id, userId]);

    if (!grade) {
      return res.status(404).json({ success: false, message: 'Nilai tidak ditemukan.' });
    }

    db.run('DELETE FROM grades WHERE id_grade = ?', [id]);

    return res.json({
      success: true,
      message: 'Nilai berhasil dihapus.'
    });
  } catch (err) {
    console.error('Delete grade error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menghapus nilai: ' + err.message });
  }
};

// Suggest Grade Component Weights (AI Evaluation)
exports.suggestWeights = async (req, res) => {
  try {
    const { courseName, sks, courseType, targetScore, id_course, existingScores } = req.body;
    let resolvedCourseName = courseName;
    let resolvedSks = sks;
    let resolvedCourseType = courseType;

    if (id_course) {
      const course = db.get('SELECT * FROM courses WHERE id_course = ?', [id_course]);
      if (course) {
        if (!resolvedCourseName) resolvedCourseName = course.nama_mk;
        if (!resolvedSks) resolvedSks = course.sks;
        if (!resolvedCourseType && course.tipe_mk) resolvedCourseType = course.tipe_mk;
      }
    }

    if (!resolvedCourseName) {
      return res.status(400).json({
        success: false,
        message: 'Nama mata kuliah (courseName atau id_course) wajib disertakan.'
      });
    }

    const result = await AiService.suggestGradeWeights({
      courseName: resolvedCourseName,
      sks: resolvedSks,
      courseType: resolvedCourseType,
      targetScore,
      existingScores
    });

    return res.json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('GradeController suggest weights error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menentukan bobot nilai AI: ' + err.message
    });
  }
};

// 1-Click Apply: Saves or updates the component weights for a given id_course
exports.applySuggestedWeights = async (req, res) => {
  try {
    const userId = req.user.id_user;
    const { id_course, components, weights, courseType, targetScore, reset } = req.body;

    if (!id_course) {
      return res.status(400).json({ success: false, message: 'ID mata kuliah (id_course) wajib disertakan.' });
    }

    const course = db.get('SELECT * FROM courses WHERE id_course = ? AND id_user = ?', [id_course, userId]);
    if (!course) {
      return res.status(404).json({ success: false, message: 'Mata kuliah tidak ditemukan atau Anda tidak memiliki akses.' });
    }

    let resolvedComponents = [];

    const sanitizeScore = v => {
      const n = Math.round(Number(v));
      return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
    };

    if (Array.isArray(components) && components.length > 0) {
      resolvedComponents = components.map(c => ({
        jenis_nilai: c.jenis_nilai || c.jenis || c.name,
        bobot: Math.round(Number(c.bobot || c.weight) || 0),
        nilai: sanitizeScore(c.nilai !== undefined ? c.nilai : c.score)
      }));
    } else if (weights && typeof weights === 'object') {
      resolvedComponents = Object.entries(weights).map(([jenis_nilai, bobot]) => ({
        jenis_nilai,
        bobot: Math.round(Number(bobot) || 0),
        nilai: 0
      }));
    } else {
      // Auto-determine using AI service
      const suggestion = await AiService.suggestGradeWeights({
        courseName: course.nama_mk,
        sks: course.sks,
        courseType: courseType || course.tipe_mk,
        targetScore: targetScore || 85
      });
      resolvedComponents = suggestion.components;
    }

    // Strict invariant: Ensure sum of weights is exactly 100%
    resolvedComponents.forEach(c => {
      c.bobot = Math.max(0, Math.round(Number(c.bobot) || 0));
    });
    let sumBobot = resolvedComponents.reduce((acc, c) => acc + c.bobot, 0);
    if (sumBobot !== 100 && resolvedComponents.length > 0) {
      const diff = 100 - sumBobot;
      let targetIdx = 0;
      let maxWeight = -1;
      resolvedComponents.forEach((c, idx) => {
        if (c.bobot > maxWeight) {
          maxWeight = c.bobot;
          targetIdx = idx;
        }
      });
      resolvedComponents[targetIdx].bobot += diff;
    }

    const existingGrades = db.all('SELECT * FROM grades WHERE id_course = ? ORDER BY id_grade ASC', [id_course]);

    if (reset === true || existingGrades.length === 0) {
      if (reset === true) {
        db.run('DELETE FROM grades WHERE id_course = ?', [id_course]);
      }
      for (const comp of resolvedComponents) {
        if (comp.bobot > 0) {
          db.run(`
            INSERT INTO grades (id_course, jenis_nilai, nilai, bobot)
            VALUES (?, ?, ?, ?)
          `, [id_course, comp.jenis_nilai, comp.nilai || 0, comp.bobot]);
        }
      }
    } else {
      // Intelligently map and update existing grades, preserving student scores (nilai)
      const usedGradeIds = new Set();

      for (const comp of resolvedComponents) {
        const cName = comp.jenis_nilai.toLowerCase();
        // Match existing grades that correspond to this component
        const matches = existingGrades.filter(g =>
          !usedGradeIds.has(g.id_grade) &&
          (g.jenis_nilai.toLowerCase().includes(cName) || cName.includes(g.jenis_nilai.toLowerCase()))
        );

        if (matches.length === 1) {
          db.run('UPDATE grades SET bobot = ?, nilai = ? WHERE id_grade = ?', [comp.bobot, comp.nilai || 0, matches[0].id_grade]);
          usedGradeIds.add(matches[0].id_grade);
        } else if (matches.length > 1) {
          const splitBobot = Math.floor(comp.bobot / matches.length);
          const remainder = comp.bobot % matches.length;
          matches.forEach((m, idx) => {
            const b = splitBobot + (idx === 0 ? remainder : 0);
            db.run('UPDATE grades SET bobot = ?, nilai = ? WHERE id_grade = ?', [b, comp.nilai || 0, m.id_grade]);
            usedGradeIds.add(m.id_grade);
          });
        } else if (comp.bobot > 0) {
          // If no matching existing grade and bobot > 0, insert placeholder component
          db.run(`
            INSERT INTO grades (id_course, jenis_nilai, nilai, bobot)
            VALUES (?, ?, ?, ?)
          `, [id_course, comp.jenis_nilai, comp.nilai || 0, comp.bobot]);
        }
      }

      // If any existing grade was not matched, adjust to prevent total exceeding 100%
      const currentCourseGrades = db.all('SELECT * FROM grades WHERE id_course = ?', [id_course]);
      const currentTotal = currentCourseGrades.reduce((acc, g) => acc + g.bobot, 0);
      if (currentTotal > 100) {
        existingGrades.forEach(g => {
          if (!usedGradeIds.has(g.id_grade)) {
            db.run('UPDATE grades SET bobot = 0 WHERE id_grade = ?', [g.id_grade]);
          }
        });
      }
    }

    // Persist course type if provided
    if (courseType) {
      try {
        db.run('UPDATE courses SET tipe_mk = ? WHERE id_course = ?', [courseType, id_course]);
      } catch (e) {}
    }

    // Persist target score on course when provided so AI can aim at it
    if (targetScore !== undefined && targetScore !== null && !isNaN(Number(targetScore))) {
      try { db.run('UPDATE courses SET target_score = ? WHERE id_course = ?', [Number(targetScore), id_course]); } catch (e) {}
    }

    // Retrieve fresh updated grades
    const updatedGrades = db.all('SELECT * FROM grades WHERE id_course = ? ORDER BY id_grade ASC', [id_course]);
    const finalTotalWeight = updatedGrades.reduce((acc, g) => acc + g.bobot, 0);

    // Notification
    try {
      db.run(`
        INSERT INTO notifications (id_user, pesan, tipe)
        VALUES (?, ?, ?)
      `, [userId, `Bobot komponen penilaian ${course.nama_mk} disinkronisasi ke standar 100% (${finalTotalWeight}%).`, 'ai']);
    } catch (e) {}

    return res.json({
      success: true,
      message: `Bobot penilaian untuk ${course.nama_mk} berhasil diterapkan (Total: ${finalTotalWeight}%).`,
      data: {
        id_course: course.id_course,
        nama_mk: course.nama_mk,
        course_type: courseType || course.tipe_mk || 'Campuran',
        total_weight: finalTotalWeight,
        grades: updatedGrades
      }
    });
  } catch (err) {
    console.error('Apply suggested weights error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menerapkan bobot penilaian: ' + err.message });
  }
};
