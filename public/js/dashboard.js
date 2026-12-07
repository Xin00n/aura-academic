/**
 * Aura Improvement - Dashboard View (Linear Dark Luxury UI)
 */

const DashboardView = {
  charts: {},
  lastData: null,

  async render() {
    const container = document.getElementById('view-dashboard');
    if (!container) return;

    if (App.currentUser && App.currentUser.role === 'admin') {
      App.navigate('admin');
      return;
    }

    container.innerHTML = `
      <div class="animate-pulse space-y-6">
        <div class="h-36 bg-[#15161e] border border-[#23252a] rounded-3xl"></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div class="h-28 bg-[#15161e] border border-[#23252a] rounded-2xl"></div>
          <div class="h-28 bg-[#15161e] border border-[#23252a] rounded-2xl"></div>
          <div class="h-28 bg-[#15161e] border border-[#23252a] rounded-2xl"></div>
          <div class="h-28 bg-[#15161e] border border-[#23252a] rounded-2xl"></div>
        </div>
      </div>
    `;

    try {
      const [coursesRes, tasksRes, schedulesRes, gradesRes, scoreRes, timerRes, goalsRes] = await Promise.all([
        App.api('/courses'),
        App.api('/tasks'),
        App.api('/schedules?today=true'),
        App.api('/grades'),
        App.api('/aura-score'),
        App.api('/timer/sessions'),
        App.api('/goals')
      ]);

      const courses = coursesRes?.data || [];
      const tasks = tasksRes?.data || [];
      const todaySchedules = schedulesRes?.data || [];
      const grades = gradesRes?.data || { ips: 0.0, total_sks: 0, courses: [] };
      const aura = scoreRes?.data?.current || { skor: 85, badge: 'Aura Biru', category_desc: 'Performa Baik' };
      const timer = timerRes?.data || { total_hours: 0, daily_last_7_days: [] };
      const goals = goalsRes?.data || [];

      // Update sidebar badges
      const badgeCourses = document.getElementById('badge-courses-count');
      const badgeTasks = document.getElementById('badge-tasks-pending');
      const badgeIps = document.getElementById('badge-current-ips');
      const badgeScore = document.getElementById('badge-aura-score');

      const pendingTasks = tasks.filter(t => t.status !== 'Selesai');
      if (badgeCourses) badgeCourses.textContent = courses.length;
      if (badgeTasks) badgeTasks.textContent = pendingTasks.length;
      if (badgeIps) badgeIps.textContent = grades.ips.toFixed(2);
      if (badgeScore) badgeScore.textContent = Math.round(aura.skor);

      const user = App.currentUser || { nama: 'Galang Dwi Bagus Kurniawan', semester: 3, nim: '3125521055' };

      container.innerHTML = `
        <!-- Welcome Hero Banner (Linear Style) -->
        <div class="linear-panel-elevated rounded-3xl p-6 sm:p-8 text-white relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div class="relative z-10 max-w-xl">
            <div class="flex items-center gap-2 mb-2">
              <span class="px-2.5 py-0.5 text-[10px] font-bold bg-[#5e6ad2]/20 text-[#828fff] border border-[#5e6ad2]/30 rounded-full">Semester ${user.semester || 3}</span>
              <span class="text-xs text-white">D3 Teknik Informatika PSDKU Lamongan — PENS</span>
            </div>
            <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">Selamat Datang, ${user.nama} <i data-lucide="sparkles" class="w-6 h-6 text-amber-300"></i></h2>
            <p class="text-white text-xs sm:text-sm mt-1 leading-relaxed">
              Platform pendamping akademik cerdas untuk memantau tugas perkuliahan, jadwal, capaian target, dan evaluasi periodik AI.
            </p>
            <div class="flex flex-wrap items-center gap-2.5 mt-5">
              <button onclick="App.navigate('timer')" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-xs font-bold shadow-[0_0_20px_rgba(94,106,210,0.35)] transition-all flex items-center gap-2">
                <i data-lucide="play" class="w-3.5 h-3.5 fill-white"></i>
                Mulai Focus Timer (25m)
              </button>
              <button onclick="App.navigate('ai')" class="px-4 py-2 bg-[#15161e] hover:bg-[#1c1d27] border border-[#23252a] rounded-xl text-xs font-bold text-purple-300 transition-all flex items-center gap-2">
                <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
                Cek Evaluasi AI
              </button>
              <button onclick="ThemeController.openThemeModal()" class="px-4 py-2 bg-[#15161e] hover:bg-[#1c1d27] border border-[#23252a] hover:border-[#5e6ad2]/50 rounded-xl text-xs font-bold text-indigo-300 transition-all flex items-center gap-2 group">
                <i data-lucide="palette" class="w-3.5 h-3.5 text-indigo-400 group-hover:rotate-45 transition-transform"></i>
                5 Tema & Shaders
              </button>
            </div>
          </div>

          <!-- Aura Score Pill Banner Element -->
          <div class="relative z-10 hero-score-card bg-[#15161e]/90 border border-[#23252a] rounded-2xl p-5 text-center shrink-0 w-full md:w-auto min-w-[210px] shadow-2xl">
            <span class="text-[10px] font-bold text-[#8a8f98] uppercase tracking-widest block">Aura Score Anda</span>
            <div class="text-4xl sm:text-5xl font-black text-amber-400 tracking-tight my-1">${aura.skor}</div>
            <div class="inline-block px-3 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">${aura.badge}</div>
            <p class="text-[10px] text-[#62666d] mt-1.5 font-medium">${aura.category_desc}</p>
          </div>
        </div>

        <!-- KPI STATS CARDS -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <!-- Card 1: Aura Score -->
          <div onclick="App.navigate('score')" class="linear-panel linear-card-hover rounded-2xl p-5 cursor-pointer group">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-[#8a8f98]">Aura Score</span>
              <div class="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <i data-lucide="sparkles" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-black text-white mt-2">${aura.skor} <span class="text-xs font-semibold metric-denominator text-[#62666d]">/ 100</span></div>
            <p class="text-[11px] text-amber-400 font-bold mt-1 flex items-center gap-1">
              <i data-lucide="shield-check" class="w-3.5 h-3.5"></i> ${aura.badge}
            </p>
          </div>

          <!-- Card 2: Indeks Prestasi (IPS) -->
          <div onclick="App.navigate('grades')" class="linear-panel linear-card-hover rounded-2xl p-5 cursor-pointer group">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-[#8a8f98]">Indeks Prestasi (IPS)</span>
              <div class="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <i data-lucide="trending-up" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-black text-white mt-2">${grades.ips.toFixed(2)} <span class="text-xs font-semibold metric-denominator text-[#62666d]">/ 4.00</span></div>
            <p class="text-[11px] text-emerald-400 font-bold mt-1">${courses.length} Mata Kuliah Terdaftar</p>
          </div>

          <!-- Card 3: Pending Tasks -->
          <div onclick="App.navigate('tasks')" class="linear-panel linear-card-hover rounded-2xl p-5 cursor-pointer group">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-[#8a8f98]">Tugas Aktif</span>
              <div class="w-9 h-9 rounded-xl bg-[#5e6ad2]/10 text-[#828fff] border border-[#5e6ad2]/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <i data-lucide="check-square" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-black text-white mt-2">${pendingTasks.length} <span class="text-xs font-semibold metric-denominator text-[#62666d]">tugas</span></div>
            <p class="text-[11px] text-[#828fff] font-bold mt-1">${tasks.filter(t => t.deadline_status === 'due_soon' || t.deadline_status === 'due_today').length} mendekati batas waktu</p>
          </div>

          <!-- Card 4: Focus Hours -->
          <div onclick="App.navigate('timer')" class="linear-panel linear-card-hover rounded-2xl p-5 cursor-pointer group">
            <div class="flex items-center justify-between">
              <span class="text-xs font-semibold text-[#8a8f98]">Waktu Belajar Fokus</span>
              <div class="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <i data-lucide="timer" class="w-4 h-4"></i>
              </div>
            </div>
            <div class="text-2xl font-black text-white mt-2">${timer.total_hours} <span class="text-xs font-semibold metric-denominator text-[#62666d]">jam</span></div>
            <p class="text-[11px] text-purple-400 font-bold mt-1">${timer.total_sessions || 0} sesi Pomodoro tuntas</p>
          </div>
        </div>

        <!-- MAIN DASHBOARD CONTENT GRID -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- LEFT 2 COLUMNS: Charts & Urgent Tasks -->
          <div class="lg:col-span-2 space-y-6">
            
            <!-- Urgent Tasks Card -->
            <div class="linear-panel rounded-2xl p-6">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <div class="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></div>
                  <h3 class="font-bold text-white text-sm">Tugas & Batas Waktu Terdekat</h3>
                </div>
                <button onclick="App.navigate('tasks')" class="text-xs text-[#828fff] hover:underline font-semibold">Lihat Semua</button>
              </div>

              ${pendingTasks.length === 0 ? `
                <div class="p-8 text-center text-[#62666d] text-xs bg-[#15161e] border border-[#23252a] rounded-xl">
                  <i data-lucide="check-circle" class="w-8 h-8 mx-auto text-emerald-400 mb-2"></i>
                  Hebat! Tidak ada tugas pending saat ini.
                </div>
              ` : `
                <div class="space-y-2.5">
                  ${pendingTasks.slice(0, 4).map(t => `
                    <div class="dashboard-task-item flex items-center justify-between p-3.5 rounded-xl border border-[#23252a] bg-[#15161e]/60 hover:bg-[#15161e] hover:border-[#2e3140] transition-all">
                      <div class="flex items-start gap-3 min-w-0">
                        <button onclick="TasksView.toggleStatus(${t.id_task})" class="mt-0.5 w-5 h-5 rounded-lg border-2 border-[#34343a] hover:border-[#5e6ad2] flex items-center justify-center transition-all shrink-0">
                          <i data-lucide="check" class="w-3 h-3 text-transparent hover:text-[#5e6ad2]"></i>
                        </button>
                        <div class="min-w-0">
                          <div class="flex items-center gap-2">
                            <span class="text-xs font-bold text-white truncate">${t.judul}</span>
                            <span class="px-2 py-0.5 rounded-md text-[10px] font-bold ${t.prioritas === 'Tinggi' ? 'badge-priority-tinggi' : (t.prioritas === 'Sedang' ? 'badge-priority-sedang' : 'badge-priority-rendah')}">${t.prioritas}</span>
                          </div>
                          <div class="flex items-center gap-2 mt-1 text-[11px] text-[#8a8f98]">
                            <span class="font-bold" style="color: ${t.warna || '#5e6ad2'}">${t.nama_mk}</span>
                            <span>•</span>
                            <span class="${t.diff_hours <= 24 ? 'text-rose-500 font-bold' : (t.diff_days <= 3 ? 'text-amber-500 font-bold' : 'font-medium')}">
                              Deadline: ${new Date(t.deadline).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                            </span>
                          </div>
                        </div>
                      </div>
                      ${t.diff_hours <= 24 ? `
                        <span class="text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 bg-rose-500/15 text-rose-400 border border-rose-500/30 animate-pulse">
                          ${t.diff_days <= 0 ? 'Deadline Hari Ini!' : 'Hari Ini!'}
                        </span>
                      ` : (t.diff_days <= 3 ? `
                        <span class="text-xs font-bold px-2.5 py-1 rounded-lg shrink-0 bg-amber-500/15 text-amber-400 border border-amber-500/30">
                          ${t.diff_days} hari lagi
                        </span>
                      ` : `
                        <span class="text-xs font-semibold px-2.5 py-1 rounded-lg shrink-0 bg-[#1c1d27] text-[#8a8f98] border border-[#23252a]">
                          ${t.diff_days} hari lagi
                        </span>
                      `)}
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <!-- Charts Section (Grid of 2) -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <!-- Chart 1: Course Final Scores -->
              <div class="linear-panel rounded-2xl p-5">
                <div class="flex items-center justify-between mb-3">
                  <h4 class="text-xs font-bold text-white">Capaian Nilai Mata Kuliah</h4>
                  <span class="text-[10px] text-[#62666d]">Skor Akhir (0-100)</span>
                </div>
                <div class="h-56 relative">
                  <canvas id="chart-course-grades"></canvas>
                </div>
              </div>

              <!-- Chart 2: 7-Day Study Minutes -->
              <div class="linear-panel rounded-2xl p-5">
                <div class="flex items-center justify-between mb-3">
                  <h4 class="text-xs font-bold text-white">Statistik Belajar 7 Hari</h4>
                  <span class="text-[10px] text-[#62666d]">Menit Focus Timer</span>
                </div>
                <div class="h-56 relative">
                  <canvas id="chart-study-history"></canvas>
                </div>
              </div>
            </div>

          </div>

          <!-- RIGHT COLUMN: Today's Schedule & Academic Goals -->
          <div class="space-y-6">
            
            <!-- Today's Schedule -->
            <div class="linear-panel rounded-2xl p-6">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <i data-lucide="calendar" class="w-4 h-4 text-[#5e6ad2]"></i>
                  <h3 class="font-bold text-white text-sm">Jadwal Kuliah Hari Ini</h3>
                </div>
                <button onclick="App.navigate('courses')" class="text-xs text-[#828fff] hover:underline font-semibold">Semua Jadwal</button>
              </div>

              ${todaySchedules.length === 0 ? `
                <div class="dashboard-empty-schedule p-6 text-center text-[#8a8f98] text-xs bg-[#15161e] border border-[#23252a] rounded-xl font-medium">
                  <i data-lucide="coffee" class="w-6 h-6 mx-auto text-amber-400 mb-1"></i>
                  Tidak ada perkuliahan untuk hari ini. Waktu tepat untuk sesi fokus mandiri!
                </div>
              ` : `
                <div class="space-y-2.5">
                  ${todaySchedules.map(s => `
                    <div class="dashboard-schedule-item p-3.5 rounded-xl border-l-4 border border-[#23252a] bg-[#15161e]/70" style="border-left-color: ${s.warna || '#5e6ad2'}">
                      <div class="flex items-center justify-between">
                        <span class="text-xs font-bold text-white">${s.nama_mk}</span>
                        <span class="text-[10px] font-bold px-2 py-0.5 bg-[#0f1015] rounded-md border border-[#23252a] text-[#828fff]">${s.jam_mulai} - ${s.jam_selesai}</span>
                      </div>
                      <div class="flex items-center gap-3 mt-1.5 text-[11px] text-[#8a8f98]">
                        <span class="flex items-center gap-1">
                          <i data-lucide="map-pin" class="w-3 h-3 text-[#62666d]"></i>
                          ${s.ruangan || 'Ruang Kuliah'}
                        </span>
                        <span>•</span>
                        <span class="truncate">${s.dosen || 'Dosen Pengampu'}</span>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

            <!-- Academic Goals Progress -->
            <div class="linear-panel rounded-2xl p-6">
              <div class="flex items-center justify-between mb-4">
                <div class="flex items-center gap-2">
                  <i data-lucide="target" class="w-4 h-4 text-purple-400"></i>
                  <h3 class="font-bold text-white text-sm">Progres Target Akademik</h3>
                </div>
                <button onclick="App.navigate('goals')" class="text-xs text-[#828fff] hover:underline font-semibold">Atur Target</button>
              </div>

              ${goals.length === 0 ? `
                <div class="p-6 text-center text-[#8a8f98] text-xs bg-[#15161e] border border-[#23252a] rounded-xl">
                  Belum ada target yang ditetapkan.
                </div>
              ` : `
                <div class="space-y-4">
                  ${goals.slice(0, 4).map(g => `
                    <div>
                      <div class="flex items-center justify-between text-xs mb-1">
                        <span class="font-semibold text-[#d0d6e0] truncate">${g.jenis_target}</span>
                        <span class="font-bold text-[#828fff]">${g.progress_percentage}%</span>
                      </div>
                      <div class="w-full bg-[#1c1d27] rounded-full h-2 overflow-hidden border border-[#23252a]">
                        <div class="bg-gradient-to-r from-[#5e6ad2] to-purple-500 h-2 rounded-full transition-all duration-500" style="width: ${g.progress_percentage}%"></div>
                      </div>
                      <div class="flex items-center justify-between text-[10px] text-[#62666d] mt-1">
                        <span>Target: ${g.nilai_target}</span>
                        <span class="font-medium ${g.status === 'Tercapai' ? 'text-emerald-400 font-bold' : ''}">${g.status}</span>
                      </div>
                    </div>
                  `).join('')}
                </div>
              `}
            </div>

          </div>
        </div>
      `;

      App.refreshIcons();

      // Render Charts with Linear Dark Color Palette
      this.lastData = { courses, study: timer.daily_last_7_days || [] };
      this.initCharts(this.lastData.courses, this.lastData.study);
    } catch (err) {
      console.error('Error rendering dashboard:', err);
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat data dashboard: ${err.message}</div>`;
    }
  },

  refreshChartsTheme() {
    if (this.lastData) this.initCharts(this.lastData.courses, this.lastData.study);
  },

  initCharts(courses, studyData) {
    // Chart colors follow the active theme so labels stay legible in White Mode
    const isLight = document.getElementById('app-container')?.getAttribute('data-theme') === 'pure-light'
      || window.ThemeController?.currentTheme === 'pure-light';
    const axisColor = isLight ? '#1e293b' : '#ffffff';
    const gridColor = isLight ? 'rgba(15, 23, 42, 0.10)' : 'rgba(255, 255, 255, 0.05)';
    const tooltipBg = isLight ? '#ffffff' : '#0f1015';
    const tooltipBorder = isLight ? '#cbd5e1' : '#23252a';
    const tooltipTitle = isLight ? '#0f172a' : '#f7f8f8';
    const tooltipBody = isLight ? '#1e293b' : '#d0d6e0';
    Chart.defaults.color = axisColor;
    Chart.defaults.font.family = 'Inter, sans-serif';

    // 1. Course Grades Bar Chart
    const ctxGrades = document.getElementById('chart-course-grades');
    if (ctxGrades) {
      if (this.charts.grades) this.charts.grades.destroy();

      const labels = courses.map(c => c.nama_mk.length > 15 ? c.nama_mk.slice(0, 15) + '...' : c.nama_mk);
      const data = courses.map(c => c.final_score !== null ? c.final_score : 0);
      const bgColors = courses.map(c => c.warna || '#5e6ad2');

      this.charts.grades = new Chart(ctxGrades, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Skor Akhir',
            data,
            backgroundColor: bgColors,
            borderRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: tooltipBg,
              borderColor: tooltipBorder,
              borderWidth: 1,
              titleColor: tooltipTitle,
              bodyColor: tooltipBody,
              callbacks: {
                title: (items) => {
                  const idx = items[0].dataIndex;
                  return courses[idx].nama_mk;
                },
                label: (item) => `Nilai: ${item.raw} (${courses[item.dataIndex].grade_letter})`
              }
            }
          },
          scales: {
            y: { 
              min: 0, 
              max: 100, 
              grid: { color: gridColor },
              ticks: { font: { size: 10 }, color: axisColor } 
            },
            x: { 
              grid: { display: false },
              ticks: { font: { size: 10 }, color: axisColor } 
            }
          }
        }
      });
    }

    // 2. Study History Line Chart
    const ctxStudy = document.getElementById('chart-study-history');
    if (ctxStudy) {
      if (this.charts.study) this.charts.study.destroy();

      const labels = studyData.map(d => d.day);
      const data = studyData.map(d => d.minutes);

      this.charts.study = new Chart(ctxStudy, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Menit Belajar',
            data,
            borderColor: '#5e6ad2',
            backgroundColor: 'rgba(94, 106, 210, 0.15)',
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#5e6ad2',
            pointRadius: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f1015',
              borderColor: '#23252a',
              borderWidth: 1,
              titleColor: '#f7f8f8',
              bodyColor: '#ffffff'
            }
          },
          scales: {
            y: { 
              min: 0, 
              grid: { color: gridColor },
              ticks: { font: { size: 10 }, color: axisColor } 
            },
            x: { 
              grid: { display: false },
              ticks: { font: { size: 10 }, color: axisColor } 
            }
          }
        }
      });
    }
  }
};

window.DashboardView = DashboardView;
