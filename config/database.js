const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_FILE = path.join(__dirname, '..', 'aura.sqlite');

let dbInstance = null;
let saveTimeout = null;

function saveDb() {
  if (!dbInstance) return;
  try {
    const data = dbInstance.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_FILE, buffer);
  } catch (err) {
    console.error('Error saving SQLite database to file:', err);
  }
}

function debounceSave() {
  if (saveTimeout) clearTimeout(saveTimeout);
  saveTimeout = setTimeout(saveDb, 150);
}

async function initDatabase() {
  if (dbInstance) return dbInstance;

  const SQL = await initSqlJs();
  if (fs.existsSync(DB_FILE)) {
    try {
      const fileBuffer = fs.readFileSync(DB_FILE);
      dbInstance = new SQL.Database(fileBuffer);
      console.log('Loaded existing SQLite database from', DB_FILE);
    } catch (e) {
      console.warn('Could not read existing database, creating fresh one:', e.message);
      dbInstance = new SQL.Database();
    }
  } else {
    dbInstance = new SQL.Database();
    console.log('Created fresh in-memory SQLite database');
  }

  // Enable foreign keys
  dbInstance.run('PRAGMA foreign_keys = ON;');

  // Create tables according to proposal ERD
  createSchema();
  saveDb();

  return dbInstance;
}

function createSchema() {
  const schemaSql = `
    CREATE TABLE IF NOT EXISTS users (
      id_user INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      nim TEXT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      prodi TEXT,
      semester INTEGER DEFAULT 1,
      role TEXT CHECK(role IN ('mahasiswa', 'admin')) DEFAULT 'mahasiswa',
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS courses (
      id_course INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      kode_mk TEXT NOT NULL,
      nama_mk TEXT NOT NULL,
      sks INTEGER NOT NULL,
      dosen TEXT,
      warna TEXT DEFAULT '#4f46e5',
      semester INTEGER DEFAULT 3,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS schedules (
      id_schedule INTEGER PRIMARY KEY AUTOINCREMENT,
      id_course INTEGER NOT NULL,
      hari TEXT NOT NULL,
      jam_mulai TEXT NOT NULL,
      jam_selesai TEXT NOT NULL,
      ruangan TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_course) REFERENCES courses(id_course) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id_task INTEGER PRIMARY KEY AUTOINCREMENT,
      id_course INTEGER NOT NULL,
      judul TEXT NOT NULL,
      deskripsi TEXT,
      deadline DATETIME NOT NULL,
      prioritas TEXT CHECK(prioritas IN ('Rendah', 'Sedang', 'Tinggi')) DEFAULT 'Sedang',
      status TEXT CHECK(status IN ('Belum Selesai', 'Dalam Proses', 'Selesai')) DEFAULT 'Belum Selesai',
      completed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_course) REFERENCES courses(id_course) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS grades (
      id_grade INTEGER PRIMARY KEY AUTOINCREMENT,
      id_course INTEGER NOT NULL,
      jenis_nilai TEXT NOT NULL,
      nilai REAL NOT NULL,
      bobot REAL NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_course) REFERENCES courses(id_course) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS academic_goals (
      id_goal INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      jenis_target TEXT NOT NULL,
      nilai_target REAL NOT NULL,
      deadline DATE,
      status TEXT CHECK(status IN ('Belum Tercapai', 'Dalam Proses', 'Tercapai')) DEFAULT 'Dalam Proses',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_notes (
      id_note INTEGER PRIMARY KEY AUTOINCREMENT,
      id_course INTEGER NOT NULL,
      judul TEXT NOT NULL,
      isi TEXT NOT NULL,
      tanggal DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_course) REFERENCES courses(id_course) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id_session INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      id_course INTEGER,
      durasi_menit INTEGER NOT NULL,
      tanggal DATETIME NOT NULL,
      catatan TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE,
      FOREIGN KEY (id_course) REFERENCES courses(id_course) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS aura_scores (
      id_score INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      periode TEXT NOT NULL,
      skor REAL NOT NULL,
      rincian TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id_notif INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      pesan TEXT NOT NULL,
      waktu DATETIME DEFAULT CURRENT_TIMESTAMP,
      dibaca INTEGER DEFAULT 0,
      tipe TEXT DEFAULT 'info',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_evaluations (
      id_eval INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      periode TEXT NOT NULL,
      kesimpulan TEXT NOT NULL,
      saran TEXT NOT NULL,
      kekuatan TEXT,
      kelemahan TEXT,
      estimasi_waktu TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_document_scans (
      id_scan INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      nama_berkas TEXT NOT NULL,
      tipe_dokumen TEXT NOT NULL,
      nomor_dokumen TEXT,
      ringkasan TEXT,
      hasil_json TEXT NOT NULL,
      overall_status TEXT DEFAULT 'LOLOS',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS ai_consultations (
      id_chat INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      pertanyaan TEXT NOT NULL,
      jawaban TEXT NOT NULL,
      topik TEXT DEFAULT 'Umum',
      model_used TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS study_tips (
      id_tip INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      judul TEXT NOT NULL,
      isi TEXT NOT NULL,
      kategori TEXT DEFAULT 'Umum',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS semester_history (
      id_sem_history INTEGER PRIMARY KEY AUTOINCREMENT,
      id_user INTEGER NOT NULL,
      semester INTEGER NOT NULL,
      tahun_ajaran TEXT NOT NULL,
      total_sks INTEGER NOT NULL,
      ips REAL NOT NULL,
      ipk_kumulatif REAL NOT NULL,
      status_semester TEXT DEFAULT 'Selesai',
      predikat TEXT,
      catatan TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
    );
  `;

  dbInstance.run(schemaSql);

  // Migrations for existing databases
  try {
    dbInstance.run("ALTER TABLE courses ADD COLUMN semester INTEGER DEFAULT 3");
  } catch (e) {
    // Column already exists
  }

  try {
    dbInstance.run("ALTER TABLE courses ADD COLUMN tipe_mk TEXT DEFAULT 'Campuran'");
  } catch (e) {
    // Column already exists
  }
  try {
    dbInstance.run("ALTER TABLE ai_evaluations ADD COLUMN estimasi_waktu TEXT");
  } catch (e) {
    // Column already exists or already migrated
  }
}

