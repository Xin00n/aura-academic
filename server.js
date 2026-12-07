require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./config/database');
const { runSeed } = require('./seed');
const apiRoutes = require('./routes/api');

const app = express();
const args = process.argv.slice(2);
const portIndex = args.indexOf('--port');
const cliPort = portIndex !== -1 ? args[portIndex + 1] : null;
const PORT = cliPort || process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files (frontend)
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api', apiRoutes);

// Dedicated standalone Auth routes (matching Kilo.ai design)
app.get(['/users/sign_in', '/users/sign_up', '/sign_in', '/signin'], (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'users', 'sign_in.html'));
});

// Catch-all for Single Page Application
app.use((req, res, next) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'Endpoint API tidak ditemukan.' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server internal: ' + (err.message || 'Internal Error')
  });
});

// Start Server
async function startServer() {
  try {
    console.log('Menginisialisasi database SQLite...');
    await initDatabase();
    
    // Seed initial data if database is fresh
    await runSeed();
    const { seedSemesterHistory } = require('./scripts/seedSemesterHistory');
    await seedSemesterHistory();

    app.listen(PORT, '0.0.0.0', () => {
      console.log('========================================================');
      console.log(`🚀 Aura Improvement Web Application Berhasil Dijalankan!`);
      console.log(`📡 URL Akses: http://localhost:${PORT}`);
      console.log(`🎓 Politeknik Elektronika Negeri Surabaya - PSDKU Lamongan`);
      console.log(`👤 Akun Mahasiswa Demo: galang@aura.ac.id / mahasiswa123`);
      console.log(`🛡️ Akun Admin Demo:     admin@aura.ac.id / admin123`);
      console.log('========================================================');
    });
  } catch (error) {
    console.error('Gagal menjalankan server:', error);
    process.exit(1);
  }
}

startServer();
