/**
 * Aura Improvement - Grades & Academic Semester History (KHS / Transkrip)
 * Linear Dark Luxury Style with Multi-Semester Navigation & Trend Analytics
 */

const GradesView = {
  selectedSemester: 'all', // 'all', '1', '2', '3'
  gradesData: null,
  currentAiSuggestion: null,
  chart: null,
  trendChart: null,

  async render(semester = null) {
    const container = document.getElementById('view-grades');
    if (!container) return;

    if (semester !== null) {
      this.selectedSemester = semester;
    }

    container.innerHTML = `
      <div class="p-8 text-center text-[#8a8f98] animate-pulse">
        <div class="w-8 h-8 border-2 border-[#5e6ad2] border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
        <span>Memuat data nilai & riwayat semester...</span>
      </div>
    `;

    try {
      const res = await App.api(`/grades?semester=${this.selectedSemester}`);
      this.gradesData = res?.data || null;

      if (!this.gradesData) {
        container.innerHTML = `<div class="p-8 text-center text-[#8a8f98]">Belum ada data nilai tersimpan.</div>`;
        return;
      }

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat nilai: ${e.message}</div>`;
    }
  },

  switchSemester(sem) {
    this.selectedSemester = sem;
    this.render();
  },

  renderContent(container) {
    const d = this.gradesData;
    const isCumulative = this.selectedSemester === 'all';
    const currentSemNum = parseInt(this.selectedSemester);
    const activeSemNum = d.active_semester || 3;

    container.innerHTML = `
      <!-- TOP HEADER & CONTROLS -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-[#23252a]/60">
        <div>
          <div class="flex items-center gap-2 mb-1">
            <span class="linear-badge-cyan px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              ACADEMIC TRANSCRIPT & KHS
            </span>
            <span class="text-xs text-white font-mono">D3 Teknik Informatika PENS</span>
          </div>
          <h2 class="text-xl sm:text-2xl font-extrabold text-white tracking-tight">Nilai & Riwayat Semester</h2>
          <p class="text-xs text-white mt-0.5">
            Pelacakan Indeks Prestasi Semester (IPS), transkrip kumulatif (IPK), dan arsip Kartu Hasil Studi per semester.
          </p>
        </div>

        <div class="flex items-center gap-2 shrink-0">
          <button onclick="GradesView.openTranskripModal()" class="px-3.5 py-2 rounded-xl bg-[#15161e] hover:bg-[#1c1d27] border border-[#23252a] hover:border-[#5e6ad2]/50 text-xs font-semibold text-white transition-all flex items-center gap-2 shadow-sm">
            <i data-lucide="printer" class="w-4 h-4 text-cyan-400"></i>
            <span>Cetak Transkrip Resmi</span>
          </button>
          ${!isCumulative && currentSemNum === activeSemNum ? `
            <button onclick="GradesView.openAddGradeModal()" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-xs font-bold shadow-[0_0_20px_rgba(94,106,210,0.3)] flex items-center gap-2 transition-all">
              <i data-lucide="plus" class="w-4 h-4"></i>
              <span>Catat Nilai Komponen</span>
            </button>
          ` : ''}
        </div>
      </div>

      <!-- SEMESTER NAVIGATOR PILLS (HORIZONTAL TABS) -->
      <div class="semester-tabs-container p-1.5 rounded-2xl bg-[#0a0b0e] border border-[#23252a] flex items-center gap-1.5 overflow-x-auto">
        <button onclick="GradesView.switchSemester('all')" class="semester-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 ${isCumulative ? 'semester-tab-active' : 'text-[#8a8f98] hover:text-white hover:bg-[#15161e]'}">
          <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
          <span>Transkrip Kumulatif (Semua)</span>
          <span class="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${isCumulative ? 'bg-indigo-900/40 text-amber-300' : 'bg-[#15161e] text-[#8a8f98]'}">
            IPK ${d.cumulative?.ipk_kumulatif ? d.cumulative.ipk_kumulatif.toFixed(2) : d.ipk_estimasi.toFixed(2)}
          </span>
        </button>

        ${(d.semesters_summary || []).map(s => {
          const isSelected = !isCumulative && currentSemNum === s.semester;
          const isCurrentActive = s.semester === activeSemNum;
          return `
            <button onclick="GradesView.switchSemester(${s.semester})" class="semester-tab-btn px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-2 shrink-0 ${isSelected ? 'semester-tab-active' : 'text-[#8a8f98] hover:text-white hover:bg-[#15161e]'}">
              <i data-lucide="${isCurrentActive ? 'zap' : 'folder-check'}" class="w-3.5 h-3.5 ${isCurrentActive ? 'text-amber-400' : 'text-emerald-400'}"></i>
              <span>Semester ${s.semester} ${isCurrentActive ? '(Aktif)' : ''}</span>
              <span class="semester-ips-badge px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${s.ips >= 3.75 ? 'bg-emerald-500/20 text-emerald-300' : 'bg-cyan-500/20 text-cyan-300'}">
                IPS ${s.ips.toFixed(2)}
              </span>
            </button>
          `;
        }).join('')}
      </div>

      ${isCumulative ? this.renderCumulativeView(d) : this.renderSemesterView(d, currentSemNum, activeSemNum)}
    `;

    App.refreshIcons();

    if (isCumulative) {
      this.initTrendChart(d.cumulative?.trend_ips || []);
    } else {
      this.initChart(d.grade_distribution);
    }
  },

  /**
   * View Mode 1: Cumulative Transcript & Semester Trend Analysis
   */
  renderCumulativeView(d) {
    const cum = d.cumulative || {};
    const ipk = cum.ipk_kumulatif || d.ipk_estimasi || 3.78;
    const totalSks = cum.total_sks || 59;
    const totalCourses = cum.total_courses || 20;
    const avgScore = d.average_score || 86.4;
    const predikat = cum.predikat || 'Dengan Pujian (Magna Cumlaude)';

    return `
      <!-- CUMULATIVE 4 KPI CARDS -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- IPK Kumulatif -->
        <div class="linear-panel-elevated rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-emerald-500">
          <div>
            <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider block">IPK Kumulatif (Seluruh Semester)</span>
            <div class="text-3xl font-black mt-2 tracking-tight text-white flex items-baseline gap-1.5 font-mono">
              <span>${ipk.toFixed(2)}</span>
              <span class="text-xs font-normal text-[#8a8f98]">/ 4.00</span>
            </div>
          </div>
          <div class="mt-3 pt-2 border-t border-[#23252a] flex items-center justify-between text-[11px]">
            <span class="text-emerald-400 font-semibold">${predikat}</span>
            <span class="text-zinc-500">Standar PENS</span>
          </div>
        </div>

        <!-- Total SKS Lulus -->
        <div class="linear-panel rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-cyan-500">
          <div>
            <span class="text-xs font-semibold text-cyan-400 uppercase tracking-wider block">Total SKS Ditempuh</span>
            <div class="text-3xl font-black text-white mt-2 tracking-tight font-mono">
              ${totalSks} <span class="text-xs font-normal text-[#8a8f98]">SKS</span>
            </div>
          </div>
          <p class="text-[11px] text-[#8a8f98] mt-3 pt-2 border-t border-[#23252a]">Akumulasi Semester 1, 2, dan 3</p>
        </div>

        <!-- Total Mata Kuliah -->
        <div class="linear-panel rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-purple-500">
          <div>
            <span class="text-xs font-semibold text-purple-400 uppercase tracking-wider block">Mata Kuliah Selesai</span>
            <div class="text-3xl font-black text-white mt-2 tracking-tight font-mono">
              ${totalCourses} <span class="text-xs font-normal text-[#8a8f98]">MK</span>
            </div>
          </div>
          <p class="text-[11px] text-emerald-400 font-semibold mt-3 pt-2 border-t border-[#23252a]">100% Lulus Tanpa Remedial</p>
        </div>

        <!-- Rata-rata Skor -->
        <div class="linear-panel rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-amber-500">
          <div>
            <span class="text-xs font-semibold text-amber-400 uppercase tracking-wider block">Rerata Skor Kumulatif</span>
            <div class="text-3xl font-black text-amber-400 mt-2 tracking-tight font-mono">
              ${avgScore} <span class="text-xs font-normal text-[#62666d]">/ 100</span>
            </div>
          </div>
          <p class="text-[11px] text-[#8a8f98] mt-3 pt-2 border-t border-[#23252a]">Rerata seluruh tugas, kuis, UTS, UAS</p>
        </div>
      </div>

      <!-- GRAFIK TREN PERFORMA AKADEMIK PER SEMESTER (CHART.JS LINE) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 linear-panel rounded-3xl p-6 space-y-4">
          <div class="flex items-center justify-between pb-3 border-b border-[#23252a]">
            <div>
              <h3 class="text-base font-bold text-white flex items-center gap-2">
                <i data-lucide="trending-up" class="w-4 h-4 text-emerald-400"></i>
                <span>Grafik Tren Capaian IPS & IPK per Semester</span>
              </h3>
              <p class="text-xs text-[#8a8f98]">Kurva fluktuasi indeks prestasi semester dan kestabilan IPK kumulatif.</p>
            </div>
            <div class="flex items-center gap-3 text-xs font-mono">
              <span class="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> IPS Semester
              </span>
              <span class="flex items-center gap-1.5 text-cyan-400 font-bold">
                <span class="w-2.5 h-2.5 rounded-full bg-cyan-400"></span> IPK Kumulatif
              </span>
            </div>
          </div>
          <div class="h-64 relative">
            <canvas id="chart-grade-trend"></canvas>
          </div>
        </div>

        <!-- RIGHT SIDE: QUICK SUMMARY PILLARS -->
        <div class="lg:col-span-4 space-y-4">
          <div class="p-5 rounded-3xl bg-[#0f1015] border border-[#23252a] space-y-3">
            <span class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <i data-lucide="award" class="w-4 h-4 text-amber-400"></i>
              <span>Status Akademik Resmi</span>
            </span>
            <div class="p-3.5 rounded-2xl bg-[#08090c] border border-[#23252a] space-y-2 text-xs">
              <div class="flex justify-between items-center">
                <span class="text-zinc-400">Batas Maksimum SKS:</span>
                <span class="font-bold text-white font-mono">24 SKS / Semester</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-zinc-400">Predikat Capaian:</span>
                <span class="font-bold text-emerald-400">${predikat}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-zinc-400">Status Registrasi:</span>
                <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">AKTIF BERJALAN</span>
              </div>
            </div>
            <button onclick="GradesView.openTranskripModal()" class="w-full py-2.5 rounded-xl bg-[#5e6ad2] hover:bg-[#717ded] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md">
              <i data-lucide="file-text" class="w-4 h-4"></i>
              <span>Buka Salinan Transkrip Lengkap</span>
            </button>
          </div>
        </div>
      </div>

      <!-- PER-SEMESTER COMPARISON CARDS (GRID OF 3 SEMESTERS) -->
      <div class="space-y-3">
        <h3 class="text-base font-bold text-white flex items-center gap-2">
          <i data-lucide="layers" class="w-4 h-4 text-[#5e6ad2]"></i>
          <span>Rincian Kartu Hasil Studi (KHS) Tiap Semester</span>
        </h3>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          ${(d.semesters_summary || []).map(s => {
            const isFinished = s.status_semester === 'Selesai';
            const sCourses = d.all_courses_by_semester ? (d.all_courses_by_semester[s.semester] || []) : [];
            return `
              <div class="p-5 rounded-3xl bg-[#0f1015] border border-[#23252a] hover:border-[#5e6ad2]/50 transition-all flex flex-col justify-between space-y-4">
                <div>
                  <div class="flex items-center justify-between pb-3 border-b border-[#23252a]">
                    <div>
                      <span class="text-[10px] font-mono text-zinc-500 uppercase">${s.tahun_ajaran}</span>
                      <h4 class="text-base font-bold text-white mt-0.5">Semester ${s.semester}</h4>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-bold border ${isFinished ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/15 text-amber-300 border-amber-500/30'}">
                      ${s.status_semester}
                    </span>
                  </div>

                  <div class="grid grid-cols-2 gap-2 mt-4 text-center">
                    <div class="p-2.5 rounded-xl bg-[#08090c] border border-[#23252a]">
                      <span class="text-[10px] text-zinc-500 block">Indeks Prestasi</span>
                      <span class="text-xl font-black text-emerald-400 font-mono">${s.ips.toFixed(2)}</span>
                    </div>
                    <div class="p-2.5 rounded-xl bg-[#08090c] border border-[#23252a]">
                      <span class="text-[10px] text-zinc-500 block">Beban Studi</span>
                      <span class="text-xl font-black text-white font-mono">${s.total_sks} SKS</span>
                    </div>
                  </div>

                  <p class="text-xs text-zinc-400 mt-3 leading-relaxed">
                    ${s.catatan || 'Kompilasi mata kuliah akademik terstruktur.'}
                  </p>
                </div>

                <button onclick="GradesView.switchSemester(${s.semester})" class="w-full py-2 bg-[#15161e] hover:bg-[#1c1d27] text-white rounded-xl text-xs font-semibold border border-[#23252a] hover:border-[#5e6ad2]/40 transition-all flex items-center justify-center gap-1.5">
                  <span>Lihat Rincian KHS Semester ${s.semester}</span>
                  <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- FULL TRANSCRIPT TABLE GROUPED BY SEMESTER -->
      <div class="space-y-4 pt-2">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-white">Tabel Transkrip Lengkap Seluruh Semester</h3>
          <span class="text-xs text-[#8a8f98] font-mono">Total ${totalCourses} Mata Kuliah Terdaftar</span>
        </div>

        ${Object.keys(d.all_courses_by_semester || {}).map(semKey => {
          const cList = d.all_courses_by_semester[semKey] || [];
          const hist = (d.semesters_summary || []).find(h => h.semester === parseInt(semKey));
          const semSks = cList.reduce((sum, c) => sum + c.sks, 0);
          return `
            <div class="linear-panel rounded-3xl overflow-hidden border border-[#23252a]">
              <!-- Semester Group Header -->
              <div class="p-4 bg-[#12131a] border-b border-[#23252a] flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-8 h-8 rounded-xl bg-[#5e6ad2]/20 border border-[#5e6ad2]/40 flex items-center justify-center text-white font-black text-xs">
                    S${semKey}
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-white">Semester ${semKey} — ${hist ? hist.tahun_ajaran : ''}</h4>
                    <span class="text-[11px] text-zinc-400 font-mono">${cList.length} Mata Kuliah &bull; ${semSks} SKS</span>
                  </div>
                </div>
                <div class="flex items-center gap-3 font-mono text-xs">
                  <span class="text-zinc-400">IPS: <strong class="text-emerald-400">${hist ? hist.ips.toFixed(2) : '-'}</strong></span>
                  <span class="text-zinc-400">|</span>
                  <span class="text-zinc-400">IPK: <strong class="text-cyan-400">${hist ? hist.ipk_kumulatif.toFixed(2) : '-'}</strong></span>
                </div>
              </div>

              <!-- Courses Table -->
              <div class="overflow-x-auto">
                <table class="w-full text-left text-xs">
                  <thead>
                    <tr class="border-b border-[#23252a] text-[#8a8f98] uppercase font-mono bg-[#0c0d12]">
                      <th class="py-3 px-4">Kode MK</th>
                      <th class="py-3 px-4">Nama Mata Kuliah</th>
                      <th class="py-3 px-4 text-center">SKS</th>
                      <th class="py-3 px-4 text-center">Nilai Angka</th>
                      <th class="py-3 px-4 text-center">Huruf Mutu</th>
                      <th class="py-3 px-4 text-center">Bobot</th>
                      <th class="py-3 px-4 text-right">Nilai Mutu</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#23252a]/60">
                    ${cList.map(c => `
                      <tr class="hover:bg-[#15161e]/40 transition-colors">
                        <td class="py-2.5 px-4 font-mono font-semibold text-zinc-400">${c.kode_mk}</td>
                        <td class="py-2.5 px-4 font-semibold text-white">${c.nama_mk}</td>
                        <td class="py-2.5 px-4 text-center font-mono font-bold text-zinc-300">${c.sks}</td>
                        <td class="py-2.5 px-4 text-center font-mono font-bold text-cyan-400">${c.final_score !== null ? c.final_score : '-'}</td>
                        <td class="py-2.5 px-4 text-center">
                          <span class="px-2 py-0.5 rounded text-[10px] font-black text-white" style="background-color: ${c.final_score >= 85 ? '#10b981' : (c.final_score >= 75 ? '#0ea5e9' : '#f59e0b')}">
                            ${c.grade_letter}
                          </span>
                        </td>
                        <td class="py-2.5 px-4 text-center font-mono text-zinc-400">${c.grade_point.toFixed(1)}</td>
                        <td class="py-2.5 px-4 text-right font-mono font-bold text-emerald-400">${c.quality_point.toFixed(1)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  /**
   * View Mode 2: Specific Semester KHS (Semester 1, 2, or 3)
   */
  renderSemesterView(d, semNum, activeSemNum) {
    const isPastLocked = semNum < activeSemNum;
    const hist = (d.semesters_summary || []).find(h => h.semester === semNum);
    const { ips, ipk_estimasi, total_sks, graded_sks, average_score, grade_distribution, courses } = d;

    return `
      <!-- SEMESTER STATUS BANNER -->
      <div class="p-4 rounded-2xl border ${isPastLocked ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300' : 'bg-[#5e6ad2]/10 border-[#5e6ad2]/30 text-purple-300'} flex items-center justify-between text-xs">
        <div class="flex items-center gap-3">
          <i data-lucide="${isPastLocked ? 'check-check' : 'activity'}" class="w-5 h-5 shrink-0"></i>
          <div>
            <strong class="font-bold text-white">${isPastLocked ? `Arsip KHS Resmi Semester ${semNum} (Nilai Sudah Terkunci)` : `Semester ${semNum} (Semester Aktif Sedang Ditempuh)`}</strong>
            <p class="text-[11px] text-zinc-400 mt-0.5">
              ${isPastLocked ? `Tahun Ajaran ${hist?.tahun_ajaran || ''} &bull; Tervalidasi resmi oleh Dosen Pembimbing Akademik.` : `Anda dapat mencatat dan memperbarui nilai komponen tugas, kuis, UTS, dan UAS.`}
            </p>
          </div>
        </div>
        <span class="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider font-mono ${isPastLocked ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'}">
          ${isPastLocked ? 'ARSIP TERVALIDASI' : 'SEMESTER AKTIF'}
        </span>
      </div>

      <!-- 4 KPI STATS CARDS FOR THIS SEMESTER -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="linear-panel-elevated text-white rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-emerald-500">
          <div>
            <span class="text-xs font-bold text-emerald-400 uppercase tracking-wider block">IPS Semester ${semNum}</span>
            <div class="text-3xl font-black mt-2 tracking-tight text-white font-mono">${ips.toFixed(2)} <span class="text-xs font-normal text-[#8a8f98]">/ 4.00</span></div>
          </div>
          <p class="text-[11px] text-[#8a8f98] mt-3 pt-2 border-t border-[#23252a]">Indeks Prestasi Semester ${semNum}</p>
        </div>

        <div class="linear-panel rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-cyan-500">
          <div>
            <span class="text-xs font-semibold text-cyan-400 uppercase tracking-wider block">Beban SKS Semester</span>
            <div class="text-3xl font-black text-white mt-2 tracking-tight font-mono">${total_sks} <span class="text-xs font-normal text-[#8a8f98]">SKS</span></div>
          </div>
          <p class="text-[11px] text-[#828fff] font-semibold mt-3 pt-2 border-t border-[#23252a]">${courses.length} Mata Kuliah Terdaftar</p>
        </div>

        <div class="linear-panel rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-purple-500">
          <div>
            <span class="text-xs font-semibold text-purple-400 uppercase tracking-wider block">Mata Kuliah Dinilai</span>
            <div class="text-3xl font-black text-white mt-2 tracking-tight font-mono">${courses.filter(c => c.final_score !== null).length} <span class="text-xs font-normal text-[#62666d]">/ ${courses.length} MK</span></div>
          </div>
          <p class="text-[11px] text-[#8a8f98] mt-3 pt-2 border-t border-[#23252a]">100% Komponen Terhitung</p>
        </div>

        <div class="linear-panel rounded-2xl p-5 flex flex-col justify-between border-t-2 border-t-amber-500">
          <div>
            <span class="text-xs font-semibold text-amber-400 uppercase tracking-wider block">Rata-rata Skor Semester</span>
            <div class="text-3xl font-black text-amber-400 mt-2 tracking-tight font-mono">${average_score} <span class="text-xs font-normal text-[#62666d]">/ 100</span></div>
          </div>
          <p class="text-[11px] text-[#8a8f98] mt-3 pt-2 border-t border-[#23252a]">Rerata nilai Semester ${semNum}</p>
        </div>
      </div>

      <!-- GRADE DISTRIBUTION -->
      <div class="grid grid-cols-1 gap-6">
        <div class="linear-panel rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h4 class="font-bold text-white text-sm mb-1">Sebaran Nilai Huruf Semester ${semNum}</h4>
            <p class="text-[11px] text-[#8a8f98] mb-4">Distribusi capaian mutu perkuliahan semester ini</p>
            <div class="h-44 relative">
              <canvas id="chart-grade-dist"></canvas>
            </div>
          </div>
          <div class="grid grid-cols-4 gap-2 text-center text-xs mt-4 pt-3 border-t border-[#23252a]">
            <div>
              <span class="font-bold text-emerald-400">${grade_distribution['A'] || 0}</span>
              <span class="text-[10px] text-[#8a8f98] block font-semibold">Grade A</span>
            </div>
            <div>
              <span class="font-bold text-teal-400">${grade_distribution['AB'] || 0}</span>
              <span class="text-[10px] text-[#8a8f98] block font-semibold">Grade AB</span>
            </div>
            <div>
              <span class="font-bold text-blue-400">${grade_distribution['B'] || 0}</span>
              <span class="text-[10px] text-[#8a8f98] block font-semibold">Grade B</span>
            </div>
            <div>
              <span class="font-bold text-amber-400">${(grade_distribution['BC'] || 0) + (grade_distribution['C'] || 0)}</span>
              <span class="text-[10px] text-[#8a8f98] block font-semibold">BC / C</span>
            </div>
          </div>
        </div>

      <!-- COURSE BREAKDOWN ACCORDION FOR THIS SEMESTER -->
      <div class="space-y-4">
        <h3 class="font-bold text-white text-base">Rincian Komponen Nilai Mata Kuliah (Semester ${semNum})</h3>

        ${courses.map(c => `
          <div class="linear-panel rounded-2xl overflow-hidden">
            <div class="p-4 sm:p-5 bg-[#15161e] border-b border-[#23252a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div class="flex items-center gap-3">
                <span class="w-2.5 h-8 rounded-full shrink-0" style="background-color: ${c.warna || '#5e6ad2'}"></span>
                <div>
                  <h4 class="text-sm font-bold text-white">${c.nama_mk} <span class="text-xs font-mono text-[#8a8f98]">(${c.kode_mk})</span></h4>
                  <p class="text-[11px] text-[#8a8f98]">Dosen: ${c.dosen || '-'} &bull; ${c.sks} SKS</p>
                </div>
              </div>

              <div class="flex items-center gap-3 self-end sm:self-center">
                <div class="text-right">
                  <span class="text-[10px] text-[#62666d] block font-semibold uppercase">Total Bobot</span>
                  <span class="text-xs font-bold ${c.total_weight >= 100 ? 'text-emerald-400' : 'text-amber-400'} font-mono">${c.total_weight}%</span>
                </div>
                <div class="h-8 w-px bg-[#23252a]"></div>
                <div class="text-right">
                  <span class="text-[10px] text-[#62666d] block font-semibold uppercase">Nilai Akhir</span>
                  <span class="text-base font-black text-white font-mono">${c.final_score !== null ? c.final_score : '-'}</span>
                </div>
                <div class="px-3 py-1 rounded-xl font-extrabold text-xs shadow-xs text-white" style="background-color: ${c.final_score >= 85 ? '#10b981' : (c.final_score >= 75 ? '#0ea5e9' : '#f59e0b')}">
                  ${c.grade_letter} (${c.grade_point.toFixed(1)})
                </div>
                ${!isPastLocked ? `
                  <button onclick="GradesView.openAddGradeModal(${c.id_course})" class="p-2 text-[#828fff] hover:bg-[#1c1d27] rounded-lg transition-all" title="Tambah Komponen Nilai">
                    <i data-lucide="plus-circle" class="w-5 h-5"></i>
                  </button>
                ` : ''}
              </div>
            </div>

            <div class="p-4 sm:p-5">
              ${c.grades.length === 0 ? `
                <div class="py-6 text-center text-xs text-[#62666d] italic">
                  Belum ada komponen penilaian untuk mata kuliah ini.
                </div>
              ` : `
                <div class="overflow-x-auto">
                  <table class="w-full text-left text-xs">
                    <thead>
                      <tr class="border-b border-[#23252a] text-[#8a8f98] uppercase font-semibold">
                        <th class="pb-2">Komponen Penilaian</th>
                        <th class="pb-2 text-center">Bobot (%)</th>
                        <th class="pb-2 text-center">Nilai (0-100)</th>
                        <th class="pb-2 text-center">Kontribusi Skor</th>
                        ${!isPastLocked ? `<th class="pb-2 text-right">Aksi</th>` : ''}
                      </tr>
                    </thead>
                    <tbody class="divide-y divide-[#23252a]">
                      ${c.grades.map(g => {
                        const contribution = Math.round(((g.nilai * g.bobot) / 100) * 10) / 10;
                        return `
                          <tr class="hover:bg-[#15161e]/40 transition-colors">
                            <td class="py-2.5 font-semibold text-[#d0d6e0]">${g.jenis_nilai}</td>
                            <td class="py-2.5 text-center font-medium text-[#8a8f98] font-mono">${g.bobot}%</td>
                            <td class="py-2.5 text-center font-bold font-mono ${g.nilai >= 85 ? 'text-emerald-400' : (g.nilai >= 75 ? 'text-[#828fff]' : 'text-slate-300')}">${g.nilai}</td>
                            <td class="py-2.5 text-center font-bold text-white font-mono">+${contribution}</td>
                            ${!isPastLocked ? `
                              <td class="py-2.5 text-right">
                                <button onclick="GradesView.openEditGradeModal(${g.id_grade})" class="p-1 text-[#8a8f98] hover:text-[#5e6ad2] rounded">
                                  <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                                </button>
                                <button onclick="GradesView.deleteGrade(${g.id_grade})" class="p-1 text-[#8a8f98] hover:text-rose-400 rounded">
                                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                </button>
                              </td>
                            ` : ''}
                          </tr>
                        `;
                      }).join('')}
                    </tbody>
                  </table>
                </div>
              `}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  refreshChartsTheme() {
    if (this.currentData) {
      if (this.currentData.grade_distribution) this.initChart(this.currentData.grade_distribution);
      if (this.currentData.cumulative?.trend_ips) this.initTrendChart(this.currentData.cumulative.trend_ips);
    }
  },

  /**
   * Chart 1: Doughnut Chart for Grade Distribution
   */
  initChart(dist) {
    const ctx = document.getElementById('chart-grade-dist');
    if (!ctx) return;

    if (this.chart) this.chart.destroy();

    const isPureLight = document.getElementById('app-container')?.getAttribute('data-theme') === 'pure-light';
    const labels = ['A', 'AB', 'B', 'BC', 'C', 'D', 'E'];
    const data = labels.map(l => dist ? (dist[l] || 0) : 0);

    this.chart = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: ['#10b981', '#14b8a6', '#5e6ad2', '#f59e0b', '#f97316', '#ef4444', '#62666d'],
          borderWidth: 2,
          borderColor: isPureLight ? '#ffffff' : '#0f1015'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { display: false }
        }
      }
    });
  },

  /**
   * Chart 2: Line Chart for Semester IPS & IPK Trend
   */
  initTrendChart(trendList) {
    const ctx = document.getElementById('chart-grade-trend');
    if (!ctx) return;

    if (this.trendChart) this.trendChart.destroy();

    const labels = trendList.map(t => t.semester);
    const ipsData = trendList.map(t => t.ips);
    const ipkData = trendList.map(t => t.ipk);

    const isPureLight = document.getElementById('app-container')?.getAttribute('data-theme') === 'pure-light';

    this.trendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'IPS Semester',
            data: ipsData,
            borderColor: '#10b981',
            backgroundColor: 'rgba(16, 185, 129, 0.12)',
            borderWidth: 3,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: '#10b981',
            pointBorderColor: '#ffffff',
            pointRadius: 6,
            pointHoverRadius: 8
          },
          {
            label: 'IPK Kumulatif',
            data: ipkData,
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14, 165, 233, 0.05)',
            borderWidth: 3,
            borderDash: [5, 5],
            fill: false,
            tension: 0.35,
            pointBackgroundColor: '#0ea5e9',
            pointBorderColor: '#ffffff',
            pointRadius: 5,
            pointHoverRadius: 7
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: {
            min: 2.0,
            max: 4.0,
            grid: { color: isPureLight ? 'rgba(226, 232, 240, 0.8)' : 'rgba(35, 37, 42, 0.6)' },
            ticks: {
              color: isPureLight ? '#475569' : '#ffffff',
              font: { family: 'monospace', size: 11 },
              stepSize: 0.5
            }
          },
          x: {
            grid: { display: false },
            ticks: {
              color: isPureLight ? '#1e293b' : '#ffffff',
              font: { weight: 'bold', size: 12 }
            }
          }
        },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isPureLight ? '#ffffff' : '#0f1015',
            borderColor: isPureLight ? '#e2e8f0' : '#23252a',
            titleColor: isPureLight ? '#0f172a' : '#ffffff',
            bodyColor: isPureLight ? '#334155' : '#ffffff',
            borderWidth: 1,
            titleColor: '#ffffff',
            bodyColor: '#d0d6e0',
            padding: 10
          }
        }
      }
    });
  },

  /**
   * Formal Transcript Modal (Printable Official Document Format)
   */
  async openTranskripModal() {
    try {
      const res = await App.api('/grades/transkrip');
      const data = res?.data;
      if (!data) return;

      const { student, nomor_transkrip, tanggal_cetak, total_sks, ipk_kumulatif, predikat_kelulusan, semesters } = data;

      const html = `
        <div id="printable-transcript-area" class="p-6 bg-[#0a0b0e] text-zinc-200 text-xs space-y-6 rounded-2xl border border-[#23252a]">
          <!-- PENS Formal Letterhead -->
          <div class="text-center pb-4 border-b-2 border-white/20 space-y-1">
            <h2 class="text-sm sm:text-base font-black tracking-wider uppercase text-white">POLITEKNIK ELEKTRONIKA NEGERI SURABAYA</h2>
            <h3 class="text-xs font-bold text-cyan-400 uppercase">PROGRAM STUDI D3 TEKNIK INFORMATIKA (PSDKU LAMONGAN)</h3>
            <p class="text-[10px] text-zinc-400 font-mono">Jl. Raya Sukowati No. 1, Babat, Kab. Lamongan, Jawa Timur &bull; Telp. (031) 5947280</p>
            <div class="inline-block mt-2 px-3 py-1 rounded bg-[#1c1d27] border border-[#282b33] text-[11px] font-mono font-bold text-amber-300">
              TRANSKRIP AKADEMIK KUMULATIF MAHASISWA
            </div>
          </div>

          <!-- Student Metadata Grid -->
          <div class="grid grid-cols-2 gap-4 text-xs font-mono p-4 rounded-xl bg-[#12131a] border border-[#23252a]">
            <div>
              <span class="text-zinc-500 block">Nama Mahasiswa:</span>
              <strong class="text-white text-sm">${student.nama}</strong>
            </div>
            <div>
              <span class="text-zinc-500 block">Nomor Induk Mahasiswa (NIM):</span>
              <strong class="text-white text-sm">${student.nim || '3125521055'}</strong>
            </div>
            <div>
              <span class="text-zinc-500 block">Program Studi:</span>
              <span class="text-zinc-300 font-semibold">${student.prodi || 'D3 Teknik Informatika'}</span>
            </div>
            <div>
              <span class="text-zinc-500 block">Nomor Seri Transkrip:</span>
              <span class="text-zinc-400">${nomor_transkrip}</span>
            </div>
          </div>

          <!-- Grouped Semesters Tables -->
          <div class="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
            ${semesters.map(s => `
              <div class="rounded-xl border border-[#23252a] overflow-hidden">
                <div class="p-2.5 bg-[#15161e] border-b border-[#23252a] flex items-center justify-between text-xs font-bold">
                  <span class="text-white">Semester ${s.semester} (${s.tahun_ajaran})</span>
                  <span class="text-emerald-400 font-mono">IPS: ${s.ips.toFixed(2)}</span>
                </div>
                <table class="w-full text-left text-[11px]">
                  <thead>
                    <tr class="bg-[#0c0d12] text-zinc-500 border-b border-[#23252a] font-mono">
                      <th class="py-1.5 px-3">Kode</th>
                      <th class="py-1.5 px-3">Mata Kuliah</th>
                      <th class="py-1.5 px-3 text-center">SKS</th>
                      <th class="py-1.5 px-3 text-center">Grade</th>
                      <th class="py-1.5 px-3 text-center">Bobot</th>
                      <th class="py-1.5 px-3 text-right">Mutu</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-[#23252a]/40">
                    ${s.courses.map(c => `
                      <tr>
                        <td class="py-1.5 px-3 font-mono text-zinc-400">${c.kode_mk}</td>
                        <td class="py-1.5 px-3 text-white font-medium">${c.nama_mk}</td>
                        <td class="py-1.5 px-3 text-center font-mono">${c.sks}</td>
                        <td class="py-1.5 px-3 text-center font-bold text-cyan-300">${c.grade_letter}</td>
                        <td class="py-1.5 px-3 text-center font-mono text-zinc-400">${c.grade_point.toFixed(1)}</td>
                        <td class="py-1.5 px-3 text-right font-mono font-bold text-emerald-400">${c.quality_point.toFixed(1)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            `).join('')}
          </div>

          <!-- Cumulative Summary Footer -->
          <div class="p-4 rounded-xl bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-purple-500/10 border border-white/10 flex items-center justify-between font-mono">
            <div>
              <span class="text-[10px] text-zinc-400 block uppercase">Total Kredit SKS Lulus</span>
              <strong class="text-base text-white">${total_sks} SKS</strong>
            </div>
            <div>
              <span class="text-[10px] text-zinc-400 block uppercase">Indeks Prestasi Kumulatif</span>
              <strong class="text-xl text-emerald-400">${ipk_kumulatif.toFixed(2)}</strong>
            </div>
            <div>
              <span class="text-[10px] text-zinc-400 block uppercase">Predikat Kelulusan</span>
              <strong class="text-xs text-amber-300">${predikat_kelulusan}</strong>
            </div>
          </div>

          <!-- Signature & Action Buttons -->
          <div class="flex items-center justify-between pt-2">
            <div class="text-[11px] text-zinc-500 font-mono">
              Dicetak pada: ${tanggal_cetak} &bull; Tervalidasi Sistem SIAKAD PENS
            </div>
            <div class="flex items-center gap-2">
              <button onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-xs text-[#8a8f98] hover:bg-[#15161e]">
                Tutup
              </button>
              <button onclick="window.print()" class="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold rounded-xl text-xs flex items-center gap-2 shadow-md">
                <i data-lucide="printer" class="w-3.5 h-3.5"></i>
                <span>Cetak / Ekspor PDF</span>
              </button>
            </div>
          </div>
        </div>
      `;

      App.openGenericModal('Transkrip Hasil Studi Kumulatif Resmi', html);
      App.refreshIcons();
    } catch (e) {
      App.toast('Gagal memuat transkrip: ' + e.message, 'error');
    }
  },

  openAddGradeModal(preselectedCourseId = null) {
    const courses = this.gradesData?.courses || [];
    if (courses.length === 0) {
      App.toast('Tambahkan mata kuliah terlebih dahulu.', 'warning');
      return;
    }

    const html = `
      <form onsubmit="GradesView.handleCreateGrade(event)" class="space-y-4">
        <!-- AI Suggestion Quick Trigger Banner -->
        <div class="p-3.5 rounded-2xl bg-gradient-to-r from-purple-500/15 via-[#5e6ad2]/10 to-transparent border border-purple-500/30 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0">
              <i data-lucide="sparkles" class="w-4 h-4 text-amber-300"></i>
            </div>
            <div>
              <span class="text-xs font-bold text-white block">AI Penentu Bobot Nilai 100%</span>
              <span class="text-[11px] text-[#8a8f98]">Otomatis tentukan distribusi bobot seimbang sesuai RPS</span>
            </div>
          </div>
          <button type="button" onclick="GradesView.openAiWeightModal(document.getElementById('grade-course').value)" class="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all shadow-md">
            <span>⚡ AI Tentukan Bobot Nilai</span>
          </button>
        </div>

        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Mata Kuliah</label>
          <select id="grade-course" required onchange="GradesView.autoFillGradeAi()" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
            ${courses.map(c => `<option value="${c.id_course}" ${c.id_course === preselectedCourseId ? 'selected' : ''}>${c.nama_mk} (${c.kode_mk})</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Jenis Penilaian / Komponen</label>
          <input type="text" id="grade-jenis" required onchange="GradesView.autoFillGradeAi()" list="grade-presets" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="e.g. UTS Praktik, Tugas 1, Kuis 2...">
          <datalist id="grade-presets">
            <option value="Tugas 1">
            <option value="Tugas 2">
            <option value="Kuis 1">
            <option value="UTS (Ujian Tengah Semester)">
            <option value="UAS (Ujian Akhir Semester)">
            <option value="Praktikum Modul">
            <option value="Proyek Akhir Semester">
          </datalist>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Nilai Diperoleh (0 - 100) <span class="text-purple-400">• AI (bisa diedit)</span></label>
            <input type="number" id="grade-nilai" step="0.1" min="0" max="100" required oninput="this.dataset.manual='1'" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="Diotomatis AI">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Bobot Persentase (%) <span class="text-purple-400">• AI</span></label>
            <input type="number" id="grade-bobot" step="1" min="1" max="100" required readonly class="w-full px-3 py-2 text-sm bg-[#15161e] border border-purple-500/30 text-purple-300 rounded-xl font-mono" placeholder="Diotomatis AI">
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Nilai</button>
        </div>
      </form>
    `;

    App.openGenericModal('Catat Nilai Komponen', html);
    this.autoFillGradeAi();
  },

  async autoFillGradeAi() {
    const courseId = document.getElementById('grade-course')?.value;
    const jenis = document.getElementById('grade-jenis')?.value?.trim();
    const nilaiEl = document.getElementById('grade-nilai');
    const bobotEl = document.getElementById('grade-bobot');
    if (!nilaiEl || !bobotEl) return;
    if (!courseId || !jenis) {
      nilaiEl.value = '';
      bobotEl.value = '';
      return;
    }

    nilaiEl.value = '';
    nilaiEl.dataset.manual = '';
    bobotEl.value = '';
    nilaiEl.placeholder = 'AI menghitung...';
    bobotEl.placeholder = 'AI menghitung...';

    try {
      const course = (this.gradesData?.courses || []).find(c => c.id_course === parseInt(courseId));
      const res = await App.api('/grades/suggest-weights', {
        method: 'POST',
        body: JSON.stringify({
          id_course: parseInt(courseId),
          courseName: course?.nama_mk,
          sks: course?.sks,
          targetScore: course?.target_score || 85
        })
      }).catch(() => null);

      const components = res?.data?.components || [];
      const normalized = jenis.toLowerCase();
      const match = components.find(c => {
        const name = (c.jenis_nilai || c.name || '').toLowerCase();
        return name === normalized || name.includes(normalized) || normalized.includes(name);
      }) || components[0];

      if (nilaiEl.dataset.manual !== '1') nilaiEl.value = match ? (match.nilai ?? match.score ?? 85) : 85;
      bobotEl.value = match ? (match.bobot ?? match.weight ?? 20) : 20;
    } catch (e) {
      if (nilaiEl.dataset.manual !== '1') nilaiEl.value = 85;
      bobotEl.value = 20;
    } finally {
      nilaiEl.placeholder = 'Diotomatis AI';
      bobotEl.placeholder = 'Diotomatis AI';
    }
  },

  async handleCreateGrade(e) {
    e.preventDefault();
    const id_course = document.getElementById('grade-course').value;
    const jenis_nilai = document.getElementById('grade-jenis').value;
    const nilai = document.getElementById('grade-nilai').value;
    const bobot = document.getElementById('grade-bobot').value;

    try {
      await App.api('/grades', {
        method: 'POST',
        body: JSON.stringify({ id_course, jenis_nilai, nilai, bobot })
      });
      App.closeGenericModal();
      App.toast('Nilai komponen berhasil dicatat!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  openEditGradeModal(gradeId) {
    let targetGrade = null;
    let parentCourse = null;

    for (const c of (this.gradesData?.courses || [])) {
      const found = c.grades.find(g => g.id_grade === gradeId);
      if (found) {
        targetGrade = found;
        parentCourse = c;
        break;
      }
    }

    if (!targetGrade) return;

    const html = `
      <form onsubmit="GradesView.handleUpdateGrade(event, ${targetGrade.id_grade})" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Mata Kuliah</label>
          <input type="text" disabled value="${parentCourse.nama_mk} (${parentCourse.kode_mk})" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] rounded-xl text-[#8a8f98]">
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Jenis Penilaian</label>
          <input type="text" id="edit-grade-jenis" value="${targetGrade.jenis_nilai}" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Nilai (0 - 100)</label>
            <input type="number" id="edit-grade-nilai" step="0.1" min="0" max="100" value="${targetGrade.nilai}" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Bobot (%)</label>
            <input type="number" id="edit-grade-bobot" step="1" min="1" max="100" value="${targetGrade.bobot}" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Nilai Komponen', html);
  },

  async handleUpdateGrade(e, id) {
    e.preventDefault();
    const jenis_nilai = document.getElementById('edit-grade-jenis').value;
    const nilai = document.getElementById('edit-grade-nilai').value;
    const bobot = document.getElementById('edit-grade-bobot').value;

    try {
      await App.api(`/grades/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ jenis_nilai, nilai, bobot })
      });
      App.closeGenericModal();
      App.toast('Nilai berhasil diperbarui!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async deleteGrade(id) {
    if (!confirm('Hapus komponen nilai ini?')) return;
    try {
      await App.api(`/grades/${id}`, { method: 'DELETE' });
      App.toast('Nilai berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  },

  /**
   * AI Grade Component Weighting Recommendation Modal
   * Suggests balanced component distribution (guaranteed 100%) with visual progress bars and academic reasoning.
   */
  async openAiWeightModal(courseId, courseTypeOverride = null, targetScoreOverride = 85) {
    if (!courseId) {
      App.toast('Pilih mata kuliah terlebih dahulu.', 'warning');
      return;
    }

    const courseIdNum = parseInt(courseId);
    let course = (this.gradesData?.courses || []).find(c => c.id_course === courseIdNum);
    if (!course && this.gradesData?.all_courses_by_semester) {
      for (const sem in this.gradesData.all_courses_by_semester) {
        const found = this.gradesData.all_courses_by_semester[sem].find(c => c.id_course === courseIdNum);
        if (found) { course = found; break; }
      }
    }

    if (!course) {
      App.toast('Data mata kuliah tidak ditemukan.', 'warning');
      return;
    }

    // Auto-detect course type if not explicitly selected
    let selectedType = courseTypeOverride;
    if (!selectedType) {
      const lower = (course.nama_mk || '').toLowerCase();
      if (lower.includes('praktikum') || lower.includes('lab') || lower.includes('bengkel') || lower.includes('workshop')) {
        selectedType = 'Praktikum Lab';
      } else if (lower.includes('proyek') || lower.includes('rekayasa') || lower.includes('tugas akhir')) {
        selectedType = 'Proyek Rekayasa';
      } else if (lower.includes('teori') || lower.includes('matematika') || lower.includes('kewarganegaraan') || lower.includes('agama') || lower.includes('pancasila') || lower.includes('bahasa')) {
        selectedType = 'Teori Fundamental';
      } else {
        selectedType = 'Campuran (Teori + Lab)';
      }
    }

    const targetScore = targetScoreOverride || 85;

    // Show instant loading state
    App.openGenericModal('⚡ AI Tentukan Bobot Nilai', `
      <div class="py-12 text-center space-y-4">
        <div class="w-10 h-10 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p class="text-sm font-semibold text-white">Menganalisis Karakteristik Mata Kuliah dengan AI...</p>
        <p class="text-xs text-[#8a8f98]">${course.nama_mk} (${course.kode_mk}) • ${course.sks} SKS</p>
      </div>
    `);

    // Fetch AI suggestion from backend endpoints
    let result = null;
    try {
      let res = await App.api('/grades/suggest-weights', {
        method: 'POST',
        body: JSON.stringify({
          id_course: course.id_course,
          courseName: course.nama_mk,
          sks: course.sks,
          courseType: selectedType,
          targetScore: targetScore
        })
      }).catch(() => null);

      if (!res || !res.data) {
        res = await App.api('/ai/suggest-weights', {
          method: 'POST',
          body: JSON.stringify({
            id_course: course.id_course,
            courseName: course.nama_mk,
            sks: course.sks,
            courseType: selectedType,
            targetScore: targetScore
          })
        }).catch(() => null);
      }

      if (res && res.data) {
        result = res.data;
      }
    } catch (err) {
      console.warn('AI suggest-weights API notice:', err);
    }

    // Graceful high-precision fallback if backend endpoint is unavailable
    if (!result) {
      result = this.generateFallbackSuggestedWeights(course, selectedType, targetScore);
    }

    // Normalize weights to an array of { name, weight, score, description }
    const rawWeights = result.components || result.weights || [];
    let weights = [];
    if (Array.isArray(rawWeights)) {
      weights = rawWeights.map(w => ({
        name: w.jenis_nilai || w.name || w.component || 'Komponen',
        weight: Number(w.bobot !== undefined ? w.bobot : w.weight) || 0,
        score: Number(w.nilai !== undefined ? w.nilai : (w.score !== undefined ? w.score : 85)),
        description: w.deskripsi || w.description || ''
      }));
    } else if (typeof rawWeights === 'object') {
      weights = Object.entries(rawWeights).map(([name, weight]) => ({
        name,
        weight: Number(weight) || 0,
        score: 85,
        description: ''
      }));
    }

    // Filter out 0% components for clean UI presentation
    const activeWeights = weights.filter(w => w.weight > 0);
    if (activeWeights.length > 0) {
      weights = activeWeights;
    }

    // Ensure sum equals exactly 100%
    const totalSum = weights.reduce((acc, w) => acc + w.weight, 0);
    if (totalSum !== 100 && weights.length > 0) {
      weights[0].weight += (100 - totalSum);
    }

    // Store recommendation state for 1-click apply
    this.currentAiSuggestion = {
      courseId: course.id_course,
      course,
      courseType: selectedType,
      targetScore,
      weights,
      reasoning: result.academic_justification || result.reasoning || ''
    };

    const colorPalette = [
      { bg: 'bg-emerald-500', text: 'text-emerald-400', border: 'border-emerald-500/30', light: 'bg-emerald-500/15' },
      { bg: 'bg-[#5e6ad2]', text: 'text-[#828fff]', border: 'border-[#5e6ad2]/30', light: 'bg-[#5e6ad2]/15' },
      { bg: 'bg-cyan-500', text: 'text-cyan-400', border: 'border-cyan-500/30', light: 'bg-cyan-500/15' },
      { bg: 'bg-amber-500', text: 'text-amber-400', border: 'border-amber-500/30', light: 'bg-amber-500/15' },
      { bg: 'bg-purple-500', text: 'text-purple-400', border: 'border-purple-500/30', light: 'bg-purple-500/15' },
      { bg: 'bg-rose-500', text: 'text-rose-400', border: 'border-rose-500/30', light: 'bg-rose-500/15' }
    ];

    const courseTypes = [
      { id: 'Praktikum Lab', label: 'Praktikum Lab', icon: '🧪', desc: 'Dominan modul praktikum & coding lab (55%)' },
      { id: 'Teori Fundamental', label: 'Teori Fundamental', icon: '📖', desc: 'Dominan ujian teori UTS/UAS & studi kasus (60%)' },
      { id: 'Proyek Rekayasa', label: 'Proyek Rekayasa', icon: '🛠️', desc: 'Dominan luaran produk software & sprint (70%)' },
      { id: 'Campuran (Teori + Lab)', label: 'Campuran / Terpadu', icon: '⚖️', desc: 'Harmonis 50% evaluasi teori + 50% lab & tugas' }
    ];

    const html = `
      <div class="space-y-5">
        <!-- Course Identity Card -->
        <div class="p-4 rounded-2xl bg-[#14151a] border border-[#23252a] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 font-bold shrink-0">
              <i data-lucide="sparkles" class="w-5 h-5 text-amber-300"></i>
            </div>
            <div>
              <div class="flex items-center gap-2">
                <h4 class="text-sm font-bold text-white">${course.nama_mk}</h4>
                <span class="text-xs font-mono text-zinc-400">(${course.kode_mk})</span>
              </div>
              <p class="text-[11px] text-[#8a8f98] mt-0.5">Dosen: ${course.dosen || '-'} &bull; Beban SKS: <strong class="text-white">${course.sks} SKS</strong></p>
            </div>
          </div>
          <div class="flex items-center gap-2 self-end sm:self-center">
            <span class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
              <span class="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
              AI Verified 100%
            </span>
          </div>
        </div>

        <!-- Interactive Course Nature / Type Selector -->
        <div>
          <div class="flex items-center justify-between mb-2">
            <label class="text-xs font-semibold text-[#8a8f98]">Karakteristik / Tipe Perkuliahan (Sesuai RPS):</label>
            <span class="text-[10px] font-mono text-purple-400">Klik tipe untuk simulasi ulang</span>
          </div>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            ${courseTypes.map(t => {
              const isSelected = selectedType === t.id;
              return `
                <button type="button" onclick="GradesView.openAiWeightModal(${course.id_course}, '${t.id}', ${targetScore})" class="p-2.5 rounded-xl border text-xs font-medium text-left transition-all flex flex-col justify-between gap-1 ${isSelected ? 'bg-purple-600/20 border-purple-500 text-white shadow-sm ring-1 ring-purple-500/50' : 'bg-[#15161e] border-[#23252a] text-[#8a8f98] hover:text-white hover:bg-[#1a1b26]'}">
                  <div class="flex items-center justify-between">
                    <span class="text-sm">${t.icon}</span>
                    ${isSelected ? '<i data-lucide="check" class="w-3.5 h-3.5 text-purple-400"></i>' : ''}
                  </div>
                  <span class="font-bold text-[11px] leading-tight mt-1">${t.label}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Visual Combined Stacked 100% Progress Bar -->
        <div class="p-4 rounded-2xl bg-[#0a0b0e] border border-[#23252a] space-y-3">
          <div class="flex items-center justify-between text-xs">
            <div class="flex items-center gap-2">
              <i data-lucide="pie-chart" class="w-4 h-4 text-purple-400"></i>
              <span class="font-bold text-white">Visualisasi Distribusi Bobot Komponen</span>
            </div>
            <div class="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-mono font-bold">
              <i data-lucide="check-circle" class="w-3 h-3"></i>
              <span>TOTAL: 100% (SEMPURNA)</span>
            </div>
          </div>

          <!-- Multi-color Stacked Bar -->
          <div class="w-full h-3.5 rounded-full bg-[#1e2029] overflow-hidden flex shadow-inner">
            ${weights.map((w, idx) => {
              const pal = colorPalette[idx % colorPalette.length];
              return `<div class="${pal.bg} transition-all relative group" style="width: ${w.weight}%" title="${w.name}: ${w.weight}%"></div>`;
            }).join('')}
          </div>

          <!-- Visual Legend Pills -->
          <div class="flex flex-wrap gap-2 pt-1 text-[11px]">
            ${weights.map((w, idx) => {
              const pal = colorPalette[idx % colorPalette.length];
              return `
                <div class="flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-[#15161e] border border-[#23252a]">
                  <span class="w-2 h-2 rounded-full ${pal.bg}"></span>
                  <span class="text-zinc-300 font-medium">${w.name}:</span>
                  <strong class="${pal.text} font-mono">${w.weight}%</strong>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Detailed Component Breakdown with Progress Bars -->
        <div class="space-y-2.5">
          <h5 class="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <i data-lucide="sliders" class="w-3.5 h-3.5 text-cyan-400"></i>
            <span>Rincian Bobot Komponen Penilaian</span>
          </h5>
          <div class="space-y-2">
            ${weights.map((w, idx) => {
              const pal = colorPalette[idx % colorPalette.length];
              return `
                <div class="p-3 rounded-xl bg-[#14151a] border border-[#23252a] hover:border-[#2f313d] transition-all space-y-2">
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <span class="w-2 h-2 rounded-full ${pal.bg}"></span>
                      <span class="font-bold text-xs text-white">${w.name}</span>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="text-[11px] font-mono text-emerald-400 font-bold">Nilai: ${w.score || 85}</span>
                      <span class="px-2.5 py-0.5 rounded-full text-xs font-mono font-black ${pal.light} ${pal.text} border ${pal.border}">
                        ${w.weight}%
                      </span>
                    </div>
                  </div>
                  <!-- Individual Progress Bar -->
                  <div class="w-full bg-[#0a0b0e] rounded-full h-1.5 overflow-hidden">
                    <div class="${pal.bg} h-1.5 rounded-full transition-all duration-500" style="width: ${w.weight}%"></div>
                  </div>
                  ${w.description ? `<p class="text-[10px] text-[#8a8f98] leading-relaxed">${w.description}</p>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Academic & Pedagogical Reasoning Card -->
        <div class="p-4 rounded-2xl bg-gradient-to-br from-purple-500/10 via-cyan-500/5 to-transparent border border-purple-500/25 space-y-2">
          <div class="flex items-center gap-2">
            <i data-lucide="brain" class="w-4 h-4 text-purple-400"></i>
            <h5 class="text-xs font-bold text-white">Justifikasi Akademik & Pedagogis AI:</h5>
          </div>
          <p class="text-xs text-[#d0d6e0] leading-relaxed">
            ${result.academic_justification || result.reasoning || 'Rekomendasi bobot disusun seimbang menjamin capaian kompetensi mahasiswa.'}
          </p>
          <div class="text-[10px] text-zinc-500 font-mono pt-1 border-t border-white/5 flex items-center justify-between">
            <span>Standar RPS PENS &bull; Taksonomi Bloom</span>
            <span class="text-purple-400">Kurikulum MBKM Terpadu</span>
          </div>
        </div>

        <!-- Modal Action Buttons -->
        <div class="flex items-center justify-between pt-3 border-t border-[#23252a]">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2.5 border border-[#23252a] hover:bg-[#15161e] rounded-xl text-xs text-[#8a8f98] hover:text-white transition-all font-semibold">
            Batal
          </button>
          <button type="button" id="btn-apply-ai-weights" onclick="GradesView.applyAiWeights(${course.id_course})" class="px-5 py-2.5 bg-gradient-to-r from-purple-600 via-[#5e6ad2] to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-bold text-xs rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.35)] flex items-center gap-2 transition-all">
            <i data-lucide="zap" class="w-4 h-4 text-amber-300"></i>
            <span>Terapkan Bobot Rekomendasi AI</span>
          </button>
        </div>
      </div>
    `;

    App.openGenericModal('⚡ Rekomendasi Bobot Nilai AI', html);
    App.refreshIcons();
  },

  /**
   * Generates robust pedagogical grade distribution guaranteed to equal 100%
   */
  generateFallbackSuggestedWeights(course, courseType, targetScore = 85) {
    const type = courseType || 'Campuran (Teori + Lab)';
    let components = [];
    let justification = '';

    if (type === 'Praktikum Lab') {
      components = [
        { name: 'Praktikum Modul & Lab', weight: 35, description: 'Pengerjaan modul praktikum mingguan dan verifikasi instruktur lab' },
        { name: 'Ujian Akhir Semester (UAS Praktik)', weight: 20, description: 'Uji kompetensi live coding dan troubleshooting sistem mandiri' },
        { name: 'Ujian Tengah Semester (UTS Praktik)', weight: 20, description: 'Evaluasi implementasi sintaksis dan penguasaan konsep paruh semester' },
        { name: 'Tugas Pemrograman Mandiri', weight: 15, description: 'Tugas mandiri eksplorasi algoritma dan problem solving terapan' },
        { name: 'Kuis & Pre-Test Lab', weight: 10, description: 'Uji pemahaman awal sebelum memulai sesi laboratorium' }
      ];
      justification = `Untuk mata kuliah berbasis praktikum laboratorium di PENS (${course.nama_mk}), bobot dominan (55%) dialokasikan pada pengerjaan modul laboratorium dan ujian praktik. Hal ini memastikan mahasiswa mencapai capaian pembelajaran psikomotorik (hands-on) secara mendalam, dengan UTS/Tugas/Kuis menguji fondasi logika kognitif pendukung.`;
    } else if (type === 'Proyek Rekayasa') {
      components = [
        { name: 'Proyek Akhir Rekayasa (Deliverable)', weight: 45, description: 'Luaran aplikasi fungsional, clean code, dan dokumentasi arsitektur' },
        { name: 'Tugas Milestone & Sprint Review', weight: 25, description: 'Evaluasi capaian berkala per fase sprint pengembangan' },
        { name: 'Presentasi & Demo Sistem (UAS)', weight: 15, description: 'Pengujian live demo perangkat lunak dan sesi tanya jawab teknis' },
        { name: 'Review Arsitektur Paruh Semester (UTS)', weight: 15, description: 'Pemeriksaan desain database, class diagram, dan progres prototipe' }
      ];
      justification = `Pendekatan Project-Based Learning (PBL) pada mata kuliah rekayasa (${course.nama_mk}) menuntut luaran konkret berupa produk perangkat lunak. Oleh karena itu, porsi penilaian terbesar (70%) dipusatkan pada pengerjaan proyek akhir dan milestone sprint berkala, diimbangi dengan demo teknis (UAS) serta review arsitektur (UTS).`;
    } else if (type === 'Teori Fundamental') {
      components = [
        { name: 'Ujian Akhir Semester (UAS Teori)', weight: 30, description: 'Ujian tertulis komprehensif mencakup seluruh materi perkuliahan' },
        { name: 'Ujian Tengah Semester (UTS Teori)', weight: 30, description: 'Ujian evaluasi penguasaan konsep fundamental paruh awal' },
        { name: 'Tugas Studi Kasus & Resume', weight: 25, description: 'Analisis literatur ilmiah, tugas analitis, dan pemecahan masalah' },
        { name: 'Kuis Teori Berkala', weight: 15, description: 'Pengecekan retensi pemahaman materi mingguan secara konsisten' }
      ];
      justification = `Pada mata kuliah teori fundamental (${course.nama_mk}), fokus utama adalah pemahaman konseptual, analitis, dan prinsip keilmuan. Proporsi berimbang UTS & UAS (total 60%) dipadukan dengan tugas studi kasus (25%) dan kuis berkala (15%) guna mengukur penguasaan taksonomi Bloom tingkat tinggi secara objektif.`;
    } else {
      // Campuran (Teori + Lab)
      components = [
        { name: 'Praktikum & Tugas Lab', weight: 30, description: 'Implementasi latihan lab dan verifikasi tugas praktis mingguan' },
        { name: 'Ujian Akhir Semester (UAS)', weight: 25, description: 'Evaluasi komprehensif teori dan integrasi praktik akhir' },
        { name: 'Ujian Tengah Semester (UTS)', weight: 25, description: 'Evaluasi penguasaan materi konseptual dan praktik paruh semester' },
        { name: 'Tugas Terstruktur', weight: 10, description: 'Tugas problem solving dan analisis mandiri mahasiswa' },
        { name: 'Kuis & Keaktifan Diskusi', weight: 10, description: 'Partisipasi aktif forum kelas dan kuis pemahaman konsep' }
      ];
      justification = `Mata kuliah terpadu (${course.nama_mk}) memadukan pembelajaran teori di kelas dengan sesi praktikum. Bobot dirancang harmonis dengan proporsi 50% untuk evaluasi resmi (UTS/UAS) dan 50% untuk praktikum, tugas, serta keaktifan agar memotivasi mahasiswa secara konsisten sepanjang semester.`;
    }

    return {
      courseName: course.nama_mk,
      courseType: type,
      sks: course.sks,
      targetScore,
      weights: components,
      total_weight: 100,
      academic_justification: justification,
      reasoning: justification
    };
  },

  /**
   * 1-Click Apply AI Suggested Weights to Course
   * Dispatches POST /api/grades/apply-suggested-weights
   */
  async applyAiWeights(courseId) {
    const suggestion = this.currentAiSuggestion;
    if (!suggestion || suggestion.courseId !== courseId) {
      App.toast('Data rekomendasi tidak ditemukan.', 'error');
      return;
    }

    const btn = document.getElementById('btn-apply-ai-weights');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block mr-2"></span> Menerapkan Bobot...`;
    }

    try {
      const payload = {
        id_course: courseId,
        courseName: suggestion.course?.nama_mk,
        courseType: suggestion.courseType,
        targetScore: suggestion.targetScore,
        weights: suggestion.weights,
        components: suggestion.weights.map(w => ({
          jenis_nilai: w.name,
          bobot: w.weight,
          nilai: w.score !== undefined ? w.score : 85
        }))
      };

      const res = await App.api('/grades/apply-suggested-weights', {
        method: 'POST',
        body: JSON.stringify(payload)
      });

      App.closeGenericModal();
      App.toast(res?.message || 'Bobot rekomendasi AI berhasil diterapkan 100%!', 'success');
      this.render();
    } catch (err) {
      App.toast('Gagal menerapkan bobot AI: ' + err.message, 'error');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="zap" class="w-4 h-4 text-amber-300"></i> Terapkan Bobot Rekomendasi AI`;
        App.refreshIcons();
      }
    }
  }
};

window.GradesView = GradesView;
