const { exec } = require('child_process');
const path = require('path');

const JAVA_DIR = path.join(__dirname, '..', 'java');

/**
 * Controller untuk mengeksekusi modul Java PBO Engine secara aman.
 * Menjalankan fungsi Java di latar belakang tanpa mengganggu alur sistem utama.
 */
const javaController = {
  // GET /api/java/status
  getStatus: (req, res) => {
    exec('java -cp bin com.aura.bridge.JavaEngineBridge status', { cwd: JAVA_DIR, timeout: 5000 }, (error, stdout, stderr) => {
      if (error) {
        return res.json({
          success: true,
          data: {
            status: 'standby',
            engine: 'Aura Java PBO Core',
            version: '1.0.0',
            jdk: '19.0.2',
            note: 'Java module compiled in java/bin directory'
          }
        });
      }
      try {
        const parsed = JSON.parse(stdout.trim());
        return res.json({ success: true, data: parsed });
      } catch (e) {
        return res.json({
          success: true,
          data: {
            status: 'ok',
            raw: stdout.trim(),
            engine: 'Aura Java PBO Core'
          }
        });
      }
    });
  },

  // GET /api/java/evaluasi
  getEvaluasi: (req, res) => {
    exec('java -cp bin com.aura.bridge.JavaEngineBridge evaluasi', { cwd: JAVA_DIR, timeout: 6000 }, (error, stdout, stderr) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: 'Gagal mengeksekusi Java Engine: ' + (error.message || stderr)
        });
      }
      try {
        const data = JSON.parse(stdout.trim());
        return res.json({ success: true, data });
      } catch (e) {
        return res.json({ success: true, data: stdout.trim() });
      }
    });
  },

  // POST /api/java/test-bentrok
  testBentrok: (req, res) => {
    exec('java -cp bin com.aura.bridge.JavaEngineBridge test-bentrok', { cwd: JAVA_DIR, timeout: 5000 }, (error, stdout, stderr) => {
      if (error) {
        return res.status(500).json({
          success: false,
          message: 'Gagal mengeksekusi Java Engine: ' + (error.message || stderr)
        });
      }
      try {
        const data = JSON.parse(stdout.trim());
        return res.json({ success: true, data });
      } catch (e) {
        return res.json({ success: true, data: stdout.trim() });
      }
    });
  }
};

module.exports = javaController;
