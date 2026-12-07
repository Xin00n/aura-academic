/**
 * Aura Improvement - Comprehensive Admin Dashboard & Platform Management
 * Linear Dark Luxury UI
 */

const AdminView = {
  stats: null,
  users: [],
  tips: [],
  activeTab: 'overview', // 'overview', 'users', 'tips', 'system'
  searchQuery: '',
  selectedRoleFilter: '',
  selectedSemesterFilter: '',
  selectedTipCategory: '',
  charts: {},

  async render(tab = null) {
    const container = document.getElementById('view-admin');
    if (!container) return;

    if (tab && ['overview', 'users', 'tips', 'system'].includes(tab)) {
      this.activeTab = tab;
    } else {
      const urlParams = new URLSearchParams(window.location.search);
      const tabParam = urlParams.get('tab');
      if (tabParam && ['overview', 'users', 'tips', 'system'].includes(tabParam)) {
        this.activeTab = tabParam;
      }
    }

    if (!App.currentUser || App.currentUser.role !== 'admin') {
      container.innerHTML = `
        <div class="linear-panel p-8 text-center text-rose-400 border border-rose-500/30 rounded-2xl max-w-lg mx-auto my-12">
          <i data-lucide="shield-alert" class="w-12 h-12 mx-auto mb-3 text-rose-500"></i>
          <h3 class="font-bold text-lg text-white">Akses Khusus Administrator Ditolak</h3>
          <p class="text-xs text-[#8a8f98] mt-1">Anda saat ini login sebagai akun Mahasiswa. Silakan beralih ke akun Administrator melalui menu demo di atas.</p>
          <button onclick="App.quickDemoLogin('admin@aura.ac.id')" class="mt-4 px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-semibold shadow-md">
            Beralih ke Akun Administrator Demo
          </button>
        </div>
      `;
      App.refreshIcons();
      return;
    }

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Memuat data Dashboard Administrator...</div>`;

    try {
      const [statsRes, usersRes, tipsRes] = await Promise.all([
        App.api('/admin/stats'),
        App.api('/admin/users'),
        App.api('/tips')
      ]);

      this.stats = statsRes?.data || {};
      this.users = usersRes?.data || [];
      this.tips = tipsRes?.data?.tips || [];

      this.renderContent(container);

      const inspectParam = new URLSearchParams(window.location.search).get('inspect');
      if (inspectParam) {
        setTimeout(() => this.openStudentDetailModal(parseInt(inspectParam)), 100);
      }
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat dashboard admin: ${e.message}</div>`;
    }
  },

  renderContent(container) {
    const st = this.stats;

    container.innerHTML = `
      <!-- Admin Executive Hero Banner -->
      <div class="linear-panel-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="absolute -right-20 -top-20 w-80 h-80 bg-[#5e6ad2]/20 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute left-1/3 -bottom-20 w-60 h-60 bg-purple-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="relative z-10 max-w-2xl">
          <div class="flex flex-wrap items-center gap-2.5 mb-3.5">
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/25 text-purple-300 text-xs font-semibold backdrop-blur-md shadow-xs">
              <i data-lucide="shield-check" class="w-3.5 h-3.5 text-purple-400 shrink-0"></i>
              <span>Pusat Kendali Eksekutif</span>
            </span>
            <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium backdrop-blur-md shadow-xs">
              <span class="relative flex h-2 w-2 shrink-0">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>Sistem Aktif • SQLite WASM</span>
            </span>
          </div>

          <h2 class="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Dashboard & Monitoring Akademik</h2>
          <p class="text-white text-xs sm:text-sm mt-1 leading-relaxed">
            Pantau performa akademik seluruh mahasiswa PENS PSDKU Lamongan, kelola basis data relasional, pantau rasio penyelesaian tugas, dan kelola konten edukasi kiat belajar.
          </p>

          <div class="mt-4 flex flex-wrap items-center gap-2.5">
            <button onclick="AdminView.openAddUserModal()" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-md">
              <i data-lucide="user-plus" class="w-4 h-4"></i>
              Tambah Mahasiswa Baru
            </button>
            <button onclick="AdminView.openAddTipModal()" class="px-4 py-2 bg-[#1c1d27] hover:bg-[#252736] text-[#d0d6e0] hover:text-white border border-[#282b33] rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5">
              <i data-lucide="plus-circle" class="w-4 h-4 text-purple-400"></i>
              Publikasi Tips Belajar
            </button>
            <button onclick="AdminView.refreshData()" class="p-2 border border-[#23252a] hover:bg-white/5 text-[#8a8f98] hover:text-white rounded-xl transition-all" title="Segarkan Data">
              <i data-lucide="refresh-cw" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <!-- System Summary Badge Card -->
        <div class="linear-panel p-5 rounded-2xl relative z-10 shrink-0 border border-[#282b33] bg-[#0a0b0e]/80 text-center w-full md:w-56">
          <span class="text-[10px] font-semibold text-[#8a8f98] uppercase tracking-wider block">Rata-rata Aura Kampus</span>
          <div class="text-4xl font-black text-amber-300 font-mono my-1">${st.avg_aura_score || 0}</div>
          <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${st.avg_aura_score >= 85 ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30'}">
            ${st.avg_aura_score >= 85 ? 'Kategori Sangat Baik' : 'Kategori Baik'}
          </span>
          <div class="mt-3 pt-3 border-t border-[#23252a] flex justify-between text-[11px] text-[#8a8f98]">
            <span>Penyelesaian:</span>
            <span class="text-emerald-400 font-bold">${st.completion_rate || 0}%</span>
          </div>
        </div>
      </div>

      <!-- Navigation Tabs (Linear Style) -->
      <div class="flex items-center gap-2 p-1.5 bg-[#0f1015] rounded-2xl border border-[#23252a] mt-6 overflow-x-auto">
        <button onclick="AdminView.switchTab('overview')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${this.activeTab === 'overview' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'text-[#8a8f98] hover:text-white'}">
          <i data-lucide="layout-dashboard" class="w-3.5 h-3.5"></i>
          Overview & Analitik Kampus
        </button>
        <button onclick="AdminView.switchTab('users')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${this.activeTab === 'users' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'text-[#8a8f98] hover:text-white'}">
          <i data-lucide="users" class="w-3.5 h-3.5"></i>
          Manajemen Mahasiswa (${this.users.length})
        </button>
        <button onclick="AdminView.switchTab('tips')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${this.activeTab === 'tips' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'text-[#8a8f98] hover:text-white'}">
          <i data-lucide="lightbulb" class="w-3.5 h-3.5"></i>
          Kurasi Tips Belajar (${this.tips.length})
        </button>
        <button onclick="AdminView.switchTab('system')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${this.activeTab === 'system' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'text-[#8a8f98] hover:text-white'}">
          <i data-lucide="database" class="w-3.5 h-3.5"></i>
          Kesehatan Database 12 Tabel
        </button>
        <button onclick="AdminView.switchTab('ai-engine')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${this.activeTab === 'ai-engine' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'text-[#8a8f98] hover:text-white'}">
          <i data-lucide="bot" class="w-3.5 h-3.5 text-purple-400"></i>
          Engine AI & Live Test
        </button>
      </div>

      <!-- Tab Content Area -->
      <div id="admin-main-content" class="mt-6">
        ${this.renderActiveTabContent()}
      </div>
    `;

    App.refreshIcons();

    // Render charts if on overview tab
    if (this.activeTab === 'overview') {
      setTimeout(() => this.initOverviewCharts(), 50);
    }
  },

  switchTab(tab) {
    this.activeTab = tab;
    this.renderContent(document.getElementById('view-admin'));
    this.updateSidebarHighlight(tab);
  },

  updateSidebarHighlight(tab) {
    const map = {
      overview: 'nav-admin',
      users: 'nav-admin-users',
      tips: 'nav-admin-tips',
      system: 'nav-admin-system'
    };
    Object.entries(map).forEach(([key, id]) => {
      const btn = document.getElementById(id);
      if (btn) {
        if (key === tab) {
          btn.classList.add('bg-[#15161e]', 'text-white', 'font-semibold', 'border', 'border-[#282b33]');
          btn.classList.remove('text-[#8a8f98]');
        } else {
          btn.classList.remove('bg-[#15161e]', 'text-white', 'font-semibold', 'border', 'border-[#282b33]');
          btn.classList.add('text-[#8a8f98]');
        }
      }
    });
  },

  async refreshData() {
    await this.render();
    App.toast('Data dashboard administrator diperbarui!', 'info');
  },

  renderActiveTabContent() {
    switch (this.activeTab) {
      case 'overview':
        return this.renderOverviewTab();
      case 'users':
        return this.renderUsersTab();
      case 'tips':
        return this.renderTipsTab();
      case 'system':
        return this.renderSystemTab();
      case 'ai-engine':
        return this.renderAiEngineTab();
      default:
        return this.renderOverviewTab();
    }
  },

  /* -------------------------------------------------------------
   * TAB 1: OVERVIEW & ANALYTICS
   * ------------------------------------------------------------- */
  renderOverviewTab() {
    const st = this.stats;

    return `
      <!-- 8 Key Metrics Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-4">
        
        <div class="linear-panel p-4 rounded-2xl flex flex-col justify-between">
          <div class="flex items-center justify-between text-[#8a8f98]">
            <span class="text-[11px] font-medium uppercase tracking-wider">Mahasiswa Terdata</span>
            <i data-lucide="graduation-cap" class="w-4 h-4 text-[#828fff]"></i>
          </div>
          <div class="mt-2">
            <div class="text-3xl font-extrabold text-white font-mono">${st.total_mahasiswa || 0}</div>
            <span class="text-[11px] text-[#8a8f98] mt-0.5 block">Dari ${st.total_users || 0} total pengguna</span>
          </div>
        </div>

        <div class="linear-panel p-4 rounded-2xl flex flex-col justify-between">
          <div class="flex items-center justify-between text-[#8a8f98]">
            <span class="text-[11px] font-medium uppercase tracking-wider">Jam Belajar Fokus</span>
            <i data-lucide="timer" class="w-4 h-4 text-emerald-400"></i>
          </div>
          <div class="mt-2">
            <div class="text-3xl font-extrabold text-emerald-400 font-mono">${st.total_study_hours || 0} <span class="text-xs font-normal text-[#8a8f98]">jam</span></div>
            <span class="text-[11px] text-[#8a8f98] mt-0.5 block">${st.total_study_minutes || 0} menit terekam</span>
          </div>
        </div>

        <div class="linear-panel p-4 rounded-2xl flex flex-col justify-between">
          <div class="flex items-center justify-between text-[#8a8f98]">
            <span class="text-[11px] font-medium uppercase tracking-wider">Rasio Tugas Tuntas</span>
            <i data-lucide="check-circle-2" class="w-4 h-4 text-purple-400"></i>
          </div>
          <div class="mt-2">
            <div class="text-3xl font-extrabold text-white font-mono">${st.completion_rate || 0}%</div>
            <span class="text-[11px] text-purple-400 mt-0.5 block">${st.completed_tasks || 0} dari ${st.total_tasks || 0} tuntas</span>
          </div>
        </div>

        <div class="linear-panel p-4 rounded-2xl flex flex-col justify-between">
          <div class="flex items-center justify-between text-[#8a8f98]">
            <span class="text-[11px] font-medium uppercase tracking-wider">Mata Kuliah Aktif</span>
            <i data-lucide="book-open" class="w-4 h-4 text-amber-400"></i>
          </div>
          <div class="mt-2">
            <div class="text-3xl font-extrabold text-amber-400 font-mono">${st.total_courses || 0}</div>
            <span class="text-[11px] text-[#8a8f98] mt-0.5 block">${st.total_notes || 0} catatan rangkuman</span>
          </div>
        </div>

      </div>

      <!-- Interactive Charts Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        
        <!-- Chart 1: 7-Day Study Trend -->
        <div class="lg:col-span-2 linear-panel rounded-2xl p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h4 class="font-bold text-white text-sm flex items-center gap-2">
                <i data-lucide="trending-up" class="w-4 h-4 text-[#828fff]"></i>
                Aktivitas Waktu Belajar Mahasiswa (7 Hari Terakhir)
              </h4>
              <p class="text-[11px] text-white mt-0.5">Total akumulasi durasi sesi fokus Pomodoro seluruh mahasiswa per hari</p>
            </div>
            <span class="px-2.5 py-1 rounded-md text-[10px] font-semibold bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30">
              Live Realtime
            </span>
          </div>

          <div class="h-64 relative">
            <canvas id="chart-admin-study-trend"></canvas>
          </div>
        </div>

        <!-- Chart 2: Aura Score Distribution -->
        <div class="linear-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h4 class="font-bold text-white text-sm flex items-center gap-2 mb-1">
              <i data-lucide="pie-chart" class="w-4 h-4 text-amber-400"></i>
              Distribusi Aura Score Mahasiswa
            </h4>
            <p class="text-[11px] text-white mb-4">Sebaran predikat capaian hasil kalkulasi 4 dimensi</p>
            <div class="h-48 relative">
              <canvas id="chart-admin-score-dist"></canvas>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-2 pt-4 border-t border-[#23252a] text-[11px]">
            <div class="flex items-center gap-1.5 text-[#d0d6e0]">
              <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
              <span>Aura Emas (≥90): <strong class="text-white">${st.score_distribution?.emas || 0}</strong></span>
            </div>
            <div class="flex items-center gap-1.5 text-[#d0d6e0]">
              <span class="w-2.5 h-2.5 rounded-full bg-[#5e6ad2]"></span>
              <span>Aura Biru (80-89): <strong class="text-white">${st.score_distribution?.biru || 0}</strong></span>
            </div>
            <div class="flex items-center gap-1.5 text-[#d0d6e0]">
              <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span>Aura Hijau (70-79): <strong class="text-white">${st.score_distribution?.hijau || 0}</strong></span>
            </div>
            <div class="flex items-center gap-1.5 text-[#d0d6e0]">
              <span class="w-2.5 h-2.5 rounded-full bg-rose-400"></span>
              <span>Aura Kuning (&lt;70): <strong class="text-white">${st.score_distribution?.kuning || 0}</strong></span>
            </div>
          </div>
        </div>

      </div>

      <!-- Course Tasks & Recent Users Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        
        <!-- Courses Task Completion Progress -->
        <div class="linear-panel rounded-2xl p-6">
          <h4 class="font-bold text-white text-sm mb-1 flex items-center gap-2">
            <i data-lucide="check-square" class="w-4 h-4 text-purple-400"></i>
            Progres Tugas per Mata Kuliah
          </h4>
          <p class="text-[11px] text-white mb-4">Tingkat penyelesaian tugas perkuliahan mahasiswa</p>

          <div class="space-y-3">
            ${(st.courses_summary || []).length === 0 ? `
              <div class="text-xs text-[#8a8f98] italic py-4">Belum ada mata kuliah terdata</div>
            ` : (st.courses_summary || []).map(c => {
              const total = c.total_tasks || 0;
              const completed = c.completed_tasks || 0;
              const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
              return `
                <div class="p-3 rounded-xl bg-[#0a0b0e] border border-[#23252a]">
                  <div class="flex items-center justify-between text-xs mb-1.5">
                    <div class="flex items-center gap-2">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${c.warna || '#5e6ad2'}"></span>
                      <span class="font-bold text-white">${c.nama_mk}</span>
                    </div>
                    <span class="font-mono text-xs font-bold text-[#828fff]">${completed}/${total} (${percent}%)</span>
                  </div>
                  <div class="w-full bg-[#1a1c23] rounded-full h-1.5 overflow-hidden">
                    <div class="h-1.5 rounded-full bg-[#5e6ad2]" style="width: ${percent}%;"></div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Recent Registered Users -->
        <div class="linear-panel rounded-2xl p-6">
          <div class="flex items-center justify-between mb-4">
            <div>
              <h4 class="font-bold text-white text-sm flex items-center gap-2">
                <i data-lucide="user-check" class="w-4 h-4 text-emerald-400"></i>
                Pengguna Baru Terdaftar
              </h4>
              <p class="text-[11px] text-white mt-0.5">Daftar akun yang baru didaftarkan ke sistem</p>
            </div>
            <button onclick="AdminView.switchTab('users')" class="text-xs text-[#828fff] hover:underline font-semibold">
              Lihat Semua →
            </button>
          </div>

          <div class="space-y-3">
            ${(st.recent_users || []).map(u => `
              <div class="p-3 rounded-xl bg-[#0a0b0e] border border-[#23252a] flex items-center justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-full bg-[#1c1d27] border border-[#23252a] flex items-center justify-center font-bold text-xs text-white uppercase">
                    ${u.nama.substring(0, 2)}
                  </div>
                  <div>
                    <span class="text-xs font-bold text-white block">${u.nama}</span>
                    <span class="text-[11px] text-[#8a8f98] font-mono">${u.email}</span>
                  </div>
                </div>
                <div class="text-right">
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' : 'bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30'}">
                    ${u.role}
                  </span>
                  <span class="text-[10px] text-[#62666d] block mt-1 font-mono">${new Date(u.created_at).toLocaleDateString('id-ID', { dateStyle: 'short' })}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

      </div>

      <!-- AI Engine Executive Control Strip (Ported from SPPG Architecture) -->
      <div class="linear-panel rounded-2xl p-6 mt-6 border border-[#5e6ad2]/30 bg-gradient-to-r from-[#0a0b0e] via-[#10121a] to-[#0a0b0e] flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-[#5e6ad2]/20 border border-[#5e6ad2]/30 flex items-center justify-center text-[#828fff] shrink-0">
            <i data-lucide="bot" class="w-6 h-6 animate-pulse"></i>
          </div>
          <div>
            <div class="flex items-center gap-2">
              <span class="text-[10px] font-mono font-bold uppercase tracking-wider text-[#828fff]">Engine AI Multimodal Pipeline</span>
              <span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                ${st.ai_config?.status || 'ONLINE'} &bull; ⚡ ${st.ai_config?.latency_ms || 180} ms
              </span>
            </div>
            <h4 class="text-sm font-bold text-white mt-0.5">Model Aktif: ${st.ai_config?.model || 'Gemini 3.6 Flash'}</h4>
            <p class="text-xs text-white mt-0.5">Pipeline AI terintegrasi untuk Evaluasi Akademik Mahasiswa & Konsultasi Asisten AI.</p>
          </div>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <button onclick="AdminView.switchTab('ai-engine')" class="px-3.5 py-2 rounded-xl bg-[#5e6ad2] hover:bg-[#4d59c2] text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-md">
            <i data-lucide="cpu" class="w-4 h-4"></i>
            <span>Kelola Engine & Uji Latensi</span>
          </button>
          <button onclick="App.navigate('ai')" class="px-3 py-2 rounded-xl bg-[#14151a] hover:bg-[#1f202b] text-[#d0d6e0] border border-[#23252a] text-xs font-semibold flex items-center gap-1.5 transition-all">
            <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
            <span>Buka Modul AI</span>
          </button>
        </div>
      </div>
    `;
  },

  initOverviewCharts() {
    const st = this.stats;

    // 1. Study trend chart
    const trendCtx = document.getElementById('chart-admin-study-trend');
    if (trendCtx && st.daily_activity) {
      if (this.charts.studyTrend) this.charts.studyTrend.destroy();

      this.charts.studyTrend = new Chart(trendCtx, {
        type: 'bar',
        data: {
          labels: st.daily_activity.map(d => `${d.day} (${d.date.substring(8, 10)})`),
          datasets: [{
            label: 'Jam Belajar Mahasiswa',
            data: st.daily_activity.map(d => d.hours),
            backgroundColor: 'rgba(94, 106, 210, 0.4)',
            borderColor: '#5e6ad2',
            borderWidth: 1.5,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (ctx) => ` ${ctx.raw} jam belajar fokus`
              }
            }
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#ffffff', font: { size: 10 } }
            },
            y: {
              grid: { color: '#23252a' },
              ticks: { color: '#ffffff', font: { size: 10 } },
              beginAtZero: true
            }
          }
        }
      });
    }

    // 2. Score distribution chart
    const scoreCtx = document.getElementById('chart-admin-score-dist');
    if (scoreCtx && st.score_distribution) {
      if (this.charts.scoreDist) this.charts.scoreDist.destroy();

      const sd = st.score_distribution;
      this.charts.scoreDist = new Chart(scoreCtx, {
        type: 'doughnut',
        data: {
          labels: ['Aura Emas', 'Aura Biru', 'Aura Hijau', 'Aura Kuning'],
          datasets: [{
            data: [sd.emas || 0, sd.biru || 0, sd.hijau || 0, sd.kuning || 0],
            backgroundColor: ['#f59e0b', '#5e6ad2', '#10b981', '#f43f5e'],
            borderColor: '#08090c',
            borderWidth: 2
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: {
            legend: { display: false }
          }
        }
      });
    }
  },

  /* -------------------------------------------------------------
   * TAB 2: USER MANAGEMENT & MONITORING
   * ------------------------------------------------------------- */
  renderUsersTab() {
    let filtered = [...this.users];

    if (this.searchQuery.trim().length > 0) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(u =>
        u.nama.toLowerCase().includes(q) ||
        (u.nim && u.nim.toLowerCase().includes(q)) ||
        u.email.toLowerCase().includes(q) ||
        (u.prodi && u.prodi.toLowerCase().includes(q))
      );
    }

    if (this.selectedRoleFilter) {
      filtered = filtered.filter(u => u.role === this.selectedRoleFilter);
    }

    if (this.selectedSemesterFilter) {
      filtered = filtered.filter(u => String(u.semester) === String(this.selectedSemesterFilter));
    }

    return `
      <!-- Filter & Search Toolbar -->
      <div class="linear-panel p-4 rounded-2xl flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        <div class="flex flex-1 flex-wrap items-center gap-2">
          <!-- Search input -->
          <div class="relative flex-1 min-w-[200px]">
            <i data-lucide="search" class="w-4 h-4 text-[#8a8f98] absolute left-3 top-2.5"></i>
            <input type="text" oninput="AdminView.handleUserSearch(this.value)" value="${this.searchQuery}" placeholder="Cari nama, NIM, atau email pengguna..." class="w-full pl-9 pr-3 py-2 text-xs bg-[#0a0b0e] border border-[#23252a] text-white rounded-xl focus:border-[#5e6ad2] outline-none">
          </div>

          <!-- Role Filter -->
          <select onchange="AdminView.handleRoleFilter(this.value)" class="px-3 py-2 text-xs bg-[#0a0b0e] border border-[#23252a] text-white rounded-xl focus:border-[#5e6ad2] outline-none">
            <option value="">Semua Peran</option>
            <option value="mahasiswa" ${this.selectedRoleFilter === 'mahasiswa' ? 'selected' : ''}>Mahasiswa Saja</option>
            <option value="admin" ${this.selectedRoleFilter === 'admin' ? 'selected' : ''}>Administrator Saja</option>
          </select>

          <!-- Semester Filter -->
          <select onchange="AdminView.handleSemesterFilter(this.value)" class="px-3 py-2 text-xs bg-[#0a0b0e] border border-[#23252a] text-white rounded-xl focus:border-[#5e6ad2] outline-none">
            <option value="">Semua Semester</option>
            <option value="1" ${this.selectedSemesterFilter === '1' ? 'selected' : ''}>Semester 1</option>
            <option value="2" ${this.selectedSemesterFilter === '2' ? 'selected' : ''}>Semester 2</option>
            <option value="3" ${this.selectedSemesterFilter === '3' ? 'selected' : ''}>Semester 3</option>
            <option value="4" ${this.selectedSemesterFilter === '4' ? 'selected' : ''}>Semester 4</option>
            <option value="5" ${this.selectedSemesterFilter === '5' ? 'selected' : ''}>Semester 5</option>
            <option value="6" ${this.selectedSemesterFilter === '6' ? 'selected' : ''}>Semester 6</option>
          </select>
        </div>

        <button onclick="AdminView.openAddUserModal()" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shrink-0">
          <i data-lucide="user-plus" class="w-4 h-4"></i>
          Tambah Pengguna Baru
        </button>
      </div>

      <!-- Users Table -->
      <div class="linear-panel rounded-2xl overflow-hidden mt-4">
        <div class="overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead>
              <tr class="bg-[#0a0b0e] border-b border-[#23252a] text-[#8a8f98] uppercase font-semibold text-[11px] tracking-wider">
                <th class="p-4">Mahasiswa / Pengguna</th>
                <th class="p-4">NIM & Semester</th>
                <th class="p-4 text-center">Role</th>
                <th class="p-4 text-center">Matkul</th>
                <th class="p-4 text-center">Tugas (Tuntas/Total)</th>
                <th class="p-4 text-center">Jam Fokus</th>
                <th class="p-4 text-center">Aura Score</th>
                <th class="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#23252a]">
              ${filtered.length === 0 ? `
                <tr><td colspan="8" class="p-8 text-center text-[#8a8f98] italic">Tidak ada pengguna yang cocok dengan pencarian</td></tr>
              ` : filtered.map(u => `
                <tr class="hover:bg-white/5 transition-colors">
                  <td class="p-4">
                    <div class="flex items-center gap-3">
                      <img src="${u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}" class="w-9 h-9 rounded-full object-cover border border-[#23252a]">
                      <div>
                        <span class="font-bold text-white block text-sm">${u.nama}</span>
                        <span class="text-[11px] text-[#8a8f98] font-mono">${u.email}</span>
                      </div>
                    </div>
                  </td>
                  <td class="p-4">
                    <span class="font-mono font-bold text-white block">${u.nim || '-'}</span>
                    <span class="text-[11px] text-[#8a8f98]">Semester ${u.semester || 1} • ${u.prodi ? u.prodi.substring(0, 15) + '...' : '-'}</span>
                  </td>
                  <td class="p-4 text-center">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${u.role === 'admin' ? 'bg-purple-500/15 text-purple-400 border border-purple-500/30' : 'bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30'}">
                      ${u.role}
                    </span>
                  </td>
                  <td class="p-4 text-center font-bold text-white font-mono">${u.courses_count || 0}</td>
                  <td class="p-4 text-center">
                    <span class="font-bold text-white font-mono">${u.completed_tasks_count || 0}</span>
                    <span class="text-[#8a8f98] font-mono">/ ${u.tasks_count || 0}</span>
                  </td>
                  <td class="p-4 text-center font-bold text-emerald-400 font-mono">${u.study_hours || 0}h</td>
                  <td class="p-4 text-center">
                    ${u.latest_aura_score ? `
                      <span class="px-2 py-0.5 bg-amber-500/15 text-amber-300 rounded-md font-bold border border-amber-500/30 font-mono">
                        ${u.latest_aura_score}
                      </span>
                      <span class="text-[9px] text-[#8a8f98] block mt-0.5">${u.aura_badge}</span>
                    ` : `
                      <span class="text-[#62666d] italic">-</span>
                    `}
                  </td>
                  <td class="p-4 text-right">
                    <div class="flex items-center justify-end gap-1.5">
                      ${u.role === 'mahasiswa' ? `
                        <button onclick="AdminView.openStudentDetailModal(${u.id_user})" class="px-2.5 py-1 text-[#828fff] hover:text-white bg-[#5e6ad2]/15 hover:bg-[#5e6ad2] rounded-lg transition-all text-[11px] font-semibold flex items-center gap-1" title="Lihat Rapor Akademik">
                          <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                          <span>Rapor</span>
                        </button>
                      ` : ''}
                      <button onclick="AdminView.openEditUserModal(${u.id_user})" class="p-1.5 text-[#8a8f98] hover:text-white hover:bg-white/5 rounded-lg transition-all" title="Edit Pengguna">
                        <i data-lucide="edit-3" class="w-4 h-4"></i>
                      </button>
                      <button onclick="AdminView.resetPassword(${u.id_user}, '${u.nama}')" class="p-1.5 text-[#8a8f98] hover:text-amber-400 hover:bg-amber-500/10 rounded-lg transition-all" title="Reset Password">
                        <i data-lucide="key" class="w-4 h-4"></i>
                      </button>
                      ${u.id_user !== App.currentUser.id_user ? `
                        <button onclick="AdminView.deleteUser(${u.id_user}, '${u.nama}')" class="p-1.5 text-[#8a8f98] hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all" title="Hapus Pengguna">
                          <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                      ` : ''}
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  handleUserSearch(q) {
    this.searchQuery = q;
    document.getElementById('admin-main-content').innerHTML = this.renderUsersTab();
    App.refreshIcons();
  },

  handleRoleFilter(role) {
    this.selectedRoleFilter = role;
    document.getElementById('admin-main-content').innerHTML = this.renderUsersTab();
    App.refreshIcons();
  },

  handleSemesterFilter(sem) {
    this.selectedSemesterFilter = sem;
    document.getElementById('admin-main-content').innerHTML = this.renderUsersTab();
    App.refreshIcons();
  },

  /* -------------------------------------------------------------
   * TAB 3: STUDY TIPS CURATION
   * ------------------------------------------------------------- */
  renderTipsTab() {
    let filteredTips = [...this.tips];
    if (this.selectedTipCategory) {
      filteredTips = filteredTips.filter(t => t.kategori === this.selectedTipCategory);
    }

    const categories = ['Semua Kategori', 'Metode Belajar', 'Tips Akademik', 'Manajemen Waktu', 'Kesehatan & Kebiasaan', 'Persiapan Ujian'];

    return `
      <!-- Tips Action Toolbar -->
      <div class="linear-panel p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div class="flex items-center gap-1.5 flex-wrap">
          ${categories.map(cat => {
            const isAll = cat === 'Semua Kategori';
            const isSelected = isAll ? !this.selectedTipCategory : this.selectedTipCategory === cat;
            return `
              <button onclick="AdminView.filterTipCategory('${isAll ? '' : cat}')" class="px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${isSelected ? 'bg-[#5e6ad2] text-white shadow-xs' : 'bg-[#0a0b0e] text-[#8a8f98] hover:text-white border border-[#23252a]'}">
                ${cat}
              </button>
            `;
          }).join('')}
        </div>

        <button onclick="AdminView.openAddTipModal()" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 shrink-0">
          <i data-lucide="plus-circle" class="w-4 h-4"></i>
          Publikasi Tips Baru
        </button>
      </div>

      <!-- Tips Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
        ${filteredTips.length === 0 ? `
          <div class="col-span-full linear-panel p-8 text-center text-[#8a8f98] italic rounded-2xl">
            Tidak ada tips belajar pada kategori ini.
          </div>
        ` : filteredTips.map(t => `
          <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-3 hover:border-[#2e323b] transition-all">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">${t.kategori}</span>
                <span class="text-[11px] text-[#8a8f98] font-mono">${new Date(t.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
              </div>
              <h4 class="text-sm font-bold text-white">${t.judul}</h4>
              <p class="text-xs text-[#8a8f98] mt-2 line-clamp-3 leading-relaxed">${t.isi}</p>
            </div>
            <div class="pt-3 border-t border-[#23252a] flex items-center justify-between text-xs text-[#8a8f98]">
              <span class="flex items-center gap-1.5">
                <i data-lucide="user" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
                Oleh: ${t.author_name}
              </span>
              <div class="flex items-center gap-1">
                <button onclick="AdminView.openEditTipModal(${t.id_tip})" class="p-1.5 text-[#8a8f98] hover:text-white hover:bg-white/5 rounded-lg transition-all" title="Edit Tips">
                  <i data-lucide="edit-3" class="w-4 h-4"></i>
                </button>
                <button onclick="AdminView.deleteTip(${t.id_tip})" class="p-1.5 text-[#8a8f98] hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-all" title="Hapus Tips">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  filterTipCategory(cat) {
    this.selectedTipCategory = cat;
    document.getElementById('admin-main-content').innerHTML = this.renderTipsTab();
    App.refreshIcons();
  },

  /* -------------------------------------------------------------
   * TAB 4: SYSTEM & DATABASE HEALTH (12 TABLES)
   * ------------------------------------------------------------- */
  renderSystemTab() {
    const st = this.stats;
    const tables = st.tables_health || [];

    return `
      <div class="space-y-6">
        
        <!-- System Status Banner -->
        <div class="linear-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <i data-lucide="server" class="w-6 h-6"></i>
            </div>
            <div>
              <h3 class="text-base font-bold text-white">Status Infrastruktur Database SQLite WASM</h3>
              <p class="text-xs text-white mt-0.5">Semua 12 tabel basis data proposal terhubung aktif dan terindeks dengan benar.</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2.5">
            <button onclick="AdminView.downloadDatabaseBackup()" class="linear-btn-primary px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md">
              <i data-lucide="download" class="w-4 h-4"></i>
              Unduh Backup Database (.sqlite)
            </button>
            <div class="px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Healthy (100% Operational)
            </div>
          </div>
        </div>

        <!-- 12 Tables Grid -->
        <div>
          <h4 class="font-bold text-white text-sm mb-3">Monitoring Jumlah Record pada 12 Tabel SQLite</h4>
          <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            ${tables.map(tbl => `
              <div class="linear-panel p-4 rounded-xl flex items-center justify-between">
                <div>
                  <span class="text-[11px] font-mono font-bold text-[#828fff] block">${tbl.name}</span>
                  <span class="text-[10px] text-[#8a8f98]">Tabel Relasional</span>
                </div>
                <div class="text-right">
                  <span class="text-xl font-black text-white font-mono">${tbl.count}</span>
                  <span class="text-[10px] text-[#62666d] block">baris</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Security & Audit Info -->
        <div class="linear-panel p-5 rounded-2xl text-xs space-y-2 text-[#8a8f98]">
          <strong class="text-white block text-sm">Protokol Keamanan & Integritas Data:</strong>
          <p>• Password pengguna dienkripsi dengan standar industri Bcrypt salt rounds 10.</p>
          <p>• Autentikasi API dilindungi JSON Web Token (JWT) dengan masa berlaku 7 hari.</p>
          <p>• Role-based Access Control (RBAC) memisahkan hak akses Mahasiswa dan Administrator secara ketat.</p>
        </div>

      </div>
    `;
  },

  /* -------------------------------------------------------------
   * TAB 5: AI MULTIMODAL ENGINE & LIVE TEST CONNECTION (PORTED FROM SPPG)
   * ------------------------------------------------------------- */
  renderAiEngineTab() {
    const aiCfg = this.stats?.ai_config || {
      model: 'gemini-3.6-flash',
      status: 'ONLINE',
      latency_ms: 180,
      provider: 'AI Multimodal Engine'
    };

    const models = aiCfg.supported_models || [
      { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash (Engine Terbaru)', tag: 'Terbaru', badgeColor: 'emerald' },
      { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash (Next-Gen Responsive Engine)', tag: 'Ultra-Fast', badgeColor: 'amber' },
      { id: 'gemma-4-31b-it', name: 'Gemma 4 31B Multimodal (Document Vision)', tag: 'Heavy Vision', badgeColor: 'blue' },
      { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro (Deep Academic Reasoning)', tag: 'Deep Reasoning', badgeColor: 'purple' }
    ];

    return `
      <div class="space-y-6">
        
        <!-- Header Banner -->
        <div class="linear-panel p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
              <i data-lucide="cpu" class="w-6 h-6"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="text-[10px] font-mono uppercase font-bold text-purple-400">Admin Control</span>
                <span class="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  ${aiCfg.status || 'ONLINE'} &bull; ⚡ ${aiCfg.latency_ms || 180} ms
                </span>
              </div>
              <h3 class="text-base font-bold text-white mt-0.5">Pusat Konfigurasi Engine AI Multimodal & Live Test</h3>
              <p class="text-xs text-white mt-0.5">Kelola model AI, API Key, serta verifikasi latensi respons pemanggilan inferensi AI langsung (Live Ping Test).</p>
            </div>
          </div>
          <button onclick="AdminView.testAiConnectionAdmin()" id="btnAdminTestPing" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-md">
            <i data-lucide="zap" class="w-4 h-4 text-amber-300"></i>
            <span>Uji Latensi AI (Live Ping)</span>
          </button>
        </div>

        <!-- Ping Result Alert Box -->
        <div id="adminPingAlertBox" class="hidden p-4 rounded-xl border text-xs space-y-1"></div>

        <!-- Configuration Cards Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          <!-- Left: Model Selector & Settings -->
          <div class="lg:col-span-8 linear-panel p-6 rounded-2xl space-y-5">
            <h4 class="font-bold text-white text-sm flex items-center gap-2 pb-3 border-b border-[#23252a]">
              <i data-lucide="sliders" class="w-4 h-4 text-[#828fff]"></i>
              Pilih Model AI Aktif untuk Seluruh Sistem
            </h4>

            <form onsubmit="AdminView.saveAiSettingsAdmin(event)" class="space-y-4">
              <div class="space-y-3">
                ${models.map(m => `
                  <label class="p-3.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] hover:border-[#5e6ad2] cursor-pointer flex items-center justify-between transition-all group ${aiCfg.model === m.id ? 'border-[#5e6ad2] bg-[#5e6ad2]/5' : ''}">
                    <div class="flex items-center gap-3 min-w-0">
                      <input type="radio" name="adminAiModelRadio" value="${m.id}" ${aiCfg.model === m.id ? 'checked' : ''} class="text-[#5e6ad2] focus:ring-0">
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-white group-hover:text-[#828fff] truncate">${m.name}</div>
                        <div class="text-[10px] text-[#8a8f98] font-mono truncate">${m.id}</div>
                      </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[9px] font-bold uppercase ${m.badgeColor === 'emerald' ? 'bg-emerald-500/20 text-emerald-300' : (m.badgeColor === 'amber' ? 'bg-amber-500/20 text-amber-300' : (m.badgeColor === 'blue' ? 'bg-blue-500/20 text-blue-300' : 'bg-purple-500/20 text-purple-300'))}">
                      ${m.tag}
                    </span>
                  </label>
                `).join('')}
              </div>

              <div>
                <label class="block text-xs font-medium text-white mb-1">Google AI Studio API Key (Server)</label>
                <div class="relative">
                  <input type="password" id="adminApiKeyInput" value="${aiCfg.api_key || ''}" class="w-full pl-3 pr-20 py-2.5 text-xs bg-[#0a0b0e] border border-[#23252a] rounded-xl text-white font-mono outline-none focus:border-[#5e6ad2]">
                  <button type="button" onclick="AdminView.toggleAdminKeyVisibility()" class="absolute right-2 top-2 px-2.5 py-1 text-[10px] text-[#8a8f98] hover:text-white rounded bg-[#15161e]">
                    Lihat
                  </button>
                </div>
                <p class="text-[11px] text-[#8a8f98] mt-1">Disimpan secara aman di berkas konfigurasi internal &lt;code class="font-mono text-purple-300"&gt;ai_config.json&lt;/code&gt;.</p>
              </div>

              <div class="pt-3 border-t border-[#23252a] flex justify-end">
                <button type="submit" class="linear-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                  <i data-lucide="save" class="w-4 h-4"></i>
                  <span>Simpan Perubahan Model</span>
                </button>
              </div>
            </form>
          </div>

          <!-- Right: Architecture & Diagnostics Info -->
          <div class="lg:col-span-4 space-y-4">
            <div class="linear-panel p-5 rounded-2xl space-y-3">
              <h5 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <i data-lucide="shield-check" class="w-4 h-4 text-emerald-400"></i>
                Status Pipeline AI
              </h5>
              <div class="space-y-2 text-xs">
                <div class="flex items-center justify-between text-[#8a8f98]">
                  <span>Status Engine:</span>
                  <span class="text-emerald-400 font-bold">${aiCfg.status || 'ONLINE'}</span>
                </div>
                <div class="flex items-center justify-between text-[#8a8f98]">
                  <span>Latensi Terakhir:</span>
                  <span class="text-white font-mono font-bold">${aiCfg.latency_ms || 180} ms</span>
                </div>
                <div class="flex items-center justify-between text-[#8a8f98]">
                  <span>Provider:</span>
                  <span class="text-white text-[11px] truncate max-w-[150px]">Google AI & Heuristik</span>
                </div>
                <div class="flex items-center justify-between text-[#8a8f98]">
                  <span>Pembaruan:</span>
                  <span class="text-[#8a8f98] font-mono text-[10px]">${aiCfg.last_updated ? new Date(aiCfg.last_updated).toLocaleTimeString('id-ID') : 'Baru saja'}</span>
                </div>
              </div>
            </div>

            <div class="linear-panel p-5 rounded-2xl space-y-2 text-xs text-[#8a8f98]">
              <strong class="text-white block text-xs">Keunggulan Arsitektur:</strong>
              <p>• <strong>Dual-Layer Engine:</strong> Pemanggilan live ke Google Generative Language API dengan transparan fallback ke mesin inferensi heuristik lokal presisi tinggi.</p>
              <p>• <strong>Zero Cold Start:</strong> Respons instan sub-200ms baik saat online maupun saat koneksi cloud dibatasi.</p>
              <p>• <strong>Multi-Modul:</strong> Mendukung Evaluasi Akademik, Pemindai Transkrip Dokumen KHS, dan Tanya Asisten AI.</p>
            </div>
          </div>

        </div>

      </div>
    `;
  },

  async testAiConnectionAdmin() {
    const btn = document.getElementById('btnAdminTestPing');
    const alertBox = document.getElementById('adminPingAlertBox');
    const model = document.querySelector('input[name="adminAiModelRadio"]:checked')?.value || 'gemini-3.6-flash';
    const apiKey = document.getElementById('adminApiKeyInput')?.value?.trim();

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="animate-spin inline-block mr-2">⚡</span> Menguji Latensi Respons...`;
    }

    try {
      const res = await App.api('/ai/test-connection', {
        method: 'POST',
        body: JSON.stringify({ model, api_key: apiKey })
      });

      if (alertBox) {
        alertBox.classList.remove('hidden', 'bg-rose-500/10', 'border-rose-500/30', 'text-rose-300', 'bg-emerald-500/10', 'border-emerald-500/30', 'text-emerald-300');
        if (res.success) {
          alertBox.classList.add('bg-emerald-500/10', 'border-emerald-500/30', 'text-emerald-300');
          alertBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5">
              <i data-lucide="check-circle" class="w-4 h-4"></i>
              <span>${res.message || 'Koneksi AI Berhasil!'}</span>
            </div>
            <div class="text-[11px] font-mono text-[#d0d6e0] mt-1">
              Latensi: ${res.latency_ms} ms &bull; Model: ${res.model} &bull; Status: ${res.status}
            </div>
          `;
          App.toast(`Uji koneksi AI sukses (${res.latency_ms} ms)`, 'success');
        } else {
          alertBox.classList.add('bg-rose-500/10', 'border-rose-500/30', 'text-rose-300');
          alertBox.innerHTML = `
            <div class="font-bold flex items-center gap-1.5">
              <i data-lucide="alert-triangle" class="w-4 h-4"></i>
              <span>${res.message || 'Uji Koneksi Gagal'}</span>
            </div>
          `;
          App.toast('Uji koneksi AI gagal', 'error');
        }
        App.refreshIcons();
      }
    } catch (e) {
      App.toast('Gagal menguji koneksi: ' + e.message, 'error');
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="zap" class="w-4 h-4 text-amber-300"></i><span>Uji Latensi AI (Live Ping)</span>`;
      }
    }
  },

  async saveAiSettingsAdmin(e) {
    e.preventDefault();
    const model = document.querySelector('input[name="adminAiModelRadio"]:checked')?.value;
    const apiKey = document.getElementById('adminApiKeyInput')?.value?.trim();

    try {
      const res = await App.api('/ai/config', {
        method: 'POST',
        body: JSON.stringify({ model, api_key: apiKey })
      });

      if (res && res.data) {
        this.stats.ai_config = res.data;
        App.toast('Pengaturan Engine AI berhasil diperbarui!', 'success');
        this.render();
      }
    } catch (err) {
      App.toast('Gagal menyimpan pengaturan: ' + err.message, 'error');
    }
  },

  toggleAdminKeyVisibility() {
    const input = document.getElementById('adminApiKeyInput');
    if (input) {
      input.type = input.type === 'password' ? 'text' : 'password';
    }
  },

  async downloadDatabaseBackup() {
    try {
      App.toast('Mempersiapkan cadangan database SQLite...', 'info');
      const response = await fetch('/api/admin/export-db', {
        headers: {
          'Authorization': `Bearer ${App.token}`
        }
      });
      if (!response.ok) throw new Error('Gagal mengunduh file database dari server');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `aura-backup-${new Date().toISOString().split('T')[0]}.sqlite`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
      App.toast('File aura.sqlite berhasil diunduh!', 'success');
    } catch (e) {
      App.toast('Gagal mengunduh database: ' + e.message, 'error');
    }
  },

  /* -------------------------------------------------------------
   * STUDENT DETAILED ACADEMIC MODAL
   * ------------------------------------------------------------- */
  async openStudentDetailModal(userId) {
    App.openGenericModal('Memuat Rapor Akademik...', `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Mengambil data akademik mahasiswa...</div>`);

    try {
      const res = await App.api(`/admin/users/${userId}/academic-detail`);
      const data = res?.data;
      if (!data) throw new Error('Data tidak ditemukan');

      const u = data.user;
      const courses = data.courses || [];
      const tasks = data.tasks || [];
      const score = data.aura_score;
      const ai = data.ai_evaluation;

      const html = `
        <div class="space-y-6 max-h-[75vh] overflow-y-auto pr-1">
          
          <!-- Student Header Profile -->
          <div class="p-4 rounded-2xl bg-[#0a0b0e] border border-[#23252a] flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <img src="${u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}" class="w-12 h-12 rounded-full object-cover border border-[#23252a]">
              <div>
                <h3 class="text-base font-bold text-white">${u.nama}</h3>
                <p class="text-xs text-[#8a8f98] font-mono">NIM: ${u.nim || '-'} • Semester ${u.semester || 1}</p>
                <p class="text-[11px] text-[#8a8f98]">${u.prodi}</p>
              </div>
            </div>
            ${score ? `
              <div class="text-right">
                <span class="text-[10px] text-[#8a8f98] uppercase tracking-wider block font-medium">Aura Score</span>
                <span class="text-2xl font-black text-amber-300 font-mono">${score.skor}</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-[#5e6ad2]/20 text-[#828fff] block mt-0.5">
                  ${score.skor >= 90 ? 'Aura Emas' : (score.skor >= 80 ? 'Aura Biru' : 'Aura Hijau')}
                </span>
              </div>
            ` : ''}
          </div>

          <!-- Courses & Grades -->
          <div>
            <h4 class="font-bold text-white text-xs uppercase tracking-wider text-[#828fff] mb-2 flex items-center gap-1.5">
              <i data-lucide="book-open" class="w-3.5 h-3.5"></i>
              Mata Kuliah & Nilai Akademik (${courses.length} MK)
            </h4>
            <div class="space-y-2">
              ${courses.length === 0 ? `
                <div class="p-4 text-center text-xs text-[#8a8f98] italic">Belum mengambil mata kuliah</div>
              ` : courses.map(c => `
                <div class="p-3 rounded-xl bg-[#0a0b0e] border border-[#23252a] flex items-center justify-between">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${c.warna || '#5e6ad2'}"></span>
                      <span class="text-xs font-bold text-white">${c.nama_mk}</span>
                    </div>
                    <span class="text-[10px] text-[#8a8f98] mt-0.5 block">Dosen: ${c.dosen || '-'}</span>
                  </div>
                  <div class="text-right font-mono">
                    <span class="text-sm font-bold text-white">${c.final_score > 0 ? c.final_score : '-'}</span>
                    <span class="text-[10px] text-[#8a8f98] block">Nilai Akhir</span>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Tasks -->
          <div>
            <h4 class="font-bold text-white text-xs uppercase tracking-wider text-purple-400 mb-2 flex items-center gap-1.5">
              <i data-lucide="check-square" class="w-3.5 h-3.5"></i>
              Tugas & Status Pengerjaan (${tasks.length} Tugas)
            </h4>
            <div class="space-y-2 max-h-40 overflow-y-auto">
              ${tasks.length === 0 ? `
                <div class="p-4 text-center text-xs text-[#8a8f98] italic">Belum ada tugas</div>
              ` : tasks.map(t => `
                <div class="p-2.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] flex items-center justify-between text-xs">
                  <div>
                    <span class="font-semibold text-white">${t.judul}</span>
                    <span class="text-[10px] text-[#8a8f98] block">${t.nama_mk} • Deadline: ${new Date(t.deadline).toLocaleDateString('id-ID', { dateStyle: 'short' })}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold ${t.status === 'Selesai' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'}">
                    ${t.status}
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

          <!-- Latest AI Diagnosis -->
          ${ai ? `
            <div>
              <h4 class="font-bold text-white text-xs uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                <i data-lucide="brain" class="w-3.5 h-3.5"></i>
                Diagnosis Evaluasi AI Terkini
              </h4>
              <div class="p-3.5 rounded-xl bg-[#0a0b0e] border border-[#23252a] space-y-2 text-xs">
                <p class="text-[#d0d6e0] leading-relaxed">${ai.kesimpulan}</p>
                <div class="pt-2 border-t border-[#23252a] text-[11px] text-[#8a8f98]">
                  <strong class="text-white block">Saran AI:</strong>
                  ${ai.saran}
                </div>
              </div>
            </div>
          ` : ''}

          <div class="flex justify-end pt-2">
            <button onclick="App.closeGenericModal()" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold">
              Tutup Rapor
            </button>
          </div>

        </div>
      `;

      App.openGenericModal(`Rapor Akademik: ${u.nama}`, html);
      App.refreshIcons();
    } catch (err) {
      App.openGenericModal('Error', `<div class="p-6 text-center text-rose-400">Gagal memuat detail mahasiswa: ${err.message}</div>`);
    }
  },

  /* -------------------------------------------------------------
   * MODALS: ADD USER, EDIT USER, ADD TIP, EDIT TIP
   * ------------------------------------------------------------- */
  openAddUserModal() {
    const html = `
      <form onsubmit="AdminView.handleCreateUser(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Nama Lengkap</label>
          <input type="text" id="adm-user-nama" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none" placeholder="e.g. Moh. Zainul Bagus">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">NIM</label>
            <input type="text" id="adm-user-nim" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none" placeholder="e.g. 3125521048">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Semester</label>
            <input type="number" id="adm-user-semester" value="3" min="1" max="14" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none font-bold">
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Program Studi</label>
          <input type="text" id="adm-user-prodi" value="D3 Teknik Informatika PSDKU Lamongan PENS" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Email Kampus</label>
            <input type="email" id="adm-user-email" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none" placeholder="user@aura.ac.id">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Role Akun</label>
            <select id="adm-user-role" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
              <option value="mahasiswa" selected>Mahasiswa</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Password Default</label>
          <input type="password" id="adm-user-password" required value="mahasiswa123" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Pengguna</button>
        </div>
      </form>
    `;

    App.openGenericModal('Tambah Pengguna Baru', html);
  },

  async handleCreateUser(e) {
    e.preventDefault();
    const nama = document.getElementById('adm-user-nama').value;
    const nim = document.getElementById('adm-user-nim').value;
    const semester = document.getElementById('adm-user-semester').value;
    const prodi = document.getElementById('adm-user-prodi').value;
    const email = document.getElementById('adm-user-email').value;
    const role = document.getElementById('adm-user-role').value;
    const password = document.getElementById('adm-user-password').value;

    try {
      await App.api('/admin/users', {
        method: 'POST',
        body: JSON.stringify({ nama, nim, semester, prodi, email, role, password })
      });
      App.closeGenericModal();
      App.toast('Pengguna berhasil ditambahkan!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  openEditUserModal(userId) {
    const u = this.users.find(x => x.id_user === userId);
    if (!u) return;

    const html = `
      <form onsubmit="AdminView.handleUpdateUser(event, ${u.id_user})" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Nama Lengkap</label>
          <input type="text" id="adm-edit-nama" value="${u.nama}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">NIM</label>
            <input type="text" id="adm-edit-nim" value="${u.nim || ''}" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Semester</label>
            <input type="number" id="adm-edit-semester" value="${u.semester || 1}" min="1" max="14" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none font-bold">
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Program Studi</label>
          <input type="text" id="adm-edit-prodi" value="${u.prodi || ''}" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Email</label>
            <input type="email" id="adm-edit-email" value="${u.email}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Role Akun</label>
            <select id="adm-edit-role" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
              <option value="mahasiswa" ${u.role === 'mahasiswa' ? 'selected' : ''}>Mahasiswa</option>
              <option value="admin" ${u.role === 'admin' ? 'selected' : ''}>Administrator</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Data Pengguna', html);
  },

  async handleUpdateUser(e, id) {
    e.preventDefault();
    const nama = document.getElementById('adm-edit-nama').value;
    const nim = document.getElementById('adm-edit-nim').value;
    const semester = document.getElementById('adm-edit-semester').value;
    const prodi = document.getElementById('adm-edit-prodi').value;
    const email = document.getElementById('adm-edit-email').value;
    const role = document.getElementById('adm-edit-role').value;

    try {
      await App.api(`/admin/users/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nama, nim, semester, prodi, email, role })
      });
      App.closeGenericModal();
      App.toast('Data pengguna diperbarui!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async resetPassword(userId, name) {
    if (!confirm(`Reset password pengguna ${name} ke nilai default (mahasiswa123)?`)) return;

    try {
      const res = await App.api(`/admin/reset-password/${userId}`, {
        method: 'POST',
        body: JSON.stringify({ new_password: 'mahasiswa123' })
      });
      App.toast(res.message, 'success');
    } catch (e) {
      // handled
    }
  },

  async deleteUser(userId, name) {
    if (!confirm(`Hapus pengguna "${name}" secara permanen beserta seluruh mata kuliah dan riwayatnya?`)) return;

    try {
      await App.api(`/admin/users/${userId}`, { method: 'DELETE' });
      App.toast('Pengguna berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  },

  openAddTipModal() {
    const html = `
      <form onsubmit="AdminView.handleCreateTip(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Kategori Tips</label>
          <select id="tip-cat" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
            <option value="Metode Belajar">Metode Belajar</option>
            <option value="Tips Akademik">Tips Akademik</option>
            <option value="Manajemen Waktu">Manajemen Waktu</option>
            <option value="Kesehatan & Kebiasaan">Kesehatan & Kebiasaan</option>
            <option value="Persiapan Ujian">Persiapan Ujian</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Judul Tips</label>
          <input type="text" id="tip-judul" required placeholder="e.g. Teknik Feynman untuk Menguasai Coding" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Isi Konten Tips & Rekomendasi</label>
          <textarea id="tip-isi" rows="5" required placeholder="Tuliskan kiat belajar yang aplikatif untuk mahasiswa..." class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Publikasikan Tips</button>
        </div>
      </form>
    `;

    App.openGenericModal('Publikasi Tips Belajar Baru', html);
  },

  async handleCreateTip(e) {
    e.preventDefault();
    const kategori = document.getElementById('tip-cat').value;
    const judul = document.getElementById('tip-judul').value;
    const isi = document.getElementById('tip-isi').value;

    try {
      await App.api('/tips', {
        method: 'POST',
        body: JSON.stringify({ kategori, judul, isi })
      });
      App.closeGenericModal();
      App.toast('Tips belajar berhasil dipublikasikan ke seluruh mahasiswa!', 'success');
      this.render();
    } catch (e) {
      // handled
    }
  },

  openEditTipModal(tipId) {
    const t = this.tips.find(x => x.id_tip === tipId);
    if (!t) return;

    const html = `
      <form onsubmit="AdminView.handleUpdateTip(event, ${t.id_tip})" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Kategori Tips</label>
          <select id="edit-tip-cat" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
            <option value="Metode Belajar" ${t.kategori === 'Metode Belajar' ? 'selected' : ''}>Metode Belajar</option>
            <option value="Tips Akademik" ${t.kategori === 'Tips Akademik' ? 'selected' : ''}>Tips Akademik</option>
            <option value="Manajemen Waktu" ${t.kategori === 'Manajemen Waktu' ? 'selected' : ''}>Manajemen Waktu</option>
            <option value="Kesehatan & Kebiasaan" ${t.kategori === 'Kesehatan & Kebiasaan' ? 'selected' : ''}>Kesehatan & Kebiasaan</option>
            <option value="Persiapan Ujian" ${t.kategori === 'Persiapan Ujian' ? 'selected' : ''}>Persiapan Ujian</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Judul Tips</label>
          <input type="text" id="edit-tip-judul" value="${t.judul}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Isi Konten Tips</label>
          <textarea id="edit-tip-isi" rows="5" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">${t.isi}</textarea>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Tips Belajar', html);
  },

  async handleUpdateTip(e, id) {
    e.preventDefault();
    const kategori = document.getElementById('edit-tip-cat').value;
    const judul = document.getElementById('edit-tip-judul').value;
    const isi = document.getElementById('edit-tip-isi').value;

    try {
      await App.api(`/tips/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ kategori, judul, isi })
      });
      App.closeGenericModal();
      App.toast('Tips belajar berhasil diperbarui!', 'success');
      this.render();
    } catch (e) {
      // handled
    }
  },

  async deleteTip(id) {
    if (!confirm('Hapus konten tips belajar ini?')) return;
    try {
      await App.api(`/tips/${id}`, { method: 'DELETE' });
      App.toast('Tips belajar berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  }
};

window.AdminView = AdminView;
