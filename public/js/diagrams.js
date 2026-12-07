/**
 * Aura Improvement - Proposal Diagrams & Documentation View (Linear Dark Design System)
 */

const DiagramsView = {
  info: null,

  async render() {
    const container = document.getElementById('view-docs');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Memuat diagram & arsitektur proposal...</div>`;

    try {
      const res = await App.api('/proposal-info');
      this.info = res?.data || {};

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat dokumentasi</div>`;
    }
  },

  renderContent(container) {
    const d = this.info.diagrams || {};

    container.innerHTML = `
      <!-- Hero Header -->
      <div class="linear-panel-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="absolute -right-16 -top-16 w-64 h-64 bg-[#5e6ad2]/15 rounded-full blur-3xl pointer-events-none"></div>

        <div class="max-w-xl relative z-10">
          <div class="flex items-center gap-2 mb-2">
            <span class="linear-badge">PBO Project Specification</span>
            <span class="text-xs text-[#828fff] font-mono">D3 TI PSDKU Lamongan PENS 2026</span>
          </div>
          <h2 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Dokumentasi & Arsitektur Sistem</h2>
          <p class="text-white text-xs sm:text-sm mt-1 leading-relaxed">
            Spesifikasi resmi perancangan aplikasi Aura Improvement: Use Case Diagram, Flowchart Alur Sistem, dan Entity Relationship Diagram (ERD) 12 Tabel.
          </p>
        </div>
        <div class="bg-[#0a0b0e] p-3 rounded-2xl border border-[#23252a] text-center shrink-0 relative z-10">
          <img src="/assets/diagrams/pens-logo.png" class="w-16 h-16 object-contain mx-auto" alt="Logo PENS" onerror="this.style.display='none'">
          <span class="text-[10px] font-medium text-[#8a8f98] mt-1 block">PENS PSDKU Lamongan</span>
        </div>
      </div>

      <!-- Authors & Team Distribution Grid -->
      <div class="linear-panel rounded-3xl p-6 space-y-4">
        <h3 class="font-bold text-white text-sm flex items-center gap-2">
          <i data-lucide="users" class="w-4 h-4 text-[#828fff]"></i>
          Informasi Tim Pengembang & Dosen Pembimbing
        </h3>

        <div class="p-4 rounded-xl bg-[#0a0b0e] border border-[#23252a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
          <div>
            <span class="text-[#8a8f98] block text-[10px] uppercase tracking-wider font-semibold">Dosen Pengampu Mata Kuliah PBO</span>
            <span class="font-bold text-white text-sm">Yunia Ikawati, S.ST, M.Tr.Kom.</span>
          </div>
          <span class="px-3 py-1 bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30 font-semibold rounded-lg text-xs">
            Departemen TIK - PENS
          </span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div class="p-4 rounded-xl border border-[#23252a] bg-[#0a0b0e] space-y-2">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-[#5e6ad2]/20 text-[#828fff] text-xs font-bold flex items-center justify-center font-mono">1</span>
              <span class="font-bold text-xs text-[#828fff]">Backend & Database</span>
            </div>
            <h4 class="font-bold text-sm text-white">Galang Dwi Bagus Kurniawan</h4>
            <p class="text-[11px] text-[#8a8f98] font-mono">NIM: 3125521055</p>
            <p class="text-[11px] text-[#8a8f98] leading-relaxed">• Merancang skema relasional 12 tabel SQLite.<br>• REST API autentikasi, jadwal, tugas & nilai.<br>• Panel admin & sistem kalkulasi IPS.</p>
          </div>

          <div class="p-4 rounded-xl border border-[#23252a] bg-[#0a0b0e] space-y-2">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center justify-center font-mono">2</span>
              <span class="font-bold text-xs text-emerald-400">Frontend & UI/UX</span>
            </div>
            <h4 class="font-bold text-sm text-white">Revano Ananda Wijaya</h4>
            <p class="text-[11px] text-[#8a8f98] font-mono">NIM: 3125521038</p>
            <p class="text-[11px] text-[#8a8f98] leading-relaxed">• Desain antarmuka responsif laptop & HP.<br>• Dashboard progres & visualisasi Chart.js.<br>• Modul interaktif Pomodoro Focus Timer.</p>
          </div>

          <div class="p-4 rounded-xl border border-[#23252a] bg-[#0a0b0e] space-y-2">
            <div class="flex items-center gap-2">
              <span class="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 text-xs font-bold flex items-center justify-center font-mono">3</span>
              <span class="font-bold text-xs text-purple-400">AI, Pendukung & Dok</span>
            </div>
            <h4 class="font-bold text-sm text-white">Moh. Zainul Bagus Salam</h4>
            <p class="text-[11px] text-[#8a8f98] font-mono">NIM: 3125521048</p>
            <p class="text-[11px] text-[#8a8f98] leading-relaxed">• Integrasi AI analisis kekuatan & saran belajar.<br>• Formula perhitungan 4 dimensi Aura Score.<br>• Perancangan diagram Use Case, Flowchart, ERD.</p>
          </div>
        </div>
      </div>

      <!-- High-Res Diagram Visualizers (Use Case, Flowchart, ERD) -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="font-bold text-white text-base">Diagram Arsitektur Sistem (Klik Gambar untuk Memperbesar)</h3>
          <span class="text-xs text-[#828fff] font-medium font-mono">Resolusi Tinggi • Dokumen Proposal</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <!-- Diagram 1: Use Case -->
          <div onclick="App.openLightbox('/assets/diagrams/use-case.png', 'Gambar 1. Use Case Diagram Aura Improvement')" class="linear-panel rounded-2xl p-5 hover:border-[#2e323b] transition-all cursor-pointer group flex flex-col justify-between">
            <div>
              <div class="diagram-card-frame aspect-[4/5] bg-white rounded-xl overflow-hidden mb-3 border border-[#23252a] flex items-center justify-center relative shadow-sm">
                <img src="/assets/diagrams/use-case.png" class="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300" alt="Use Case Diagram">
                <div class="diagram-overlay absolute inset-0 bg-[#08090c]/0 group-hover:bg-[#08090c]/40 transition-all flex items-center justify-center">
                  <span class="opacity-0 group-hover:opacity-100 linear-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-opacity flex items-center gap-1.5">
                    <i data-lucide="zoom-in" class="w-4 h-4"></i> Perbesar
                  </span>
                </div>
              </div>
              <h4 class="font-bold text-sm text-white">Gambar 1. Use Case Diagram</h4>
              <p class="text-xs text-[#8a8f98] mt-1 leading-relaxed">
                Pemetaan peran interaksi aktor <strong>Mahasiswa</strong> (kelola jadwal, tugas, nilai, focus timer, Aura score, AI evaluasi) dan <strong>Admin</strong> (kelola pengguna, tips belajar, statistik).
              </p>
            </div>
            <span class="mt-4 text-[11px] font-semibold text-[#828fff] group-hover:underline block">Buka pratinjau penuh →</span>
          </div>

          <!-- Diagram 2: Flowchart -->
          <div onclick="App.openLightbox('/assets/diagrams/flowchart.png', 'Gambar 2. Flowchart Alur Sistem Aura Improvement')" class="linear-panel rounded-2xl p-5 hover:border-[#2e323b] transition-all cursor-pointer group flex flex-col justify-between">
            <div>
              <div class="diagram-card-frame aspect-[4/5] bg-white rounded-xl overflow-hidden mb-3 border border-[#23252a] flex items-center justify-center relative shadow-sm">
                <img src="/assets/diagrams/flowchart.png" class="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300" alt="Flowchart Diagram">
                <div class="diagram-overlay absolute inset-0 bg-[#08090c]/0 group-hover:bg-[#08090c]/40 transition-all flex items-center justify-center">
                  <span class="opacity-0 group-hover:opacity-100 linear-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-opacity flex items-center gap-1.5">
                    <i data-lucide="zoom-in" class="w-4 h-4"></i> Perbesar
                  </span>
                </div>
              </div>
              <h4 class="font-bold text-sm text-white">Gambar 2. Flowchart Alur Sistem</h4>
              <p class="text-xs text-[#8a8f98] mt-1 leading-relaxed">
                Alur komprehensif mulai dari registrasi/login, percabangan peran, eksekusi fitur akademik mahasiswa, pembaruan otomatis Aura Score, hingga penyusunan evaluasi cerdas AI.
              </p>
            </div>
            <span class="mt-4 text-[11px] font-semibold text-[#828fff] group-hover:underline block">Buka pratinjau penuh →</span>
          </div>

          <!-- Diagram 3: ERD -->
          <div onclick="App.openLightbox('/assets/diagrams/erd.png', 'Gambar 3. Rancangan Database (ERD) Aura Improvement')" class="linear-panel rounded-2xl p-5 hover:border-[#2e323b] transition-all cursor-pointer group flex flex-col justify-between">
            <div>
              <div class="diagram-card-frame aspect-[4/5] bg-white rounded-xl overflow-hidden mb-3 border border-[#23252a] flex items-center justify-center relative shadow-sm">
                <img src="/assets/diagrams/erd.png" class="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300" alt="ERD Diagram">
                <div class="diagram-overlay absolute inset-0 bg-[#08090c]/0 group-hover:bg-[#08090c]/40 transition-all flex items-center justify-center">
                  <span class="opacity-0 group-hover:opacity-100 linear-btn-primary px-3 py-1.5 rounded-lg text-xs font-semibold shadow-md transition-opacity flex items-center gap-1.5">
                    <i data-lucide="zoom-in" class="w-4 h-4"></i> Perbesar
                  </span>
                </div>
              </div>
              <h4 class="font-bold text-sm text-white">Gambar 3. ERD 12 Tabel Relasional</h4>
              <p class="text-xs text-[#8a8f98] mt-1 leading-relaxed">
                Struktur model relasional dengan 12 tabel: tabel <code class="text-[#828fff]">users</code> dan <code class="text-[#828fff]">courses</code> sebagai pusat relasi crow's foot (one-to-many) ke seluruh modul akademik.
              </p>
            </div>
            <span class="mt-4 text-[11px] font-semibold text-[#828fff] group-hover:underline block">Buka pratinjau penuh →</span>
          </div>

        </div>
      </div>

      <!-- 12 Database Tables Schema Reference -->
      <div class="linear-panel rounded-3xl p-6 space-y-4">
        <h3 class="font-bold text-white text-sm">Spesifikasi 12 Tabel Database Relasional</h3>

        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="bg-[#0a0b0e] border-b border-[#23252a] text-[#8a8f98] uppercase font-semibold text-[11px] tracking-wider">
                <th class="p-3">Nama Tabel</th>
                <th class="p-3">Daftar Atribut (Kolom)</th>
                <th class="p-3">Fungsi & Relasi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#23252a]">
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">users</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_user (PK), nama, nim, email, password, prodi, semester, role, avatar</td>
                <td class="p-3 text-[#8a8f98]">Pusat data akun mahasiswa dan admin sistem.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">courses</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_course (PK), id_user (FK), kode_mk, nama_mk, sks, dosen, warna</td>
                <td class="p-3 text-[#8a8f98]">Data mata kuliah per pengguna.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">schedules</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_schedule (PK), id_course (FK), hari, jam_mulai, jam_selesai, ruangan</td>
                <td class="p-3 text-[#8a8f98]">Jadwal kuliah mingguan per mata kuliah.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">tasks</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_task (PK), id_course (FK), judul, deskripsi, deadline, prioritas, status, completed_at</td>
                <td class="p-3 text-[#8a8f98]">Manajemen tugas dan batas waktu pengumpulan.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">grades</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_grade (PK), id_course (FK), jenis_nilai, nilai, bobot</td>
                <td class="p-3 text-[#8a8f98]">Komponen penilaian untuk kalkulasi nilai akhir & IPS.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">academic_goals</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_goal (PK), id_user (FK), jenis_target, nilai_target, deadline, status</td>
                <td class="p-3 text-[#8a8f98]">Target capaian akademik (IPS, IPK, nilai MK).</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">study_notes</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_note (PK), id_course (FK), judul, isi, tanggal</td>
                <td class="p-3 text-[#8a8f98]">Rangkuman catatan belajar per mata kuliah.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">study_sessions</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_session (PK), id_user (FK), id_course (FK), durasi_menit, tanggal, catatan</td>
                <td class="p-3 text-[#8a8f98]">Riwayat sesi fokus belajar teknik Pomodoro.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">aura_scores</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_score (PK), id_user (FK), periode, skor, rincian</td>
                <td class="p-3 text-[#8a8f98]">Riwayat metrik Aura Score (0-100) per periode.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">notifications</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_notif (PK), id_user (FK), pesan, waktu, dibaca, tipe</td>
                <td class="p-3 text-[#8a8f98]">Pengingat otomatis jadwal kuliah & batas waktu tugas.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">ai_evaluations</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_eval (PK), id_user (FK), periode, kesimpulan, saran, kekuatan, kelemahan</td>
                <td class="p-3 text-[#8a8f98]">Hasil diagnosis AI personalisasi belajar mahasiswa.</td>
              </tr>
              <tr class="hover:bg-white/5 transition-colors">
                <td class="p-3 font-mono font-bold text-[#828fff]">study_tips</td>
                <td class="p-3 font-mono text-[#d0d6e0]">id_tip (PK), id_user (FK), judul, isi, kategori</td>
                <td class="p-3 text-[#8a8f98]">Konten kiat belajar yang dikelola administrator.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Java PBO Core Engine Specification & Live Runner (Mata Kuliah PBO) -->
      <div class="linear-panel rounded-3xl p-6 space-y-5 border border-[#5e6ad2]/20 relative overflow-hidden">
        <div class="absolute -right-10 -bottom-10 w-48 h-48 bg-[#5e6ad2]/10 rounded-full blur-2xl pointer-events-none"></div>

        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-[#23252a]">
          <div>
            <div class="flex items-center gap-2 mb-1">
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#5e6ad2]/20 text-[#828fff] border border-[#5e6ad2]/30 uppercase tracking-wider">
                Java PBO Companion Engine
              </span>
              <span class="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
                <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Active (OpenJDK 19)
              </span>
            </div>
            <h3 class="font-bold text-white text-base">Implementasi Konsep Pemrograman Berorientasi Objek (PBO)</h3>
            <p class="text-xs text-[#8a8f98] mt-0.5">Modul Java murni untuk penilaian mata kuliah PBO: Class, Inheritance, Polymorphism, Encapsulation, & Abstraction.</p>
          </div>

          <button onclick="DiagramsView.runJavaDiagnostic()" id="btn-run-java" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white text-xs font-semibold rounded-xl shadow-lg shadow-[#5e6ad2]/20 transition-all flex items-center gap-2 shrink-0">
            <i data-lucide="play" class="w-3.5 h-3.5"></i>
            <span>Uji Live Java Engine</span>
          </button>
        </div>

        <!-- 4 Pillars of OOP Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div class="p-3.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] space-y-1.5">
            <div class="font-bold text-[#828fff] flex items-center gap-1.5">
              <i data-lucide="shield" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
              <span>1. Encapsulation</span>
            </div>
            <p class="text-[#8a8f98] text-[11px] leading-relaxed">
              Atribut <code class="text-purple-300">private</code> pada model, mutasi via <code class="text-purple-300">getter/setter</code> ber-validasi.
            </p>
          </div>

          <div class="p-3.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] space-y-1.5">
            <div class="font-bold text-[#828fff] flex items-center gap-1.5">
              <i data-lucide="git-branch" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
              <span>2. Inheritance</span>
            </div>
            <p class="text-[#8a8f98] text-[11px] leading-relaxed">
              <code class="text-purple-300">Mahasiswa</code> & <code class="text-purple-300">Admin</code> mewarisi kelas abstrak <code class="text-purple-300">User</code>.
            </p>
          </div>

          <div class="p-3.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] space-y-1.5">
            <div class="font-bold text-[#828fff] flex items-center gap-1.5">
              <i data-lucide="layers" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
              <span>3. Abstraction</span>
            </div>
            <p class="text-[#8a8f98] text-[11px] leading-relaxed">
              Interface <code class="text-purple-300">AuraScoreCalculable</code>, <code class="text-purple-300">ScheduleConflictChecker</code>, & <code class="text-purple-300">Evaluatable</code>.
            </p>
          </div>

          <div class="p-3.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] space-y-1.5">
            <div class="font-bold text-[#828fff] flex items-center gap-1.5">
              <i data-lucide="sparkles" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
              <span>4. Polymorphism</span>
            </div>
            <p class="text-[#8a8f98] text-[11px] leading-relaxed">
              Kalkulasi skor & tampilan profil dieksekusi secara polimorfik per objek instance.
            </p>
          </div>
        </div>

        <!-- CLI Command & Diagnostic Output Container -->
        <div class="p-4 rounded-2xl bg-[#0a0b0e] border border-[#23252a] space-y-2">
          <div class="flex items-center justify-between text-[11px] text-[#8a8f98]">
            <span class="font-mono text-[#d0d6e0]">📁 Direktori: /Aura/java/</span>
            <span class="font-mono text-zinc-500">Terminal: <span class="text-amber-400">./run.sh</span></span>
          </div>
          <div id="java-diagnostic-output" class="p-3 rounded-xl bg-[#08090c] border border-[#1e2029] font-mono text-xs text-zinc-300 overflow-x-auto min-h-[50px] flex items-center">
            <span class="text-zinc-500">Klik tombol "Uji Live Java Engine" di atas untuk menjalankan pengujian langsung ke JVM Java.</span>
          </div>
        </div>
      </div>
    `;

    App.refreshIcons();
  },

  async runJavaDiagnostic() {
    const out = document.getElementById('java-diagnostic-output');
    const btn = document.getElementById('btn-run-java');
    if (!out) return;

    if (btn) btn.disabled = true;
    out.innerHTML = `<span class="text-[#828fff] animate-pulse">⏳ Menjalankan Java PBO Engine via OpenJDK JVM...</span>`;

    try {
      const res = await App.api('/java/evaluasi');
      const statusRes = await App.api('/java/status');
      
      const evalData = res?.data || {};
      const statusData = statusRes?.data || {};

      out.innerHTML = `
        <div class="w-full space-y-2">
          <div class="flex items-center gap-2 text-emerald-400 font-bold">
            <i data-lucide="check-circle" class="w-4 h-4"></i>
            <span>Java PBO Engine Berhasil Dieksekusi (JVM OpenJDK ${statusData.jdk || '19.0.2'})</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px] border-t border-zinc-800">
            <div><span class="text-zinc-500">Objek:</span> <span class="text-white font-semibold">${evalData.nama || 'Mahasiswa'}</span></div>
            <div><span class="text-zinc-500">NIM:</span> <span class="text-white font-mono">${evalData.nim || '3125521055'}</span></div>
            <div><span class="text-zinc-500">Aura Score:</span> <span class="text-purple-400 font-bold">${evalData.aura_score || '0.0'}</span></div>
            <div><span class="text-zinc-500">Tier:</span> <span class="text-amber-400 font-semibold">${evalData.kategori || '-'}</span></div>
          </div>
          <div class="text-[10px] text-zinc-500 pt-1">
            Engine: ${statusData.engine || 'Aura Java PBO Core'} | Features: ${(statusData.features || []).join(', ')}
          </div>
        </div>
      `;
      App.refreshIcons();
    } catch (e) {
      out.innerHTML = `<span class="text-rose-400">Error eksekusi: ${e.message}</span>`;
    } finally {
      if (btn) btn.disabled = false;
    }
  }
};

window.DiagramsView = DiagramsView;
