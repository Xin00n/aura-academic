const express = require('express');
const router = express.Router();

const { authMiddleware, adminOnly, optionalAuth } = require('../middleware/auth');

const authController = require('../controllers/authController');
const courseController = require('../controllers/courseController');
const scheduleController = require('../controllers/scheduleController');
const taskController = require('../controllers/taskController');
const gradeController = require('../controllers/gradeController');
const goalController = require('../controllers/goalController');
const noteController = require('../controllers/noteController');
const timerController = require('../controllers/timerController');
const scoreController = require('../controllers/scoreController');
const aiController = require('../controllers/aiController');
const adminController = require('../controllers/adminController');
const tipsController = require('../controllers/tipsController');
const notifController = require('../controllers/notifController');
const javaController = require('../controllers/javaController');

// 1. Authentication & Profile
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', authMiddleware, authController.getMe);
router.put('/auth/profile', authMiddleware, authController.updateProfile);
router.post('/auth/quick-switch', authController.quickSwitch);

// 2. Courses
router.get('/courses', authMiddleware, courseController.getCourses);
router.get('/courses/:id', authMiddleware, courseController.getCourseById);
router.post('/courses', authMiddleware, courseController.createCourse);
router.put('/courses/:id', authMiddleware, courseController.updateCourse);
router.delete('/courses/:id', authMiddleware, courseController.deleteCourse);

// 3. Schedules
router.get('/schedules', authMiddleware, scheduleController.getSchedules);
router.post('/schedules', authMiddleware, scheduleController.createSchedule);
router.put('/schedules/:id', authMiddleware, scheduleController.updateSchedule);
router.delete('/schedules/:id', authMiddleware, scheduleController.deleteSchedule);

// 4. Tasks
router.get('/tasks', authMiddleware, taskController.getTasks);
router.post('/tasks', authMiddleware, taskController.createTask);
router.put('/tasks/:id', authMiddleware, taskController.updateTask);
router.patch('/tasks/:id/toggle', authMiddleware, taskController.toggleTaskStatus);
router.delete('/tasks/:id', authMiddleware, taskController.deleteTask);

// 5. Grades & IPS/IPK calculation & Semester History
router.get('/grades', authMiddleware, gradeController.getGradesSummary);
router.get('/grades/transkrip', authMiddleware, gradeController.getTranskrip);
router.get('/semesters', authMiddleware, gradeController.getSemestersHistory);
router.post('/grades/suggest-weights', optionalAuth, gradeController.suggestWeights);
router.post('/grades/apply-suggested-weights', authMiddleware, gradeController.applySuggestedWeights);
router.post('/grades', authMiddleware, gradeController.createGrade);
router.put('/grades/:id', authMiddleware, gradeController.updateGrade);
router.delete('/grades/:id', authMiddleware, gradeController.deleteGrade);

// 6. Academic Goals
router.get('/goals', authMiddleware, goalController.getGoals);
router.post('/goals', authMiddleware, goalController.createGoal);
router.put('/goals/:id', authMiddleware, goalController.updateGoal);
router.delete('/goals/:id', authMiddleware, goalController.deleteGoal);

// 7. Study Notes
router.get('/notes', authMiddleware, noteController.getNotes);
router.post('/notes', authMiddleware, noteController.createNote);
router.put('/notes/:id', authMiddleware, noteController.updateNote);
router.delete('/notes/:id', authMiddleware, noteController.deleteNote);

// 8. Focus Timer & Study Sessions
router.post('/timer/session', authMiddleware, timerController.logSession);
router.get('/timer/sessions', authMiddleware, timerController.getSessions);

// 9. Aura Score
router.get('/aura-score', authMiddleware, scoreController.getAuraScore);
router.post('/aura-score/calculate', authMiddleware, scoreController.calculateAndSaveAuraScore);

// 10. AI Evaluation & Document Intelligence (Matching SPPG AI Pipeline)
router.get('/ai/evaluations', authMiddleware, aiController.getEvaluations);
router.post('/ai/evaluate', authMiddleware, aiController.generateEvaluation);
router.get('/ai/config', authMiddleware, aiController.getConfig);
router.post('/ai/config', authMiddleware, aiController.saveConfig);
router.post('/ai/test-connection', optionalAuth, aiController.testConnection);
router.post('/ai/consult', authMiddleware, aiController.consult);
router.post('/ai/suggest-weights', optionalAuth, aiController.suggestWeights);
router.post('/ai/apply-suggested-weights', authMiddleware, gradeController.applySuggestedWeights);

