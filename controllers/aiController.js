const { db } = require('../config/database');
const { getAiConfig, saveAiConfig } = require('../config/aiConfig');
const AiService = require('../services/aiService');

// Generate Academic Summary Payload (No PII: strictly aggregated academic stats as required by proposal)
function prepareAnonymizedAcademicSummary(userId) {
  const courses = db.all('SELECT * FROM courses WHERE id_user = ?', [userId]);
  const tasks = db.all(`
    SELECT t.* FROM tasks t
    JOIN courses c ON t.id_course = c.id_course
    WHERE c.id_user = ?
  `, [userId]);

  const goals = db.all('SELECT * FROM academic_goals WHERE id_user = ?', [userId]);

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const oneWeekAgoStr = oneWeekAgo.toISOString().replace('T', ' ').substring(0, 19);
  const recentSessions = db.all('SELECT durasi_menit FROM study_sessions WHERE id_user = ? AND tanggal >= ?', [userId, oneWeekAgoStr]);

  let totalSks = 0;
  let gradedSks = 0;
  let totalQualityPoints = 0;
  const courseDetails = [];

  for (const c of courses) {
    totalSks += c.sks;
    const grades = db.all('SELECT nilai, bobot FROM grades WHERE id_course = ?', [c.id_course]);
    let sum = 0, wSum = 0;
    for (const g of grades) {
      sum += (g.nilai * g.bobot);
      wSum += g.bobot;
    }
    let finalScore = null;
    if (wSum > 0) {
      finalScore = Math.round((sum / wSum) * 10) / 10;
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

    courseDetails.push({
      nama_mk: c.nama_mk,
      sks: c.sks,
      final_score: finalScore
    });
  }

  const estimatedIps = gradedSks > 0 ? (totalQualityPoints / gradedSks) : 0.0;

  // Task stats
  const now = new Date();
  let completedCount = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;

  tasks.forEach((t) => {
    if (t.status === 'Selesai') {
      completedCount++;
    } else {
      const diffHours = (new Date(t.deadline) - now) / (1000 * 60 * 60);
      if (diffHours < 0) overdueCount++;
      else if (diffHours <= 72) dueSoonCount++;
    }
  });

  const completionRate = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 100;

  // Study stats
  let totalWeeklyMinutes = 0;
  recentSessions.forEach(s => totalWeeklyMinutes += s.durasi_menit);

  // Latest Aura Score
  const latestScore = db.get('SELECT skor FROM aura_scores WHERE id_user = ? ORDER BY id_score DESC LIMIT 1', [userId]);

  return {
    coursesCount: courses.length,
    totalSks,
    estimatedIps,
    courseDetails,
    taskStats: {
      total: tasks.length,
      completedCount,
      pendingCount: tasks.length - completedCount,
      overdueCount,
      dueSoonCount,
      completionRate
    },
    studyStats: {
      weeklyMinutes: totalWeeklyMinutes,
      weeklyHours: Math.round((totalWeeklyMinutes / 60) * 10) / 10,
      sessionsCount: recentSessions.length
    },
    goalStats: {
      total: goals.length,
      achieved: goals.filter(g => g.status === 'Tercapai').length
    },
    auraScore: latestScore ? latestScore.skor : 85.0
  };
}

// Call external LLM (Gemini or Gemma) if configured, fallback to high-precision internal engine
async function callExternalLlmIfAvailable(summary) {
  const cfg = getAiConfig();
  const apiKey = cfg.api_key || process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY;
  const model = cfg.model || 'gemini-3.6-flash';

  if (apiKey && apiKey !== 'your_google_ai_studio_api_key') {
    try {
      const prompt = `Anda adalah asisten AI akademik Aura Improvement untuk mahasiswa perguruan tinggi (D3 Teknik Informatika PENS).
Analisis data performa akademik ringkas mahasiswa berikut:
${JSON.stringify(summary, null, 2)}

Susunlah evaluasi dalam format JSON murni tanpa markdown triple-backticks dengan key:
- "kesimpulan": ringkasan evaluasi performa akademik menyeluruh (2-3 kalimat ramah, profesional, dan memotivasi).
- "kekuatan": 2-3 poin kekuatan akademik yang berhasil dicapai (pisahkan baris baru dengan bullet '• ').
- "kelemahan": 2-3 poin area yang masih rentan atau perlu perbaikan (pisahkan baris baru dengan bullet '• ').
- "saran": 3-4 langkah aksi belajar terpersonalisasi yang konkret dan realistis (bernomor 1., 2., 3., dll).
- "estimasi_waktu": estimasi waktu perbaikan/akselerasi target nilai (contoh: "3 Minggu Intensif (Persiapan UTS & Praktikum)").
Gunakan Bahasa Indonesia yang baku, profesional, dan suportif.`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const auth = AiService.getGeminiAuth(apiKey);
      const response = await fetch(AiService.geminiUrl(auth, model), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...auth.headers },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        const textContent = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (textContent) {
          const parsed = JSON.parse(textContent);
          return {
            kesimpulan: parsed.kesimpulan,
            saran: parsed.saran,
            kekuatan: parsed.kekuatan,
            kelemahan: parsed.kelemahan,
            estimasi_waktu: parsed.estimasi_waktu || '3 Minggu Pemantapan Mandiri'
          };
        }
      }
    } catch (e) {
      console.warn('Gemini API call notice, falling back to local intelligent engine:', e.message);
    }
  }

  // Fallback to internal heuristic AI matching SPPG
  return AiService.generateComprehensiveEvaluation(summary);
}

