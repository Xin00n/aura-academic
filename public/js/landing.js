/**
 * Aura Improvement - Linear Dark Luxury Landing Page
 * Designed according to awesome-design-md Linear design philosophy
 * Gamified Academic Discipline (Aura Farming) for PENS PSDKU Lamongan PBO 2026
 */

const LandingView = {
  auraSim: {
    tugas: 85,
    nilai: 88,
    fokus: 80,
    target: 90
  },
  timerState: {
    seconds: 25 * 60,
    isRunning: false,
    intervalId: null
  },

  render() {
    const container = document.getElementById('landing-page-container');
    if (!container) return;

    if (container.children.length > 0 && document.getElementById('aura-shader-canvas')) {
      App.refreshIcons();
      this.updateSimScore();
      if (window.ShaderController) {
        ShaderController.init('aura-shader-canvas');
      }
      return;
    }

    container.innerHTML = `
      <!-- Fixed Glassmorphic Navbar -->
      <header class="fixed top-0 left-0 right-0 z-50 bg-[#08090c]/85 backdrop-blur-xl border-b border-white/[0.06] transition-all">
        <div class="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 h-20 flex items-center justify-between">
          
          <!-- Logo & Institution Tag -->
          <div class="flex items-center gap-3.5">
            <div class="relative w-9 h-9 shrink-0 flex items-center justify-center">
              <div class="absolute inset-0 rounded-xl bg-violet-600/30 blur-md"></div>
              <img src="/assets/logo.svg" alt="Aura Logo" class="w-9 h-9 relative z-10 drop-shadow-[0_0_12px_rgba(139,92,246,0.4)]">
            </div>
            <div>
              <div class="flex items-center gap-2">
                <span class="font-bold text-white tracking-tight text-sm font-mono">AURA</span>
                <span class="text-[9px] font-bold px-1.5 py-0.5 bg-violet-500/20 text-violet-300 rounded border border-violet-500/30 uppercase">FARMING</span>
                <span class="text-[10px] text-zinc-300 font-mono hidden sm:inline-flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                  PBO 2026
                </span>
              </div>
              <p class="text-[10px] text-zinc-300 font-medium hidden sm:block">PENS PSDKU Lamongan • D3 Teknik Informatika</p>
            </div>
          </div>

          <!-- Right Action Controls (Renggang & Lega) -->
          <div class="flex items-center gap-3 sm:gap-4">
            <!-- 1-Click Quick Demo Pill -->
            <div class="hidden sm:flex items-center bg-white/[0.04] rounded-xl p-1 border border-white/[0.08] gap-1">
              <span class="text-[10px] text-zinc-300 px-2 font-mono">Demo:</span>
              <button onclick="App.quickDemoLogin('galang@aura.ac.id')" class="px-3 py-1.5 text-[11px] rounded-lg font-medium text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-all">
                Galang (Mhs)
              </button>
              <button onclick="App.quickDemoLogin('admin@aura.ac.id')" class="px-3 py-1.5 text-[11px] rounded-lg font-medium text-purple-300 hover:text-purple-200 hover:bg-purple-500/10 transition-all">
                Dosen / Admin
              </button>
            </div>

            <!-- Masuk Button (Kilo.ai style standalone route) -->
            <a href="/users/sign_in" class="px-3.5 py-2 text-xs font-medium text-zinc-300 hover:text-white transition-colors hidden sm:block">
              Masuk
            </a>

            <!-- Primary Clean CTA Button -->
            <button onclick="App.navigate('dashboard')" class="bg-white hover:bg-zinc-200 text-zinc-950 px-4 sm:px-5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors shadow-sm">
              <span>Buka App</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </header>

      <!-- HERO SECTION -->
      <section class="relative pt-36 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden min-h-[660px] flex flex-col justify-center">
        <!-- Dynamic Interactive Fluid Canvas Background -->
        <canvas id="aura-shader-canvas" class="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-85 transition-opacity duration-700" style="transform: translateZ(0); will-change: transform; object-fit: cover; mask-image: linear-gradient(to bottom, #000 70%, transparent 100%); -webkit-mask-image: linear-gradient(to bottom, #000 70%, transparent 100%);"></canvas>

        <div class="max-w-5xl mx-auto text-center relative z-10">

          <!-- Hero Main Title -->
          <h1 class="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-[-0.035em] text-white leading-[1.08] max-w-4xl mx-auto">
            Level Up Akademik & Farm Poin Aura Kamu.
          </h1>

          <!-- Hero Subtitle -->
          <p class="mt-5 text-base sm:text-lg text-zinc-300 max-w-2xl mx-auto font-normal leading-relaxed tracking-[-0.01em]">
            Platform manajemen studi interaktif untuk mahasiswa D3 Teknik Informatika PENS Lamongan. Selesaikan tugas tepat waktu, kunci sesi fokus Pomodoro, dan buktikan kamu punya <span class="text-amber-300 font-semibold">Aura Emas</span>!
          </p>

          <!-- Hero Call To Action Buttons -->
          <div class="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button onclick="App.quickDemoLogin('galang@aura.ac.id')" class="px-5 py-2.5 rounded-xl text-sm font-semibold text-zinc-950 bg-white hover:bg-zinc-100 transition-all shadow-[0_1px_3px_rgba(0,0,0,0.1),0_0_25px_rgba(255,255,255,0.15)] flex items-center gap-2">
              <i data-lucide="play" class="w-3.5 h-3.5 fill-current"></i>
              <span>Coba Demo Mahasiswa</span>
            </button>
            <button onclick="App.quickDemoLogin('admin@aura.ac.id')" class="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:text-white bg-[#10121a]/80 hover:bg-[#161824] border border-[#232738] transition-all flex items-center gap-2">
              <i data-lucide="shield" class="w-3.5 h-3.5 text-zinc-300"></i>
              <span>Panel Dosen & Admin</span>
            </button>
            <button onclick="LandingView.scrollToSection('landing-farming', event)" class="px-4 py-2.5 rounded-xl text-sm font-medium text-zinc-300 hover:text-white hover:bg-white/[0.04] transition-colors flex items-center gap-1.5">
              <span>Apa itu Aura Farming?</span>
              <i data-lucide="arrow-down" class="w-3.5 h-3.5"></i>
            </button>
          </div>

          <!-- Hero Browser App Window Mockup -->
          <div class="mt-14 relative rounded-2xl p-[1px] bg-gradient-to-b from-white/[0.15] via-white/[0.04] to-transparent shadow-[0_20px_70px_rgba(0,0,0,0.85)] max-w-5xl mx-auto">
            <div class="rounded-[15px] bg-[#0c0d12] overflow-hidden border border-white/[0.06]">
              
              <!-- Window Chrome Header -->
              <div class="bg-[#12131a] px-4 py-3 border-b border-white/[0.06] flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="w-2.5 h-2.5 rounded-full bg-[#ff5f56] inline-block"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] inline-block"></span>
                  <span class="w-2.5 h-2.5 rounded-full bg-[#27c93f] inline-block"></span>
                </div>

                <div class="flex items-center gap-2 bg-[#08090c] px-4 py-1 rounded-lg border border-white/[0.06] text-[11px] font-mono text-zinc-300">
                  <i data-lucide="lock" class="w-3 h-3 text-emerald-400"></i>
                  <span>aura.pens.ac.id/dashboard</span>
                </div>

                <div class="flex items-center gap-2">
                  <span class="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 font-semibold">+2,450 AURA</span>
                </div>
              </div>

              <!-- Inside Mockup: Dashboard Live Preview Grid -->
              <div class="p-5 sm:p-7 text-left space-y-6 bg-[#08090c]/90">
                
                <!-- Mockup User Header -->
                <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-5 border-b border-[#23252a]">
                  <div class="flex items-center gap-3">
                    <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100" class="w-11 h-11 rounded-2xl object-cover border border-[#282b33]" alt="Galang">
                    <div>
                      <div class="flex items-center gap-2">
                        <h3 class="text-sm sm:text-base font-bold text-white">Galang Dwi Bagus Kurniawan</h3>
                        <span class="text-[10px] font-bold px-2 py-0.5 bg-violet-500/20 text-violet-300 rounded border border-violet-500/30">MAHASISWA</span>
                      </div>
                      <p class="text-xs text-zinc-300 font-mono mt-0.5">NIM: 3125521055 • Semester 3 • D3 Teknik Informatika PENS Lamongan</p>
                    </div>
                  </div>
                  <button onclick="App.navigate('dashboard')" class="bg-white hover:bg-zinc-200 text-zinc-950 px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors">
                    <span>Akses Penuh</span>
                    <i data-lucide="external-link" class="w-3.5 h-3.5"></i>
                  </button>
                </div>

                <!-- Mockup 4 Stat Cards -->
                <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div class="p-4 rounded-2xl bg-[#0f1015] border border-[#23252a]">
                    <div class="flex items-center justify-between text-zinc-300 text-[11px] font-medium">
                      <span>Aura Score (Rank)</span>
                      <i data-lucide="shield-check" class="w-4 h-4 text-amber-400"></i>
                    </div>
                    <div class="text-2xl font-black text-amber-300 font-mono mt-1">88.5</div>
                    <span class="text-[10px] font-bold text-violet-300 block mt-0.5">Aura Biru (+2,450 Poin)</span>
                  </div>

                  <div class="p-4 rounded-2xl bg-[#0f1015] border border-[#23252a]">
                    <div class="flex items-center justify-between text-zinc-300 text-[11px] font-medium">
                      <span>Jam Fokus Belajar</span>
                      <i data-lucide="timer" class="w-4 h-4 text-emerald-400"></i>
                    </div>
                    <div class="text-2xl font-black text-emerald-400 font-mono mt-1">4.6 <span class="text-xs text-zinc-300 font-normal">jam</span></div>
                    <span class="text-[10px] text-zinc-300 block mt-0.5">11 sesi Pomodoro tuntas</span>
                  </div>

                  <div class="p-4 rounded-2xl bg-[#0f1015] border border-[#23252a]">
                    <div class="flex items-center justify-between text-zinc-300 text-[11px] font-medium">
                      <span>Tugas Kuliah</span>
                      <i data-lucide="check-circle-2" class="w-4 h-4 text-purple-400"></i>
                    </div>
                    <div class="text-2xl font-black text-white font-mono mt-1">5 <span class="text-xs text-zinc-300 font-normal">/ 7 tuntas</span></div>
                    <span class="text-[10px] text-purple-400 block mt-0.5">Disiplin Deadline (Bebas Panik)</span>
                  </div>

                  <div class="p-4 rounded-2xl bg-[#0f1015] border border-[#23252a]">
                    <div class="flex items-center justify-between text-zinc-300 text-[11px] font-medium">
                      <span>Estimasi IPS</span>
                      <i data-lucide="award" class="w-4 h-4 text-cyan-400"></i>
                    </div>
                    <div class="text-2xl font-black text-white font-mono mt-1">3.78</div>
                    <span class="text-[10px] text-emerald-400 block mt-0.5">Predikat Sangat Memuaskan</span>
                  </div>
                </div>

              </div>
            </div>
          </div>

        </div>
      </section>

      <!-- SECTION 1: APA ITU AURA FARMING & SIMULATOR 4 DIMENSI -->
      <section id="landing-farming" class="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#23252a]/60 relative bg-[#090a0f]">
        <div class="max-w-6xl mx-auto">
          
          <div class="text-center max-w-2xl mx-auto mb-14">
            <span class="text-xs font-bold text-amber-400 tracking-wider uppercase font-mono">Gamifikasi Kedisiplinan</span>
            <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
              Apa itu "Aura Farming" di Aura App?
            </h2>
            <p class="text-xs sm:text-sm text-zinc-200 mt-2 leading-relaxed">
              Di kultur internet & gaming, <strong>Aura</strong> melambangkan wibawa dan respek. Di Aura Improvement, kamu <strong>farming poin Aura</strong> dengan membangun disiplin belajar nyata!
            </p>
          </div>

          <!-- 2 Columns: Points Rules vs 4D Simulator -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            <!-- Left: Aura Points Rules (+Aura vs -Aura) -->
            <div class="lg:col-span-6 space-y-4">
              <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a]">
                <h3 class="text-base font-bold text-white flex items-center gap-2 mb-4">
                  <i data-lucide="trending-up" class="w-4 h-4 text-emerald-400"></i>
                  <span>Cara Farm Poin Aura (+Aura Points)</span>
                </h3>
                <div class="space-y-3">
                  <div class="p-3 rounded-2xl bg-[#15161e] border border-[#23252a] flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2.5">
                      <span class="w-7 h-7 rounded-lg bg-emerald-500/15 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">👑</span>
                      <div>
                        <strong class="text-white block">Kumpulkan Tugas Sebelum H-1</strong>
                        <span class="text-[11px] text-zinc-300">Selesaikan tugas tanpa sistem kebut semalam.</span>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">+100 Aura</span>
                  </div>

                  <div class="p-3 rounded-2xl bg-[#15161e] border border-[#23252a] flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2.5">
                      <span class="w-7 h-7 rounded-lg bg-violet-500/15 text-violet-400 flex items-center justify-center font-bold text-xs shrink-0">⏱️</span>
                      <div>
                        <strong class="text-white block">Tuntaskan 1 Sesi Focus Pomodoro (25 Menit)</strong>
                        <span class="text-[11px] text-zinc-300">Belajar fokus tanpa distraksi scrolling media sosial.</span>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30 shrink-0">+150 Aura</span>
                  </div>

                  <div class="p-3 rounded-2xl bg-[#15161e] border border-[#23252a] flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2.5">
                      <span class="w-7 h-7 rounded-lg bg-cyan-500/15 text-cyan-400 flex items-center justify-center font-bold text-xs shrink-0">🎓</span>
                      <div>
                        <strong class="text-white block">Peroleh Nilai Huruf Mutu A</strong>
                        <span class="text-[11px] text-zinc-300">Hasil kuis, praktikum coding, atau UTS/UAS sempurna.</span>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 shrink-0">+300 Aura</span>
                  </div>

                  <div class="p-3 rounded-2xl bg-[#15161e] border border-[#23252a] flex items-center justify-between text-xs">
                    <div class="flex items-center gap-2.5">
                      <span class="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">⚡</span>
                      <div>
                        <strong class="text-white block">Streak Belajar Harian (3 Hari Berturut)</strong>
                        <span class="text-[11px] text-zinc-300">Konsistensi studi terjaga setiap hari.</span>
                      </div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">+200 Aura</span>
                  </div>
                </div>
              </div>

              <!-- Minus Aura Alert Warning Card -->
              <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-3">
                <i data-lucide="alert-triangle" class="w-5 h-5 text-rose-400 shrink-0 mt-0.5"></i>
                <div class="text-xs">
                  <strong class="text-rose-300 font-bold block">Awas Minus Aura! (-500 Aura)</strong>
                  <p class="text-zinc-300 mt-0.5">
                    Mengumpulkan tugas terlambat di jam 23:59 atau membiarkan deadline lewat akan memangkas poin Aura kamu secara drastis!
                  </p>
                </div>
              </div>
            </div>

            <!-- Right: Interactive 4D Score Simulator -->
            <div id="landing-simulator" class="lg:col-span-6 p-6 sm:p-8 rounded-3xl bg-[#0f1015] border border-[#23252a] space-y-6">
              <div class="flex items-center justify-between border-b border-[#23252a] pb-4">
                <div>
                  <h3 class="text-base font-bold text-white">Simulator Skor Aura (4 Dimensi)</h3>
                  <p class="text-xs text-zinc-200">Geser parameter untuk melihat simulasi kalkulasi matematis.</p>
                </div>
                <span class="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-violet-500/20 text-violet-300 border border-violet-500/30">Formula PBO</span>
              </div>

              <!-- Dynamic Score Ring & Rank Badge -->
              <div class="flex items-center justify-around py-2">
                <div class="w-32 h-32 rounded-full border-4 border-violet-500/40 flex flex-col items-center justify-center bg-[#0a0b0e] shadow-[0_0_30px_rgba(139,92,246,0.2)]">
                  <span id="sim-score-number" class="text-3xl font-black text-amber-300 font-mono tracking-tight">85.9</span>
                  <span class="text-[9px] text-zinc-300 font-mono uppercase font-bold">SKOR TOTAL</span>
                </div>
                <div class="text-left space-y-2 max-w-[200px]">
                  <div id="sim-badge" class="px-3 py-1 rounded-full text-xs font-bold bg-violet-500/20 text-violet-300 border border-violet-500/40 inline-flex items-center gap-1.5">
                    <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
                    <span id="sim-badge-text">Aura Biru (80-89)</span>
                  </div>
                  <p id="sim-desc" class="text-[11px] text-zinc-300 leading-relaxed">
                    Performa akademik konsisten dengan tingkat penyelesaian tugas dan fokus belajar yang sangat baik.
                  </p>
                </div>
              </div>

              <!-- 4 Sliders -->
              <div class="space-y-4 pt-2 border-t border-[#23252a]">
                <!-- Slider 1: Tugas (30%) -->
                <div>
                  <div class="flex items-center justify-between text-xs mb-1">
                    <span class="font-medium text-white flex items-center gap-1.5">
                      <i data-lucide="check-square" class="w-3.5 h-3.5 text-violet-400"></i>
                      Tugas Kuliah (Bobot 30%)
                    </span>
                    <span id="val-tugas" class="font-mono text-violet-400 font-bold">85%</span>
                  </div>
                  <input type="range" min="0" max="100" value="85" id="slider-tugas" oninput="LandingView.updateSimScore()" class="w-full h-1.5 bg-[#1c1d27] rounded-lg appearance-none cursor-pointer accent-violet-500">
                </div>

                <!-- Slider 2: Nilai (30%) -->
                <div>
                  <div class="flex items-center justify-between text-xs mb-1">
                    <span class="font-medium text-white flex items-center gap-1.5">
                      <i data-lucide="award" class="w-3.5 h-3.5 text-cyan-400"></i>
                      Rata-rata Nilai Mutu (Bobot 30%)
                    </span>
                    <span id="val-nilai" class="font-mono text-cyan-400 font-bold">88</span>
                  </div>
                  <input type="range" min="0" max="100" value="88" id="slider-nilai" oninput="LandingView.updateSimScore()" class="w-full h-1.5 bg-[#1c1d27] rounded-lg appearance-none cursor-pointer accent-cyan-400">
                </div>

                <!-- Slider 3: Focus Timer (20%) -->
                <div>
                  <div class="flex items-center justify-between text-xs mb-1">
                    <span class="font-medium text-white flex items-center gap-1.5">
                      <i data-lucide="timer" class="w-3.5 h-3.5 text-emerald-400"></i>
                      Jam Fokus Pomodoro (Bobot 20%)
                    </span>
                    <span id="val-fokus" class="font-mono text-emerald-400 font-bold">80%</span>
                  </div>
                  <input type="range" min="0" max="100" value="80" id="slider-fokus" oninput="LandingView.updateSimScore()" class="w-full h-1.5 bg-[#1c1d27] rounded-lg appearance-none cursor-pointer accent-emerald-400">
                </div>

                <!-- Slider 4: Target (20%) -->
                <div>
                  <div class="flex items-center justify-between text-xs mb-1">
                    <span class="font-medium text-white flex items-center gap-1.5">
                      <i data-lucide="target" class="w-3.5 h-3.5 text-purple-400"></i>
                      Target Akademik (Bobot 20%)
                    </span>
                    <span id="val-target" class="font-mono text-purple-400 font-bold">90%</span>
                  </div>
                  <input type="range" min="0" max="100" value="90" id="slider-target" oninput="LandingView.updateSimScore()" class="w-full h-1.5 bg-[#1c1d27] rounded-lg appearance-none cursor-pointer accent-purple-400">
                </div>
              </div>

              <button onclick="App.quickDemoLogin('galang@aura.ac.id')" class="w-full py-2.5 bg-white hover:bg-zinc-200 text-zinc-950 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-colors">
                <span>Coba Hitung Aura Pada Akun Saya</span>
                <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
              </button>
            </div>

          </div>

        </div>
      </section>

      <!-- SECTION 2: 3 FITUR UTAMA ESENSIAL -->
      <section id="landing-features" class="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#23252a]/60 relative">
        <div class="max-w-6xl mx-auto">
          
          <div class="text-center max-w-2xl mx-auto mb-14">
            <span class="text-xs font-mono text-zinc-300 tracking-wider uppercase font-semibold">Fokus & Efisien</span>
            <h2 class="text-2xl sm:text-4xl font-bold text-white tracking-[-0.02em] mt-2">
              3 Fitur Inti yang Kamu Butuhkan.
            </h2>
            <p class="text-xs sm:text-sm text-zinc-200 mt-2 leading-relaxed">
              Tanpa fitur berlebihan atau menu rumit. Tiga instrumen terarah untuk menunjang ritme studi mahasiswa teknik Informatika.
            </p>
          </div>

          <!-- 3 Feature Cards Grid -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <!-- Card 1: Focus Timer Pomodoro with Live Interactive Timer -->
            <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-4">
                  <i data-lucide="timer" class="w-5 h-5"></i>
                </div>
                <h3 class="text-lg font-bold text-white">Focus Timer Pomodoro</h3>
                <p class="text-xs text-zinc-200 mt-2 leading-relaxed">
                  Sesi fokus 25 menit per mata kuliah untuk mengunci disiplin belajar. Durasi sesi tersimpan otomatis ke database relasional SQLite.
                </p>
              </div>

              <!-- Interactive Live Mini Timer Widget -->
              <div class="mt-6 p-4 rounded-2xl bg-[#08090c] border border-[#23252a] text-center">
                <span class="text-[10px] text-zinc-300 font-mono block uppercase font-bold">Tes Timer Interaktif</span>
                <div id="landing-timer-display" class="text-3xl font-black text-white font-mono my-1">25:00</div>
                <div class="flex items-center justify-center gap-2 mt-2">
                  <button id="landing-timer-btn" onclick="LandingView.toggleTimer()" class="px-3 py-1 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 rounded-lg text-xs font-semibold transition-all">
                    Mulai Sesi
                  </button>
                  <button onclick="LandingView.resetTimer()" class="px-3 py-1 bg-[#15161e] text-zinc-300 hover:text-white rounded-lg text-xs">
                    Reset
                  </button>
                </div>
              </div>
            </div>

            <!-- Card 2: Manajemen Tugas & Deadline Alert -->
            <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center mb-4">
                  <i data-lucide="check-square" class="w-5 h-5"></i>
                </div>
                <h3 class="text-lg font-bold text-white">Tugas & Deadline Alert</h3>
                <p class="text-xs text-zinc-200 mt-2 leading-relaxed">
                  Pelacakan tugas perkuliahan berdasarkan prioritas (Tinggi, Sedang, Rendah) dan pengingat otomatis H-2 sebelum batas waktu berakhir.
                </p>
              </div>

              <div class="mt-6 space-y-2">
                <div class="p-2.5 rounded-xl bg-[#08090c] border border-[#23252a] flex items-center justify-between text-xs">
                  <span class="text-white font-medium truncate">Laporan Akhir PBO</span>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30 shrink-0">H-2 Deadline</span>
                </div>
                <div class="p-2.5 rounded-xl bg-[#08090c] border border-[#23252a] flex items-center justify-between text-xs">
                  <span class="text-white font-medium truncate">Desain ERD SQLite</span>
                  <span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">Selesai (+100 Aura)</span>
                </div>
              </div>
            </div>

            <!-- Card 3: Kalkulator Nilai IPS/IPK Standar PENS -->
            <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400 flex items-center justify-center mb-4">
                  <i data-lucide="award" class="w-5 h-5"></i>
                </div>
                <h3 class="text-lg font-bold text-white">Kalkulator IPS & Standar Mutu</h3>
                <p class="text-xs text-zinc-200 mt-2 leading-relaxed">
                  Kalkulasi otomatis komponen bobot nilai (Tugas, Kuis, UTS, UAS) dengan konversi huruf mutu PENS (A, AB, B, BC, C, D, E).
                </p>
              </div>

              <div class="mt-6 p-3 rounded-2xl bg-[#08090c] border border-[#23252a] flex items-center justify-between text-xs font-mono">
                <div>
                  <span class="text-zinc-300 text-[10px] block font-semibold">Formula Nilai Akhir</span>
                  <span class="text-white font-bold">Σ(Nilai × Bobot) / 100</span>
                </div>
                <span class="text-base font-black text-cyan-400">3.78 IPK</span>
              </div>
            </div>

          </div>

        </div>
      </section>

      <!-- SECTION 3: KONTEKS AKADEMIK & TIM PENGEMBANG -->
      <section id="landing-team" class="py-20 px-4 sm:px-6 lg:px-8 border-t border-[#23252a]/60 bg-[#090a0f]">
        <div class="max-w-6xl mx-auto">
          
          <div class="text-center max-w-2xl mx-auto mb-14">
            <span class="text-xs font-bold text-violet-400 tracking-wider uppercase font-mono">PENS PSDKU Lamongan</span>
            <h2 class="text-2xl sm:text-4xl font-extrabold text-white tracking-tight mt-2">
              Proposal Proyek & Tim Pengembang
            </h2>
            <p class="text-xs sm:text-sm text-zinc-200 mt-2 leading-relaxed">
              Dikembangkan oleh 3 mahasiswa Program Studi D3 Teknik Informatika PSDKU Lamongan, Politeknik Elektronika Negeri Surabaya (PENS) untuk Mata Kuliah Pemrograman Berorientasi Objek (PBO) 2026.
            </p>
          </div>

          <!-- Lecturer & Institution Banner -->
          <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] mb-8 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
            <div class="flex flex-col md:flex-row items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-violet-500/15 border border-violet-500/30 flex items-center justify-center shrink-0">
                <i data-lucide="graduation-cap" class="w-7 h-7 text-violet-400"></i>
              </div>
              <div>
                <span class="text-[10px] font-bold text-violet-400 uppercase tracking-wider font-mono">Mata Kuliah Pemrograman Berorientasi Objek (PBO)</span>
                <h3 class="text-base sm:text-lg font-bold text-white mt-0.5">D3 Teknik Informatika PSDKU Lamongan — PENS</h3>
                <p class="text-xs text-zinc-200 mt-1">Dosen Pengampu: <strong class="text-white">Yunia Ikawati, S.ST, M.Tr.Kom.</strong></p>
              </div>
            </div>

            <!-- Lightbox trigger buttons for Diagrams -->
            <div class="flex items-center gap-2 shrink-0">
              <button onclick="App.openLightbox('/assets/diagrams/erd.png', 'Entity Relationship Diagram (ERD) 12 Tabel SQLite')" class="px-3.5 py-2 bg-[#1c1d27] hover:bg-[#252736] text-zinc-300 hover:text-white border border-[#282b33] rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5">
                <i data-lucide="layers" class="w-3.5 h-3.5 text-violet-400"></i>
                <span>Buka ERD 12 Tabel</span>
              </button>
              <button onclick="App.openLightbox('/assets/diagrams/flowchart.png', 'Flowchart Alur Sistem Aura Improvement')" class="px-3.5 py-2 bg-[#1c1d27] hover:bg-[#252736] text-zinc-300 hover:text-white border border-[#282b33] rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5">
                <i data-lucide="zoom-in" class="w-3.5 h-3.5 text-emerald-400"></i>
                <span>Flowchart Sistem</span>
              </button>
            </div>
          </div>

          <!-- 3 Team Members Cards -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <!-- Member 1: Galang -->
            <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] text-center flex flex-col items-center justify-between">
              <div>
                <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=160" class="w-20 h-20 rounded-2xl object-cover border-2 border-violet-500/40 mx-auto mb-4 shadow-[0_0_20px_rgba(139,92,246,0.25)]" alt="Galang">
                <h4 class="text-base font-bold text-white">Galang Dwi Bagus Kurniawan</h4>
                <p class="text-xs text-violet-300 font-mono mt-0.5">NIM: 3125521055</p>
                <div class="mt-3 inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-violet-500/15 text-violet-300 border border-violet-500/30">
                  Backend & Relational Database
                </div>
                <p class="text-xs text-zinc-200 mt-3 leading-relaxed">
                  Arsitektur 12 tabel basis data relasional SQLite, integrasi JWT, kalkulasi otomatis skor Aura, dan API Express.js.
                </p>
              </div>
              <button onclick="App.quickDemoLogin('galang@aura.ac.id')" class="mt-5 w-full py-2 bg-[#15161e] hover:bg-[#1c1d27] text-white rounded-xl text-xs font-semibold border border-[#23252a] transition-all">
                Coba Akun Galang →
              </button>
            </div>

            <!-- Member 2: Revano -->
            <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] text-center flex flex-col items-center justify-between">
              <div>
                <img src="https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=160" class="w-20 h-20 rounded-2xl object-cover border-2 border-purple-500/40 mx-auto mb-4 shadow-[0_0_20px_rgba(168,85,247,0.25)]" alt="Revano">
                <h4 class="text-base font-bold text-white">Revano Ananda Wijaya</h4>
                <p class="text-xs text-purple-300 font-mono mt-0.5">NIM: 3125521038</p>
                <div class="mt-3 inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                  Frontend & UI/UX Slicing
                </div>
                <p class="text-xs text-zinc-200 mt-3 leading-relaxed">
                  Slicing sistem desain Linear Dark Luxury, background shaders interaktif, transisi halaman SPA, dan responsivitas layout.
                </p>
              </div>
              <button onclick="App.quickDemoLogin('revano@aura.ac.id')" class="mt-5 w-full py-2 bg-[#15161e] hover:bg-[#1c1d27] text-white rounded-xl text-xs font-semibold border border-[#23252a] transition-all">
                Coba Akun Revano →
              </button>
            </div>

            <!-- Member 3: Zainul -->
            <div class="p-6 rounded-3xl bg-[#0f1015] border border-[#23252a] text-center flex flex-col items-center justify-between">
              <div>
                <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160" class="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500/40 mx-auto mb-4 shadow-[0_0_20px_rgba(16,185,129,0.25)]" alt="Zainul">
                <h4 class="text-base font-bold text-white">Moh. Zainul Bagus Salam</h4>
                <p class="text-xs text-emerald-400 font-mono mt-0.5">NIM: 3125521048</p>
                <div class="mt-3 inline-block px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  AI Integration & Dokumentasi
                </div>
                <p class="text-xs text-zinc-200 mt-3 leading-relaxed">
                  Perancangan diagnosis AI untuk evaluasi akademik, use case diagram, flowchart sistem, serta penulisan proposal akademik PBO.
                </p>
              </div>
              <button onclick="App.navigate('ai')" class="mt-5 w-full py-2 bg-[#15161e] hover:bg-[#1c1d27] text-white rounded-xl text-xs font-semibold border border-[#23252a] transition-all">
                Lihat Modul AI →
              </button>
            </div>

          </div>

        </div>
      </section>

      <!-- FOOTER -->
      <footer class="py-12 px-4 sm:px-6 lg:px-8 border-t border-[#23252a]/60 bg-[#060709] text-xs text-zinc-500">
        <div class="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="flex items-center gap-3">
            <div class="relative w-7 h-7 shrink-0 flex items-center justify-center">
              <div class="absolute inset-0 rounded-lg bg-violet-600/25 blur-sm"></div>
              <img src="/assets/logo.svg" alt="Aura Logo" class="w-7 h-7 relative z-10 drop-shadow-[0_0_8px_rgba(139,92,246,0.3)]">
            </div>
            <div>
              <span class="font-bold text-white text-sm">Aura Improvement</span>
              <p class="text-[10px] text-zinc-500">Proposal Project Pemrograman Berorientasi Objek (PBO) 2026</p>
            </div>
          </div>

          <div class="text-center md:text-right text-[11px]">
            <p>D3 Teknik Informatika PSDKU Lamongan • Politeknik Elektronika Negeri Surabaya (PENS)</p>
            <p class="text-zinc-400 mt-1">© 2026 Galang Dwi Bagus, Revano Ananda, Moh. Zainul. All rights reserved.</p>
          </div>
        </div>
      </footer>
    `;

    App.refreshIcons();
    this.updateSimScore();
    if (window.ShaderController) {
      setTimeout(() => {
        ShaderController.init('aura-shader-canvas');
      }, 30);
    }
  },

  scrollToSection(id, event) {
    if (event) event.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  },

  updateSimScore() {
    const t = parseInt(document.getElementById('slider-tugas')?.value || this.auraSim.tugas);
    const n = parseInt(document.getElementById('slider-nilai')?.value || this.auraSim.nilai);
    const f = parseInt(document.getElementById('slider-fokus')?.value || this.auraSim.fokus);
    const g = parseInt(document.getElementById('slider-target')?.value || this.auraSim.target);

    // Update label values
    const valTugas = document.getElementById('val-tugas');
    const valNilai = document.getElementById('val-nilai');
    const valFokus = document.getElementById('val-fokus');
    const valTarget = document.getElementById('val-target');

    if (valTugas) valTugas.textContent = `${t}%`;
    if (valNilai) valNilai.textContent = `${n}`;
    if (valFokus) valFokus.textContent = `${f}%`;
    if (valTarget) valTarget.textContent = `${g}%`;

    // Mathematical formula: (tugas * 0.3) + (nilai * 0.3) + (fokus * 0.2) + (target * 0.2)
    const score = Math.round(((t * 0.3) + (n * 0.3) + (f * 0.2) + (g * 0.2)) * 10) / 10;

    const numEl = document.getElementById('sim-score-number');
    const badgeEl = document.getElementById('sim-badge');
    const badgeText = document.getElementById('sim-badge-text');
    const descEl = document.getElementById('sim-desc');

    if (numEl) numEl.textContent = score.toFixed(1);

    if (score >= 90) {
      if (badgeEl) badgeEl.className = 'px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 inline-flex items-center gap-1.5';
      if (badgeText) badgeText.textContent = 'Aura Emas (≥ 90)';
      if (descEl) descEl.textContent = 'Luar biasa! Sigma Academic Achiever dengan konsistensi studi dan disiplin pengerjaan tugas terbaik.';
    } else if (score >= 80) {
      if (badgeEl) badgeEl.className = 'px-3 py-1 rounded-full text-xs font-bold bg-violet-500/20 text-violet-300 border border-violet-500/40 inline-flex items-center gap-1.5';
      if (badgeText) badgeText.textContent = 'Aura Biru (80 - 89)';
      if (descEl) descEl.textContent = 'Performa akademik konsisten dengan tingkat penyelesaian tugas dan fokus belajar yang sangat baik.';
    } else if (score >= 70) {
      if (badgeEl) badgeEl.className = 'px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 inline-flex items-center gap-1.5';
      if (badgeText) badgeText.textContent = 'Aura Hijau (70 - 79)';
      if (descEl) descEl.textContent = 'Performa cukup stabil namun ada beberapa tugas atau sesi fokus yang perlu ditingkatkan.';
    } else {
      if (badgeEl) badgeEl.className = 'px-3 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 inline-flex items-center gap-1.5';
      if (badgeText) badgeText.textContent = 'Aura Kuning (< 70)';
      if (descEl) descEl.textContent = 'Awas Minus Aura! Segera selesaikan tugas-tugas tertunda dan manfaatkan Focus Timer.';
    }
  },

  toggleTimer() {
    const btn = document.getElementById('landing-timer-btn');
    if (this.timerState.isRunning) {
      clearInterval(this.timerState.intervalId);
      this.timerState.isRunning = false;
      if (btn) btn.textContent = 'Lanjutkan';
    } else {
      this.timerState.isRunning = true;
      if (btn) btn.textContent = 'Jeda';
      this.timerState.intervalId = setInterval(() => {
        if (this.timerState.seconds > 0) {
          this.timerState.seconds--;
          const m = String(Math.floor(this.timerState.seconds / 60)).padStart(2, '0');
          const s = String(this.timerState.seconds % 60).padStart(2, '0');
          const display = document.getElementById('landing-timer-display');
          if (display) display.textContent = `${m}:${s}`;
        } else {
          clearInterval(this.timerState.intervalId);
          this.timerState.isRunning = false;
          App.toast('Sesi fokus Pomodoro selesai! +150 Aura Points!', 'success');
        }
      }, 1000);
    }
  },

  resetTimer() {
    clearInterval(this.timerState.intervalId);
    this.timerState.isRunning = false;
    this.timerState.seconds = 25 * 60;
    const display = document.getElementById('landing-timer-display');
    const btn = document.getElementById('landing-timer-btn');
    if (display) display.textContent = '25:00';
    if (btn) btn.textContent = 'Mulai Sesi';
  }
};

window.LandingView = LandingView;