// Database helper functions
const db = {
  get: (sql, params = []) => {
    if (!dbInstance) throw new Error('Database not initialized');
    const stmt = dbInstance.prepare(sql);
    try {
      stmt.bind(params);
      if (stmt.step()) {
        return stmt.getAsObject();
      }
      return null;
    } finally {
      stmt.free();
    }
  },

  all: (sql, params = []) => {
    if (!dbInstance) throw new Error('Database not initialized');
    const stmt = dbInstance.prepare(sql);
    const results = [];
    try {
      stmt.bind(params);
      while (stmt.step()) {
        results.push(stmt.getAsObject());
      }
      return results;
    } finally {
      stmt.free();
    }
  },

  run: (sql, params = []) => {
    if (!dbInstance) throw new Error('Database not initialized');
    const stmt = dbInstance.prepare(sql);
    try {
      stmt.run(params);
      const res = dbInstance.exec('SELECT last_insert_rowid() AS id, changes() AS changes');
      let lastInsertRowid = 0;
      let changes = 0;
      if (res.length > 0 && res[0].values.length > 0) {
        lastInsertRowid = res[0].values[0][0];
        changes = res[0].values[0][1];
      }
      debounceSave();
      return { lastInsertRowid, changes };
    } finally {
      stmt.free();
    }
  },

  exec: (sql) => {
    if (!dbInstance) throw new Error('Database not initialized');
    dbInstance.run(sql);
    debounceSave();
  },

  save: () => {
    saveDb();
  }
};

module.exports = {
  initDatabase,
  db
};