// 11. Study Tips
router.get('/tips', authMiddleware, tipsController.getTips);
router.post('/tips', authMiddleware, adminOnly, tipsController.createTip);
router.put('/tips/:id', authMiddleware, adminOnly, tipsController.updateTip);
router.delete('/tips/:id', authMiddleware, adminOnly, tipsController.deleteTip);

// 12. Notifications
router.get('/notifications', authMiddleware, notifController.getNotifications);
router.patch('/notifications/:id/read', authMiddleware, notifController.markAsRead);
router.post('/notifications/read-all', authMiddleware, notifController.markAllAsRead);

// 13. Admin Panel
router.get('/admin/stats', authMiddleware, adminOnly, adminController.getStats);
router.get('/admin/users', authMiddleware, adminOnly, adminController.getUsers);
router.get('/admin/users/:id/academic-detail', authMiddleware, adminOnly, adminController.getUserAcademicDetail);
router.post('/admin/users', authMiddleware, adminOnly, adminController.createUser);
router.put('/admin/users/:id', authMiddleware, adminOnly, adminController.updateUser);
router.delete('/admin/users/:id', authMiddleware, adminOnly, adminController.deleteUser);
router.post('/admin/reset-password/:id', authMiddleware, adminOnly, adminController.resetPassword);
router.get('/admin/export-db', authMiddleware, adminOnly, adminController.exportDatabase);

// 14. Project Proposal Specification & Metadata
router.get('/proposal-info', (req, res) => {
  res.json({
    success: true,
    data: {
      title: 'Aura Improvement: Pengembangan Diri Mahasiswa',
      course: 'Mata Kuliah PBO (Pemrograman Berorientasi Objek)',
      institution: 'Program Studi D3 Teknik Informatika PSDKU Lamongan - PENS',
      year: 2026,
      lecturer: 'Yunia Ikawati, S.ST, M.Tr.Kom.',
      authors: [
        { name: 'Galang Dwi Bagus Kurniawan', nim: '3125521055', role: 'Backend & Database' },
        { name: 'Revano Ananda Wijaya', nim: '3125521038', role: 'Frontend & UI/UX' },
        { name: 'Moh. Zainul Bagus Salam', nim: '3125521048', role: 'AI, Fitur Pendukung & Dokumentasi' }
      ],
      diagrams: {
        use_case: '/assets/diagrams/use-case.png',
        flowchart: '/assets/diagrams/flowchart.png',
        erd: '/assets/diagrams/erd.png',
        logo: '/assets/diagrams/pens-logo.png'
      },
      tables_count: 12,
      features_count: 11
    }
  });
});

// 15. Shaders.com Integration (Key: ak_AF3JAB31VQV2VPCRTT9H2036VWC1QMG1)
router.get('/shaders/config', (req, res) => {
  const apiKey = process.env.SHADERS_API_KEY || 'ak_AF3JAB31VQV2VPCRTT9H2036VWC1QMG1';
  const projectId = process.env.SHADERS_PROJECT_ID || 'fd876bba-cf8a-40ea-a09c-cfebb08c06ab';
  const shaderId = process.env.SHADERS_SHADER_ID || '4744201';

  res.json({
    success: true,
    data: {
      provider: 'shaders.com',
      status: 'connected',
      apiKeyMasked: apiKey.slice(0, 10) + '...' + apiKey.slice(-4),
      project: {
        id: projectId,
        title: 'Proud Diamond'
      },
      activeShader: {
        id: shaderId,
        title: 'hello world (Proud Diamond Mesh)',
        format: 'js/webgpu',
        engine: 'WebGPU + GLSL fallback'
      },
      availablePresets: [
        { id: 0, name: 'Proud Diamond', desc: 'MeshGradient + Glass Refraction 3D (#0f121f, #00008f, #8800ff)' },
        { id: 1, name: 'Aurora Lights', desc: 'Northern Lights 3 (#4a7d48dd) Ethereal Curtain (#0b1329, #29ff8d, #8d54ff, #1122d9)' },
        { id: 2, name: 'Cyber Violet', desc: 'Linear Dark High-Luminescence (#08090c, #5f08ea, #00ffe0, #7c3aed)' }
      ]
    }
  });
});

// 16. Java Companion Engine (PBO Integration - Auxiliary/Non-Intrusive)
router.get('/java/status', javaController.getStatus);
router.get('/java/evaluasi', javaController.getEvaluasi);
router.post('/java/test-bentrok', javaController.testBentrok);

module.exports = router;