// 1. Get Evaluations History
exports.getEvaluations = (req, res) => {
  try {
    const userId = req.user.id_user;

    const evaluations = db.all(`
      SELECT * FROM ai_evaluations 
      WHERE id_user = ? 
      ORDER BY created_at DESC
    `, [userId]);

    return res.json({
      success: true,
      data: evaluations
    });
  } catch (err) {
    console.error('Get evaluations error:', err);
    return res.status(500).json({ success: false, message: 'Gagal mengambil riwayat evaluasi AI: ' + err.message });
  }
};

// 2. Generate New Evaluation
exports.generateEvaluation = async (req, res) => {
  try {
    const userId = req.user.id_user;
    const { periode } = req.body;

    const now = new Date();
    const targetPeriod = periode || `${now.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}`;

    const summary = prepareAnonymizedAcademicSummary(userId);
    const evaluationResult = await callExternalLlmIfAvailable(summary);

    const result = db.run(`
      INSERT INTO ai_evaluations (id_user, periode, kesimpulan, saran, kekuatan, kelemahan, estimasi_waktu)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [
      userId,
      targetPeriod,
      evaluationResult.kesimpulan,
      evaluationResult.saran,
      evaluationResult.kekuatan,
      evaluationResult.kelemahan,
      evaluationResult.estimasi_waktu || '3 Minggu Pemantapan Mandiri'
    ]);

    // Send notification
    db.run(`
      INSERT INTO notifications (id_user, pesan, tipe)
      VALUES (?, ?, ?)
    `, [userId, `Evaluasi AI periode ${targetPeriod} telah selesai disusun dan siap ditinjau.`, 'ai']);

    const newEval = db.get('SELECT * FROM ai_evaluations WHERE id_eval = ?', [result.lastInsertRowid]);

    return res.status(201).json({
      success: true,
      message: 'Evaluasi akademik AI berhasil dibuat!',
      data: newEval
    });
  } catch (err) {
    console.error('Generate evaluation error:', err);
    return res.status(500).json({ success: false, message: 'Gagal menyusun evaluasi AI: ' + err.message });
  }
};

// 3. Get AI Configuration & Supported Models
exports.getConfig = (req, res) => {
  try {
    const config = getAiConfig();
    return res.json({
      success: true,
      data: config
    });
  } catch (err) {
    console.error('Get AI config error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 4. Save AI Settings (Admin / User)
exports.saveConfig = (req, res) => {
  try {
    const { model, api_key } = req.body;
    const updated = saveAiConfig({ model, api_key });
    return res.json({
      success: true,
      message: 'Pengaturan Model AI berhasil disimpan!',
      data: updated
    });
  } catch (err) {
    console.error('Save AI config error:', err);
    return res.status(500).json({ success: false, message: err.message });
  }
};

// 5. Test AI Live Connection (Ping Latency Test)
exports.testConnection = async (req, res) => {
  try {
    const { model, api_key } = req.body;
    const result = await AiService.testAiConnection(api_key, model);
    return res.json(result);
  } catch (err) {
    console.error('Test AI connection error:', err);
    return res.status(500).json({
      success: false,
      status: 'ERROR',
      message: 'Uji koneksi AI gagal: ' + err.message
    });
  }
};

// 6. Consult AI Study Assistant (Interactive Chat)
exports.consult = async (req, res) => {
  try {
    const userId = req.user.id_user;
    const { query, topic, history } = req.body;

    if (!query || !query.trim()) {
      return res.status(400).json({ success: false, message: 'Pertanyaan tidak boleh kosong.' });
    }

    const summary = prepareAnonymizedAcademicSummary(userId);
    const userProfile = db.get('SELECT nama, nim, prodi, semester FROM users WHERE id_user = ?', [userId]);

    const result = await AiService.consultAiAssistant({
      query,
      topic,
      history,
      userId,
      userProfile,
      academicSummary: summary
    });

    if (result.success === false) {
      return res.status(400).json({
        success: false,
        message: result.answer,
        data: result
      });
    }

    // Save to consultation history
    try {
      db.run(`
        INSERT INTO ai_consultations (id_user, pertanyaan, jawaban, topik, model_used)
        VALUES (?, ?, ?, ?, ?)
      `, [userId, query, result.answer, result.topic || topic || 'Umum', result.model_used]);
    } catch (eDb) {
      console.warn('Consultation log notice:', eDb.message);
    }

    return res.json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('Consult AI error:', err);
    return res.status(500).json({ success: false, message: 'Gagal berkonsultasi dengan AI: ' + err.message });
  }
};

// 7. Suggest Grade Component Weights (AI Evaluation of Course Nature)
exports.suggestWeights = async (req, res) => {
  try {
    const { courseName, sks, courseType, targetScore, id_course } = req.body;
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
      targetScore
    });

    return res.json({
      success: true,
      data: result
    });
  } catch (err) {
    console.error('Suggest weights error:', err);
    return res.status(500).json({
      success: false,
      message: 'Gagal menentukan bobot nilai AI: ' + err.message
    });
  }
};
