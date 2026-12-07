/**
 * Aura Improvement - Aura Score View & Analytics (Linear Dark Design System)
 */

const ScoreView = {
  scoreData: null,
  radarChart: null,

  async render() {
    const container = document.getElementById('view-score');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Menghitung dan memuat Aura Score...</div>`;

    try {
      const res = await App.api('/aura-score');
      this.scoreData = res?.data || null;

      if (!this.scoreData) {
        container.innerHTML = `<div class="p-8 text-center text-[#8a8f98]">Belum ada data skor</div>`;
        return;
      }

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat Aura Score: ${e.message}</div>`;
    }
  },

  renderContent(container) {
    const current = this.scoreData.current || { skor: 85, badge: 'Aura Biru', breakdown: {} };
    const history = this.scoreData.history || [];
    const bd = current.breakdown || {};

    container.innerHTML = `
      <!-- Hero Score Visual Section -->
      <div class="linear-panel-elevated rounded-3xl p-6 sm:p-10 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
        <div class="absolute -left-20 -bottom-20 w-80 h-80 bg-[#5e6ad2]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute right-0 top-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div class="max-w-xl relative z-10 space-y-3">
          <div class="linear-badge">
            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
            <span>Indikator Capaian Komprehensif</span>
          </div>
          
          <h2 class="text-3xl sm:text-4xl font-bold text-white tracking-tight">Aura Score Mahasiswa</h2>
          
          <p class="text-white text-xs sm:text-sm leading-relaxed">
            Metrik terpadu skala 0 - 100 yang mengukur keseimbangan performa akademik Anda secara objektif berdasarkan ketepatan deadline tugas, capaian target, konsistensi jam belajar, dan rata-rata nilai perkuliahan.
          </p>

          <div class="pt-2 flex flex-wrap items-center gap-3">
            <button onclick="ScoreView.recalculateScore()" class="linear-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2">
              <i data-lucide="refresh-cw" class="w-4 h-4"></i>
              Hitung Ulang Skor Sekarang
            </button>
            <span class="text-xs text-[#8a8f98] font-mono">Terakhir diperbarui: Hari ini</span>
          </div>
        </div>

        <!-- Big Visual Circular Badge -->
        <div class="relative z-10 flex flex-col items-center shrink-0">
          <div class="w-44 h-44 rounded-full bg-gradient-to-tr from-[#5e6ad2]/30 via-[#23252a] to-amber-500/20 p-2.5 border border-[#2e323b] flex items-center justify-center backdrop-blur-md shadow-2xl relative">
            <div class="w-full h-full rounded-full bg-[#0a0b0e] border border-[#23252a] flex flex-col items-center justify-center text-center p-4">
              <span class="text-[10px] font-medium text-[#8a8f98] uppercase tracking-widest">Total Skor</span>
              <div class="text-5xl font-black text-amber-300 tracking-tight my-0.5 font-mono">${current.skor}</div>
              <span class="text-[11px] font-bold text-white px-3 py-0.5 rounded-full mt-1 border border-white/20" style="background-color: ${current.badge_color || '#5e6ad2'}">
                ${current.badge}
              </span>
            </div>
          </div>
          <p class="text-xs font-medium text-[#d0d6e0] mt-3 text-center">${current.category_desc}</p>
        </div>

      </div>

      <!-- 4 Dimensions Detailed Breakdown -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
        
        <!-- Dimension 1: Tasks -->
        <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-3">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-[#828fff] bg-[#5e6ad2]/15 px-2 py-0.5 rounded border border-[#5e6ad2]/30">Bobot 30%</span>
              <i data-lucide="check-square" class="w-4 h-4 text-[#8a8f98]"></i>
            </div>
            <h4 class="text-xs font-bold text-white mt-2">Ketepatan Waktu Tugas</h4>
            <div class="text-2xl font-bold text-white mt-1 font-mono">${bd.task_punctuality?.score || 0} <span class="text-xs font-normal text-[#8a8f98]">/ 100</span></div>
            <p class="text-[11px] text-[#8a8f98] mt-1">${bd.task_punctuality?.completed || 0} dari ${bd.task_punctuality?.total_tasks || 0} tugas tuntas tepat waktu</p>
          </div>
          <div class="w-full bg-[#1a1c23] rounded-full h-1.5 overflow-hidden border border-[#23252a]">
            <div class="bg-[#5e6ad2] h-1.5 rounded-full" style="width: ${bd.task_punctuality?.score || 0}%"></div>
          </div>
        </div>

        <!-- Dimension 2: Goals -->
        <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-3">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-purple-400 bg-purple-500/15 px-2 py-0.5 rounded border border-purple-500/30">Bobot 20%</span>
              <i data-lucide="target" class="w-4 h-4 text-[#8a8f98]"></i>
            </div>
            <h4 class="text-xs font-bold text-white mt-2">Progres Target Akademik</h4>
            <div class="text-2xl font-bold text-white mt-1 font-mono">${bd.goal_progress?.score || 0} <span class="text-xs font-normal text-[#8a8f98]">/ 100</span></div>
            <p class="text-[11px] text-[#8a8f98] mt-1">${bd.goal_progress?.total_goals || 0} target capaian aktif tercatat</p>
          </div>
          <div class="w-full bg-[#1a1c23] rounded-full h-1.5 overflow-hidden border border-[#23252a]">
            <div class="bg-purple-500 h-1.5 rounded-full" style="width: ${bd.goal_progress?.score || 0}%"></div>
          </div>
        </div>

        <!-- Dimension 3: Study Timer -->
        <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-3">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30">Bobot 25%</span>
              <i data-lucide="timer" class="w-4 h-4 text-[#8a8f98]"></i>
            </div>
            <h4 class="text-xs font-bold text-white mt-2">Konsistensi Belajar (Timer)</h4>
            <div class="text-2xl font-bold text-white mt-1 font-mono">${bd.study_consistency?.score || 0} <span class="text-xs font-normal text-[#8a8f98]">/ 100</span></div>
            <p class="text-[11px] text-[#8a8f98] mt-1">${bd.study_consistency?.weekly_minutes || 0} menit fokus minggu ini</p>
          </div>
          <div class="w-full bg-[#1a1c23] rounded-full h-1.5 overflow-hidden border border-[#23252a]">
            <div class="bg-emerald-500 h-1.5 rounded-full" style="width: ${bd.study_consistency?.score || 0}%"></div>
          </div>
        </div>

        <!-- Dimension 4: Grades -->
        <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-3">
          <div>
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-semibold uppercase tracking-wider text-amber-400 bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30">Bobot 25%</span>
              <i data-lucide="award" class="w-4 h-4 text-[#8a8f98]"></i>
            </div>
            <h4 class="text-xs font-bold text-white mt-2">Rata-rata Nilai Akademik</h4>
            <div class="text-2xl font-bold text-white mt-1 font-mono">${bd.grade_average?.score || 0} <span class="text-xs font-normal text-[#8a8f98]">/ 100</span></div>
            <p class="text-[11px] text-[#8a8f98] mt-1">${bd.grade_average?.graded_courses || 0} mata kuliah berpenilaian</p>
          </div>
          <div class="w-full bg-[#1a1c23] rounded-full h-1.5 overflow-hidden border border-[#23252a]">
            <div class="bg-amber-500 h-1.5 rounded-full" style="width: ${bd.grade_average?.score || 0}%"></div>
          </div>
        </div>

      </div>

      <!-- Radar Chart & History Table Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        
        <!-- Radar Visualization of 4 Dimensions -->
        <div class="linear-panel rounded-2xl p-6">
          <h4 class="font-bold text-white text-sm mb-1">Radar 4 Dimensi Capaian</h4>
          <p class="text-[11px] text-[#8a8f98] mb-4">Profil kekuatan dan area pertumbuhan akademik</p>
          <div class="h-64 relative">
            <canvas id="chart-radar-aura"></canvas>
          </div>
        </div>

        <!-- Historical Scores Log -->
        <div class="lg:col-span-2 linear-panel rounded-2xl p-6">
          <h4 class="font-bold text-white text-sm mb-3">Riwayat Rekam Aura Score per Periode</h4>
          
          <div class="overflow-x-auto">
            <table class="w-full text-left text-xs">
              <thead>
                <tr class="border-b border-[#23252a] text-[#8a8f98] uppercase font-semibold text-[11px] tracking-wider">
                  <th class="pb-3">Periode Penilaian</th>
                  <th class="pb-3 text-center">Skor Akhir</th>
                  <th class="pb-3 text-center">Kategori Predikat</th>
                  <th class="pb-3 text-right">Tanggal Kalkulasi</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-[#23252a]">
                ${history.length === 0 ? `
                  <tr><td colspan="4" class="py-6 text-center text-[#8a8f98] italic">Belum ada riwayat tercatat</td></tr>
                ` : history.map(h => `
                  <tr class="hover:bg-white/5 transition-colors">
                    <td class="py-3 font-semibold text-white">${h.periode}</td>
                    <td class="py-3 text-center font-bold text-[#828fff] text-sm font-mono">${h.skor}</td>
                    <td class="py-3 text-center">
                      <span class="px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${h.skor >= 85 ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30' : 'bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30'}">
                        ${h.skor >= 90 ? 'Aura Emas' : (h.skor >= 80 ? 'Aura Biru' : (h.skor >= 70 ? 'Aura Hijau' : 'Aura Kuning'))}
                      </span>
                    </td>
                    <td class="py-3 text-right text-[#8a8f98] font-mono">${new Date(h.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    `;

    App.refreshIcons();

    // Render Radar Chart
    this.initRadar(bd);
  },

  initRadar(bd) {
    const ctx = document.getElementById('chart-radar-aura');
    if (!ctx) return;

    if (this.radarChart) this.radarChart.destroy();

    const labels = [
      'Tugas (30%)',
      'Target (20%)',
      'Konsistensi (25%)',
      'Nilai (25%)'
    ];

    const data = [
      bd.task_punctuality?.score || 80,
      bd.goal_progress?.score || 75,
      bd.study_consistency?.score || 80,
      bd.grade_average?.score || 85
    ];

    this.radarChart = new Chart(ctx, {
      type: 'radar',
      data: {
        labels,
        datasets: [{
          label: 'Skor Capaian',
          data,
          backgroundColor: 'rgba(94, 106, 210, 0.25)',
          borderColor: '#5e6ad2',
          pointBackgroundColor: '#828fff',
          pointBorderColor: '#08090c',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#5e6ad2',
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          r: {
            angleLines: { color: '#23252a' },
            grid: { color: '#23252a' },
            pointLabels: { font: { size: 10, weight: '600' }, color: '#ffffff' },
            ticks: { display: false, min: 0, max: 100 }
          }
        }
      }
    });
  },

  async recalculateScore() {
    try {
      const res = await App.api('/aura-score/calculate', {
        method: 'POST',
        body: JSON.stringify({})
      });

      if (res && res.data) {
        App.launchConfetti();
        App.playAudioChime();
        App.toast('Aura Score berhasil dihitung ulang!', 'success');
        this.render();
      }
    } catch (e) {
      // toast shown in api()
    }
  }
};

window.ScoreView = ScoreView;
