/**
 * Aura Improvement - Focus Timer (Linear Dark Design System)
 */

const TimerView = {
  courses: [],
  sessionsData: null,

  // Timer State
  timerInterval: null,
  totalSeconds: 25 * 60,
  secondsLeft: 25 * 60,
  isRunning: false,
  isPaused: false,
  selectedMinutes: 25,
  selectedMode: 'focus',
  selectedCourseId: '',
  sessionNotes: '',
  elapsedMinutesThisSession: 0,

  async render() {
    const container = document.getElementById('view-timer');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Memuat Focus Timer...</div>`;

    try {
      const [coursesRes, sessionsRes] = await Promise.all([
        App.api('/courses'),
        App.api('/timer/sessions')
      ]);

      this.courses = coursesRes?.data || [];
      this.sessionsData = sessionsRes?.data || { total_hours: 0, total_minutes: 0, total_sessions: 0, sessions: [] };

      if (!this.selectedCourseId && this.courses.length > 0) {
        this.selectedCourseId = this.courses[0].id_course;
      }

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat timer</div>`;
    }
  },

  renderContent(container) {
    const min = Math.floor(this.secondsLeft / 60);
    const sec = this.secondsLeft % 60;
    const timeFormatted = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

    // SVG stroke calculations (radius: 90, circumference = 2 * PI * 90 = 565.48)
    const circumference = 565.48;
    const progress = 1 - (this.secondsLeft / this.totalSeconds);
    const strokeDashoffset = circumference * (1 - progress);

    const sData = this.sessionsData;

    container.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <!-- LEFT 2 COLS: The Interactive Pomodoro Timer -->
        <div class="lg:col-span-2 space-y-6">
          
          <div class="linear-panel-elevated rounded-3xl p-6 sm:p-10 flex flex-col items-center justify-center text-center relative overflow-hidden">
            <!-- Subtle Radial Glow -->
            <div class="absolute inset-0 bg-radial from-[#5e6ad2]/10 via-transparent to-transparent pointer-events-none"></div>

            <!-- Pilihan Durasi Belajar Mahasigma -->
            <div class="w-full max-w-lg mb-6 relative z-10">
              <div class="flex items-center justify-between text-[11px] font-bold text-[#8a8f98] uppercase tracking-wider mb-2 px-1">
                <span class="flex items-center gap-1.5 text-white">
                  <i data-lucide="timer" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
                  <span>Pilihan Durasi Belajar</span>
                </span>
                <span class="text-[10px] text-[#828fff] font-mono lowercase">target: ${this.selectedMinutes} menit</span>
              </div>

              <div class="flex flex-wrap sm:flex-nowrap items-center justify-center sm:justify-between gap-1.5 p-1.5 bg-[#0a0b0e] rounded-2xl border border-[#23252a]">
                <button onclick="TimerView.setDuration(15)" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${this.selectedMinutes === 15 ? 'bg-[#5e6ad2] text-white shadow-md shadow-[#5e6ad2]/20' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">
                  15m
                </button>
                <button onclick="TimerView.setDuration(25)" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${this.selectedMinutes === 25 ? 'bg-[#5e6ad2] text-white shadow-md shadow-[#5e6ad2]/20' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">
                  25m
                </button>
                <button onclick="TimerView.setDuration(45)" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${this.selectedMinutes === 45 ? 'bg-[#5e6ad2] text-white shadow-md shadow-[#5e6ad2]/20' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">
                  45m
                </button>
                <button onclick="TimerView.setDuration(60)" class="px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${this.selectedMinutes === 60 ? 'bg-[#5e6ad2] text-white shadow-md shadow-[#5e6ad2]/20' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">
                  60m
                </button>

                <!-- Input Durasi Bebas (Custom Menit) untuk Mahasigma -->
                <div class="flex items-center gap-1 pl-2 border-l border-[#23252a] shrink-0">
                  <input type="number" id="input-custom-minutes" min="1" max="360" placeholder="Menit" 
                    value="${![15, 25, 45, 60].includes(this.selectedMinutes) ? this.selectedMinutes : ''}"
                    class="w-16 px-2 py-1 text-xs bg-[#15161e] border border-[#23252a] text-white rounded-lg text-center font-bold focus:border-[#5e6ad2] outline-none"
                    title="Ketik jumlah menit yang diinginkan"
                    onkeydown="if(event.key==='Enter'){event.preventDefault(); TimerView.applyCustomMinutes();}"
                  >
                  <span class="text-[11px] text-[#8a8f98]">m</span>
                  <button onclick="TimerView.applyCustomMinutes()" class="px-3 py-1 bg-[#1c1d27] hover:bg-[#5e6ad2] text-[#d0d6e0] hover:text-white rounded-lg text-xs font-bold transition-all" title="Terapkan Durasi">
                    Set
                  </button>
                </div>
              </div>
            </div>

            <!-- Course Selector for Logging -->
            <div class="w-full max-w-sm mb-4 relative z-10">
              <label class="block text-xs font-medium text-[#8a8f98] mb-1.5 text-center">Fokus Mata Kuliah</label>
              <select onchange="TimerView.selectedCourseId = this.value" class="w-full px-4 py-2.5 text-xs font-semibold bg-[#0a0b0e] border border-[#23252a] text-white rounded-xl focus:border-[#5e6ad2] outline-none text-center">
                <option value="">Belajar Mandiri / Umum</option>
                ${this.courses.map(c => `
                  <option value="${c.id_course}" ${String(c.id_course) === String(this.selectedCourseId) ? 'selected' : ''}>
                    ${c.nama_mk}
                  </option>
                `).join('')}
              </select>
            </div>

            <!-- Animated Circular Countdown Graphic -->
            <div class="relative w-64 h-64 sm:w-72 sm:h-72 my-4 flex items-center justify-center relative z-10">
              <svg class="w-full h-full timer-circle-svg" viewBox="0 0 200 200">
                <!-- Background track circle -->
                <circle cx="100" cy="100" r="90" stroke="#1a1c23" stroke-width="8" fill="transparent" />
                <!-- Foreground dynamic animated circle -->
                <circle id="timer-progress-circle" cx="100" cy="100" r="90" 
                  stroke="#5e6ad2" 
                  stroke-width="8" 
                  stroke-linecap="round" 
                  fill="transparent" 
                  class="timer-circle-path"
                  style="stroke-dasharray: ${circumference}; stroke-dashoffset: ${strokeDashoffset};" />
              </svg>

              <!-- Central Countdown Digits -->
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-[10px] uppercase tracking-wider text-[#8a8f98] font-bold mb-1">Sesi Belajar</span>
                <span id="timer-digits" class="text-5xl sm:text-6xl font-bold text-white tracking-tight font-mono">${timeFormatted}</span>
                <span class="text-[10px] text-[#828fff] font-mono mt-0.5">${this.selectedMinutes} Menit</span>
                <div id="timer-status-badge" class="mt-2.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all ${this.isRunning ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400' : (this.isPaused ? 'bg-amber-500/10 border border-amber-500/30 text-amber-400' : 'bg-[#15161e] border border-[#23252a] text-[#8a8f98]')}">
                  <span id="timer-status-dot" class="w-2 h-2 rounded-full ${this.isRunning ? 'bg-emerald-400 animate-ping' : (this.isPaused ? 'bg-amber-400 animate-pulse' : 'bg-[#62666d]')}"></span>
                  <span id="timer-status-text">${this.isRunning ? 'Fokus Berjalan' : (this.isPaused ? 'Sesi Dijeda (Pause)' : 'Siap Mulai')}</span>
                </div>
              </div>
            </div>

            <!-- Timer Action Buttons -->
            <div class="flex flex-wrap items-center justify-center gap-3 mt-5 relative z-10">
              <!-- Tombol Mulai / Lanjutkan -->
              <button id="timer-btn-start" onclick="TimerView.startTimer()" class="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all flex items-center gap-2 shadow-lg ${this.isRunning ? 'bg-[#15161e] text-[#62666d] border border-[#23252a] opacity-50 cursor-not-allowed' : (this.isPaused ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30 cursor-pointer' : 'bg-[#5e6ad2] hover:bg-[#717ded] shadow-[#5e6ad2]/30 cursor-pointer')}">
                <i data-lucide="play" class="w-4 h-4 fill-white"></i>
                <span id="timer-btn-start-label">${this.isPaused ? 'Lanjutkan Belajar' : 'Mulai Belajar'}</span>
              </button>

              <!-- Tombol Jeda (Pause) -->
              <button id="timer-btn-pause" onclick="TimerView.pauseTimer()" class="px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shadow-lg ${this.isRunning ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30 cursor-pointer' : 'bg-[#15161e] text-[#62666d] border border-[#23252a] opacity-50 cursor-not-allowed'}">
                <i data-lucide="pause" class="w-4 h-4"></i>
                <span>Jeda (Pause)</span>
              </button>

              <!-- Tombol Reset Waktu -->
              <button onclick="TimerView.resetTimer()" class="p-2.5 border border-[#23252a] hover:bg-white/5 rounded-xl text-[#8a8f98] hover:text-white transition-all" title="Reset Waktu">
                <i data-lucide="rotate-ccw" class="w-4 h-4"></i>
              </button>

              <!-- Tombol Selesaikan & Catat Sesi -->
              <button onclick="TimerView.finishAndLogPrompt()" class="px-4 py-2.5 border border-[#23252a] hover:bg-white/5 text-[#d0d6e0] hover:text-white rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5" title="Selesaikan Sesi & Catat ke Riwayat">
                <i data-lucide="check-circle" class="w-4 h-4 text-emerald-400"></i>
                <span>Catat Sesi</span>
              </button>
            </div>

            <p class="text-[11px] text-[#62666d] mt-6 max-w-sm relative z-10">
              Pilih preset atau tentukan berapa menit waktu belajarmu. Sesi belajar yang tuntas otomatis dicatat ke riwayat dan menambah poin Aura!
            </p>

          </div>
        </div>

        <!-- RIGHT COL: Weekly Stats & Session Logs -->
        <div class="space-y-6">
          
          <!-- Weekly Metrics -->
          <div class="linear-panel rounded-2xl p-6 space-y-4">
            <h4 class="font-bold text-white text-sm flex items-center gap-2">
              <i data-lucide="bar-chart-2" class="w-4 h-4 text-[#828fff]"></i>
              Statistik Jam Belajar
            </h4>

            <div class="grid grid-cols-2 gap-3">
              <div class="p-4 rounded-xl bg-[#0a0b0e] border border-[#23252a] text-center">
                <span class="text-[10px] font-medium text-[#8a8f98] uppercase tracking-wider block">Total Jam</span>
                <span class="text-2xl font-bold text-white mt-1 block">${sData.total_hours} <span class="text-xs font-normal text-[#8a8f98]">jam</span></span>
              </div>
              <div class="p-4 rounded-xl bg-[#0a0b0e] border border-[#23252a] text-center">
                <span class="text-[10px] font-medium text-[#828fff] uppercase tracking-wider block">Sesi Tuntas</span>
                <span class="text-2xl font-bold text-[#828fff] mt-1 block">${sData.total_sessions}</span>
              </div>
            </div>

            <!-- Course Distribution of Study Time -->
            <div class="pt-2">
              <span class="text-xs font-medium text-[#d0d6e0] block mb-2">Sebaran Waktu Belajar per Matkul</span>
              <div class="space-y-2.5">
                ${Object.keys(sData.course_breakdown || {}).length === 0 ? `
                  <div class="text-[11px] text-[#62666d] italic">Belum ada riwayat tercatat</div>
                ` : Object.keys(sData.course_breakdown).slice(0, 4).map(cName => {
                  const item = sData.course_breakdown[cName];
                  const percent = sData.total_minutes > 0 ? Math.round((item.minutes / sData.total_minutes) * 100) : 0;
                  return `
                    <div>
                      <div class="flex items-center justify-between text-[11px] mb-1">
                        <span class="font-medium text-[#d0d6e0] truncate max-w-[170px]">${cName}</span>
                        <span class="font-semibold text-white">${item.minutes}m (${percent}%)</span>
                      </div>
                      <div class="w-full bg-[#1a1c23] rounded-full h-1.5 overflow-hidden border border-[#23252a]">
                        <div class="h-1.5 rounded-full" style="width: ${percent}%; background-color: ${item.color || '#5e6ad2'}"></div>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>

          <!-- Recent Sessions History -->
          <div class="linear-panel rounded-2xl p-6">
            <h4 class="font-bold text-white text-sm mb-3 flex items-center justify-between">
              <span>Riwayat Sesi Belajar</span>
              <span class="text-[11px] text-[#8a8f98] font-mono">${sData.sessions.length} sesi</span>
            </h4>

            <div class="space-y-3 max-h-72 overflow-y-auto">
              ${sData.sessions.length === 0 ? `
                <div class="p-6 text-center text-xs text-[#8a8f98]">Belum ada sesi yang dicatat</div>
              ` : sData.sessions.slice(0, 6).map(s => `
                <div class="p-3 rounded-xl border border-[#23252a] bg-[#0a0b0e] flex items-start justify-between gap-3">
                  <div>
                    <span class="text-xs font-bold text-white block leading-snug">${s.nama_mk || 'Belajar Mandiri'}</span>
                    ${s.catatan ? `<p class="text-[11px] text-[#8a8f98] mt-0.5 line-clamp-1 italic">${s.catatan}</p>` : ''}
                    <span class="text-[10px] text-[#62666d] mt-1 block font-mono">${new Date(s.tanggal).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span>
                  </div>
                  <span class="px-2 py-0.5 rounded text-[11px] font-semibold bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30 shrink-0 font-mono">
                    +${s.durasi_menit}m
                  </span>
                </div>
              `).join('')}
            </div>
          </div>

        </div>
      </div>
    `;

    App.refreshIcons();
  },

  setDuration(minutes) {
    const mins = parseInt(minutes, 10);
    if (!mins || mins < 1 || mins > 360) {
      App.toast('Masukkan durasi belajar antara 1 hingga 360 menit.', 'error');
      return;
    }

    if (this.isRunning) {
      if (!confirm('Ubah durasi belajar? Sesi yang sedang berjalan akan diatur ulang.')) return;
      clearInterval(this.timerInterval);
      this.timerInterval = null;
      this.isRunning = false;
    }

    this.isPaused = false;
    this.selectedMinutes = mins;
    this.totalSeconds = mins * 60;
    this.secondsLeft = mins * 60;
    this.renderContent(document.getElementById('view-timer'));
  },

  applyCustomMinutes() {
    const input = document.getElementById('input-custom-minutes');
    if (!input || !input.value) {
      App.toast('Ketik jumlah menit belajar terlebih dahulu.', 'info');
      return;
    }
    this.setDuration(input.value);
  },

  setMode(mode, minutes) {
    this.setDuration(minutes);
  },

  startTimer() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.isPaused = false;
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.tick();
    }, 1000);
    this.updateTimerDisplay();
  },

  pauseTimer() {
    if (!this.isRunning) return;
    clearInterval(this.timerInterval);
    this.timerInterval = null;
    this.isRunning = false;
    this.isPaused = true;
    this.updateTimerDisplay();
  },

  togglePlay() {
    if (this.isRunning) {
      this.pauseTimer();
    } else {
      this.startTimer();
    }
  },

  tick() {
    if (this.secondsLeft > 0) {
      this.secondsLeft--;
      this.updateTimerDisplay();
    } else {
      // Completed!
      clearInterval(this.timerInterval);
      this.timerInterval = null;
      this.isRunning = false;
      this.isPaused = false;
      this.onTimerCompleted();
    }
  },

  updateTimerDisplay() {
    const digits = document.getElementById('timer-digits');
    const circle = document.getElementById('timer-progress-circle');
    const statusBadge = document.getElementById('timer-status-badge');
    const statusDot = document.getElementById('timer-status-dot');
    const statusText = document.getElementById('timer-status-text');
    const btnStart = document.getElementById('timer-btn-start');
    const btnStartLabel = document.getElementById('timer-btn-start-label');
    const btnPause = document.getElementById('timer-btn-pause');

    const min = Math.floor(this.secondsLeft / 60);
    const sec = this.secondsLeft % 60;
    const timeFormatted = `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;

    if (digits) digits.textContent = timeFormatted;

    if (circle) {
      const circumference = 565.48;
      const progress = 1 - (this.secondsLeft / this.totalSeconds);
      const strokeDashoffset = circumference * (1 - progress);
      circle.style.strokeDashoffset = strokeDashoffset;
    }

    if (statusBadge && statusDot && statusText) {
      if (this.isRunning) {
        statusBadge.className = 'mt-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all bg-emerald-500/10 border border-emerald-500/30 text-emerald-400';
        statusDot.className = 'w-2 h-2 rounded-full bg-emerald-400 animate-ping';
        statusText.textContent = 'Fokus Berjalan';
      } else if (this.isPaused) {
        statusBadge.className = 'mt-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all bg-amber-500/10 border border-amber-500/30 text-amber-400';
        statusDot.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
        statusText.textContent = 'Sesi Dijeda (Pause)';
      } else {
        statusBadge.className = 'mt-3 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all bg-[#15161e] border border-[#23252a] text-[#8a8f98]';
        statusDot.className = 'w-2 h-2 rounded-full bg-[#62666d]';
        statusText.textContent = 'Siap Mulai';
      }
    }

    if (btnStart && btnStartLabel) {
      if (this.isRunning) {
        btnStart.className = 'px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shadow-lg bg-[#15161e] text-[#62666d] border border-[#23252a] opacity-50 cursor-not-allowed';
        btnStartLabel.textContent = 'Sedang Berjalan';
      } else if (this.isPaused) {
        btnStart.className = 'px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all flex items-center gap-2 shadow-lg bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/30 cursor-pointer';
        btnStartLabel.textContent = 'Lanjutkan Belajar';
      } else {
        btnStart.className = 'px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white transition-all flex items-center gap-2 shadow-lg bg-[#5e6ad2] hover:bg-[#717ded] shadow-[#5e6ad2]/30 cursor-pointer';
        btnStartLabel.textContent = 'Mulai Belajar';
      }
    }

    if (btnPause) {
      if (this.isRunning) {
        btnPause.className = 'px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shadow-lg bg-amber-600 hover:bg-amber-500 text-white shadow-amber-900/30 cursor-pointer';
      } else {
        btnPause.className = 'px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shadow-lg bg-[#15161e] text-[#62666d] border border-[#23252a] opacity-50 cursor-not-allowed';
      }
    }

    App.refreshIcons();
  },

  resetTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
    this.isRunning = false;
    this.isPaused = false;
    this.secondsLeft = this.totalSeconds;
    this.updateTimerDisplay();
  },

  onTimerCompleted() {
    App.playAudioChime();
    App.launchConfetti();

    const durationMinutes = Math.round(this.totalSeconds / 60);
    App.toast(`Luar biasa Mahasigma! Anda telah menuntaskan sesi belajar selama ${durationMinutes} menit! Poin Aura bertambah!`, 'success');
    this.finishAndLog(durationMinutes);
  },

  finishAndLogPrompt() {
    const minutesElapsed = Math.max(1, Math.round((this.totalSeconds - this.secondsLeft) / 60));
    
    const html = `
      <form onsubmit="TimerView.handleFinishLog(event, ${minutesElapsed})" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Durasi Sesi (menit)</label>
          <input type="number" id="log-durasi" min="1" max="180" value="${minutesElapsed}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none font-bold">
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Mata Kuliah</label>
          <select id="log-course" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
            <option value="">Belajar Mandiri / Umum</option>
            ${this.courses.map(c => `<option value="${c.id_course}" ${String(c.id_course) === String(this.selectedCourseId) ? 'selected' : ''}>${c.nama_mk}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Catatan Singkat Sesi Belajar (opsional)</label>
          <input type="text" id="log-catatan" placeholder="e.g. Latihan inheritance Java, baca bab 3..." class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan ke Riwayat</button>
        </div>
      </form>
    `;

    App.openGenericModal('Catat Sesi Belajar Focus Timer', html);
  },

  async handleFinishLog(e, defaultMins) {
    e.preventDefault();
    const durasi = document.getElementById('log-durasi').value || defaultMins;
    const id_course = document.getElementById('log-course').value || null;
    const catatan = document.getElementById('log-catatan').value;

    try {
      await App.api('/timer/session', {
        method: 'POST',
        body: JSON.stringify({ durasi_menit: durasi, id_course, catatan })
      });
      App.closeGenericModal();
      App.toast('Sesi belajar berhasil disimpan ke riwayat!', 'success');
      this.resetTimer();
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async finishAndLog(minutes) {
    try {
      await App.api('/timer/session', {
        method: 'POST',
        body: JSON.stringify({
          durasi_menit: minutes,
          id_course: this.selectedCourseId || null,
          catatan: `Sesi Belajar Mahasigma (${minutes} menit)`
        })
      });
      this.resetTimer();
      this.render();
    } catch (e) {
      // handled
    }
  }
};

window.TimerView = TimerView;
