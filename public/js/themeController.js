/**
 * Aura Improvement - Multi-Theme & Shaders Controller for Mahasiswa
 * Manages 5 aesthetic academic themes and Shaders.com WebGL fluid background engine
 */

const ThemeController = {
  themes: {
    'cyber-violet': {
      id: 'cyber-violet',
      name: 'Cyber Violet',
      subtitle: 'Linear Signature Obsidian & Ultraviolet',
      tag: 'Signature',
      indicator: 'from-indigo-500 via-purple-500 to-violet-400',
      badgeBg: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      primaryHex: '#5e6ad2',
      glowHex: 'rgba(94, 106, 210, 0.4)',
      swatches: ['#08090c', '#0f1015', '#5e6ad2', '#a855f7'],
      description: 'Estetika khas Linear Dark Luxury dengan kanvas obsidian pekat, aksen ultraviolet tajam, dan fluid shimmer royal purple.'
    },
    'emerald-matrix': {
      id: 'emerald-matrix',
      name: 'Emerald Matrix',
      subtitle: 'Cyberpunk Matrix & Aurora Borealis',
      tag: 'Cyber Hacker',
      indicator: 'from-emerald-500 via-teal-400 to-cyan-300',
      badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      primaryHex: '#10b981',
      glowHex: 'rgba(16, 185, 129, 0.4)',
      swatches: ['#040a07', '#08130d', '#10b981', '#1ef5d7'],
      description: 'Gaya konsol cyber modern dengan aksen neon emerald berkilau dan fluid aura hijau aurora borealis untuk fokus coding.'
    },
    'solar-flare': {
      id: 'solar-flare',
      name: 'Solar Flare',
      subtitle: 'Prestige Sigma Gold & Radiant Amber',
      tag: 'Sigma Emas',
      indicator: 'from-amber-500 via-orange-400 to-yellow-300',
      badgeBg: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      primaryHex: '#f59e0b',
      glowHex: 'rgba(245, 158, 11, 0.4)',
      swatches: ['#0a0703', '#140e06', '#f59e0b', '#ffd741'],
      description: 'Aura mahasiswa berprestasi dengan dark bronze obsidian, aksen emas amber menyala, dan fluid solar magma penuh energi.'
    },
    'synthwave-sunset': {
      id: 'synthwave-sunset',
      name: 'Synthwave Sunset',
      subtitle: 'Tokyo Neon Magenta & Electric Cyan',
      tag: 'Retro Future',
      indicator: 'from-pink-500 via-rose-500 to-purple-500',
      badgeBg: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
      primaryHex: '#ec4899',
      glowHex: 'rgba(236, 72, 153, 0.4)',
      swatches: ['#0c0612', '#150b20', '#ec4899', '#06b6d4'],
      description: 'Nuansa retro-futuristik Tokyo Night dengan aksen magenta laser, deep plum obsidian, dan fluid neon sunset aesthetic.'
    },
    'ocean-abyss': {
      id: 'ocean-abyss',
      name: 'Ocean Abyss',
      subtitle: 'Deep Arctic Blue & Glacier Sapphire',
      tag: 'Glacier Deep',
      indicator: 'from-sky-500 via-blue-500 to-indigo-600',
      badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
      primaryHex: '#0ea5e9',
      glowHex: 'rgba(14, 165, 233, 0.4)',
      swatches: ['#030914', '#071224', '#0ea5e9', '#00f5e1'],
      description: 'Ketenangan konsentrasi optimal dengan dasar palung samudra gelap, aksen es sapphire, dan fluid gelombang laut dalam.'
    },
    'pure-light': {
      id: 'pure-light',
      name: 'Pure Light (White Mode)',
      subtitle: 'Clean Minimalist Apple & Linear Light',
      tag: 'White Mode',
      indicator: 'from-blue-500 via-indigo-500 to-sky-400',
      badgeBg: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
      primaryHex: '#4f46e5',
      glowHex: 'rgba(79, 70, 229, 0.25)',
      swatches: ['#f8fafc', '#ffffff', '#4f46e5', '#3b82f6'],
      description: 'Estetika modern White Mode dengan kanvas putih bersih, teks hitam kontras tinggi, dan aksen royal indigo elegan.'
    }
  },

  currentTheme: 'cyber-violet',
  isShaderEnabled: true,
  shaderIntensity: 'balanced', // 'subtle' | 'balanced' | 'vibrant'

  init() {
    this.currentTheme = localStorage.getItem('aura_student_theme') || 'cyber-violet';
    if (!this.themes[this.currentTheme]) this.currentTheme = 'cyber-violet';

    this.isShaderEnabled = localStorage.getItem('aura_shader_enabled') !== 'false';
    this.shaderIntensity = localStorage.getItem('aura_shader_intensity') || 'balanced';

    this.applyThemeToDOM(this.currentTheme, false);
    this.applyShaderSettings();
    this.updateQuickToggleIcon();

    // Close dropdown on click outside
    document.addEventListener('click', (e) => {
      const wrapper = document.getElementById('theme-control-wrapper');
      const dropdown = document.getElementById('theme-dropdown');
      if (dropdown && !dropdown.classList.contains('hidden')) {
        if (wrapper && !wrapper.contains(e.target)) {
          dropdown.classList.add('hidden');
        }
      }
    });
  },

  applyThemeToDOM(themeId, animate = true) {
    const theme = this.themes[themeId] || this.themes['cyber-violet'];
    this.currentTheme = theme.id;
    localStorage.setItem('aura_student_theme', theme.id);

    // Apply data-theme strictly to #app-container (dashboard app container)
    const appContainer = document.getElementById('app-container');
    if (appContainer) {
      appContainer.setAttribute('data-theme', theme.id);
    }

    // Never apply student data-theme to document when viewing landing page (/)
    if (window.App && window.App.currentView && window.App.currentView !== 'landing') {
      document.documentElement.setAttribute('data-theme', theme.id);
      document.body.setAttribute('data-theme', theme.id);
    } else {
      document.documentElement.removeAttribute('data-theme');
      document.body.removeAttribute('data-theme');
    }

    // Update Header Button UI
    const titleEl = document.getElementById('theme-btn-title');
    const swatchEl = document.getElementById('theme-btn-swatch');
    if (titleEl) titleEl.textContent = theme.name;
    if (swatchEl) {
      swatchEl.className = `w-3.5 h-3.5 rounded-full bg-gradient-to-tr ${theme.indicator} border border-white/20 shadow-[0_0_10px_${theme.glowHex}]`;
    }

    // Update WebGL Background Shaders
    if (window.ShaderController && typeof ShaderController.setTheme === 'function') {
      ShaderController.setTheme(theme.id, animate);
    }

    this.updateQuickToggleIcon();

    // Refresh charts if on view with Chart.js
    if (window.GradesView && typeof GradesView.refreshChartsTheme === 'function') {
      GradesView.refreshChartsTheme();
    }
    if (window.DashboardView && typeof DashboardView.refreshChartsTheme === 'function') {
      DashboardView.refreshChartsTheme();
    }
  },

  toggleLightDarkMode() {
    if (this.currentTheme === 'pure-light') {
      const prevDark = localStorage.getItem('aura_previous_dark_theme') || 'cyber-violet';
      this.setTheme(prevDark);
    } else {
      localStorage.setItem('aura_previous_dark_theme', this.currentTheme);
      this.setTheme('pure-light');
    }
    this.updateQuickToggleIcon();
  },

  updateQuickToggleIcon() {
    const sun = document.getElementById('mode-icon-sun');
    const moon = document.getElementById('mode-icon-moon');
    const btn = document.getElementById('quick-mode-toggle');
    if (!sun || !moon) return;
    if (this.currentTheme === 'pure-light') {
      sun.classList.remove('hidden');
      moon.classList.add('hidden');
      if (btn) btn.setAttribute('title', 'Beralih ke Dark Mode (Malam)');
    } else {
      sun.classList.add('hidden');
      moon.classList.remove('hidden');
      if (btn) btn.setAttribute('title', 'Beralih ke White Mode (Terang)');
    }
  },

  setTheme(themeId, notify = true) {
    if (!this.themes[themeId]) return;
    this.applyThemeToDOM(themeId, true);
    this.renderDropdown();

    if (notify && window.App && typeof App.toast === 'function') {
      App.toast(`Tema diubah ke ${this.themes[themeId].name}! ✨`, 'success');
    }
    if (window.App && typeof App.refreshIcons === 'function') {
      App.refreshIcons();
    }
  },

  toggleShader(enabled) {
    this.isShaderEnabled = enabled;
    localStorage.setItem('aura_shader_enabled', enabled ? 'true' : 'false');
    this.applyShaderSettings();
    this.renderDropdown();

    if (window.App && typeof App.toast === 'function') {
      App.toast(enabled ? 'Background Shaders diaktifkan! 🌊' : 'Background Shaders dinonaktifkan.', 'info');
    }
  },

  setIntensity(level) {
    if (!['subtle', 'balanced', 'vibrant'].includes(level)) level = 'balanced';
    this.shaderIntensity = level;
    localStorage.setItem('aura_shader_intensity', level);
    this.applyShaderSettings();
    this.renderDropdown();

    if (window.App && typeof App.toast === 'function') {
      const labels = { subtle: 'Tipis (22%)', balanced: 'Seimbang (40%)', vibrant: 'Vibrant (65%)' };
      App.toast(`Intensitas Shader diatur ke ${labels[level]}`, 'info');
    }
  },

  applyShaderSettings() {
    const container = document.getElementById('student-shader-container');
    const appContainer = document.getElementById('app-container');

    if (container) {
      if (this.isShaderEnabled) {
        container.classList.remove('hidden');
        container.style.display = 'block';
      } else {
        container.classList.add('hidden');
        container.style.display = 'none';
      }
    }

    if (appContainer) {
      appContainer.classList.remove('shader-intensity-subtle', 'shader-intensity-balanced', 'shader-intensity-vibrant');
      appContainer.classList.add(`shader-intensity-${this.shaderIntensity}`);
      if (!this.isShaderEnabled) {
        appContainer.classList.add('shader-disabled');
      } else {
        appContainer.classList.remove('shader-disabled');
      }
    }

    if (window.ShaderController && typeof ShaderController.setEnabled === 'function') {
      ShaderController.setEnabled(this.isShaderEnabled);
    }
  },

  toggleDropdown() {
    const dropdown = document.getElementById('theme-dropdown');
    if (!dropdown) return;
    const isHidden = dropdown.classList.contains('hidden');
    if (isHidden) {
      this.renderDropdown();
      dropdown.classList.remove('hidden');
      if (window.App && typeof App.refreshIcons === 'function') {
        App.refreshIcons();
      }
    } else {
      dropdown.classList.add('hidden');
    }
  },

  renderDropdown() {
    const dropdown = document.getElementById('theme-dropdown');
    if (!dropdown) return;

    const themeListHtml = Object.values(this.themes).map(t => {
      const isActive = t.id === this.currentTheme;
      return `
        <button onclick="ThemeController.setTheme('${t.id}')" class="w-full text-left p-2.5 rounded-xl transition-all flex items-center justify-between gap-3 ${isActive ? 'bg-[#15161e] border border-white/10 shadow-sm' : 'hover:bg-[#15161e]/60 border border-transparent'}">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-gradient-to-tr ${t.indicator} p-0.5 shrink-0 shadow-md flex items-center justify-center">
              <div class="w-full h-full rounded-[10px] bg-[#0c0d12]/80 flex items-center justify-center">
                <span class="w-2.5 h-2.5 rounded-full bg-gradient-to-tr ${t.indicator}"></span>
              </div>
            </div>
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-bold text-white tracking-tight truncate">${t.name}</span>
                <span class="text-[9px] px-1.5 py-0.2 rounded font-semibold ${t.badgeBg}">${t.tag}</span>
              </div>
              <p class="text-[10px] text-[#8a8f98] truncate">${t.subtitle}</p>
            </div>
          </div>
          <div class="shrink-0 flex items-center gap-1.5">
            <div class="flex -space-x-1">
              ${t.swatches.slice(2).map(c => `<span class="w-2.5 h-2.5 rounded-full border border-[#0f1015]" style="background-color: ${c}"></span>`).join('')}
            </div>
            ${isActive ? `<i data-lucide="check" class="w-4 h-4 text-emerald-400"></i>` : ''}
          </div>
        </button>
      `;
    }).join('');

    dropdown.innerHTML = `
      <div class="pb-3 border-b border-[#23252a] flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <i data-lucide="palette" class="w-3.5 h-3.5"></i>
          </div>
          <div>
            <span class="font-bold text-xs text-white">Tema & Estetika Mahasiswa</span>
            <p class="text-[10px] text-[#8a8f98]">5 Tema Eksklusif & Shaders</p>
          </div>
        </div>
        <span class="text-[9px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-zinc-400">5 TEMA</span>
      </div>

      <!-- Theme Cards List -->
      <div class="space-y-1.5 my-3 max-h-64 overflow-y-auto pr-1">
        ${themeListHtml}
      </div>

      <!-- Shaders.com Background Control -->
      <div class="pt-3 border-t border-[#23252a] space-y-2.5">
        <div class="flex items-center justify-between">
          <div class="flex items-center gap-2">
            <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-400"></i>
            <span class="text-xs font-semibold text-white">Fluid Shaders Engine</span>
          </div>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" onchange="ThemeController.toggleShader(this.checked)" class="sr-only peer" ${this.isShaderEnabled ? 'checked' : ''}>
            <div class="w-9 h-5 bg-[#23252a] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#5e6ad2]"></div>
          </label>
        </div>

        ${this.isShaderEnabled ? `
          <div class="bg-[#15161e] p-2 rounded-xl border border-[#23252a] flex items-center justify-between gap-1 text-[10px]">
            <span class="text-[#8a8f98] font-medium pl-1">Intensitas:</span>
            <div class="flex items-center gap-1">
              <button onclick="ThemeController.setIntensity('subtle')" class="px-2 py-1 rounded-lg font-semibold transition-all ${this.shaderIntensity === 'subtle' ? 'bg-[#5e6ad2] text-white shadow-sm' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">Tipis</button>
              <button onclick="ThemeController.setIntensity('balanced')" class="px-2 py-1 rounded-lg font-semibold transition-all ${this.shaderIntensity === 'balanced' ? 'bg-[#5e6ad2] text-white shadow-sm' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">Seimbang</button>
              <button onclick="ThemeController.setIntensity('vibrant')" class="px-2 py-1 rounded-lg font-semibold transition-all ${this.shaderIntensity === 'vibrant' ? 'bg-[#5e6ad2] text-white shadow-sm' : 'text-[#8a8f98] hover:text-white hover:bg-white/5'}">Vibrant</button>
            </div>
          </div>
        ` : ''}

        <!-- Full Modal Trigger -->
        <button onclick="ThemeController.toggleDropdown(); ThemeController.openThemeModal();" class="w-full py-2 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 hover:from-indigo-500/20 hover:to-purple-500/20 border border-indigo-500/30 rounded-xl text-center text-xs font-semibold text-indigo-300 transition-all flex items-center justify-center gap-1.5">
          <span>Lihat Preview Lengkap & Spesifikasi</span>
          <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
        </button>
      </div>
    `;

    if (window.App && typeof App.refreshIcons === 'function') {
      App.refreshIcons();
    }
  },

  openThemeModal() {
    const modalHtml = `
      <div class="space-y-6">
        <!-- Hero Explanation Banner -->
        <div class="p-5 rounded-2xl bg-gradient-to-br from-[#15161e] via-[#10121a] to-[#0c0d12] border border-[#23252a] relative overflow-hidden">
          <div class="relative z-10">
            <div class="flex items-center gap-2 mb-1.5">
              <span class="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">Personalisasi Estetika</span>
              <span class="text-xs text-[#8a8f98]">5 Tema Eksklusif Mahasiswa</span>
            </div>
            <h4 class="text-lg font-black text-white tracking-tight flex items-center gap-2">
              Pilih Vibe Belajar & Dynamic Fluid Shaders
            </h4>
            <p class="text-xs text-[#8a8f98] mt-1 leading-relaxed">
              Setiap tema mengubah palet warna cards, typography, tombol, serta menghidupkan animasi fluid WebGL interaktif di latar belakang (terinspirasi dari Shaders.com) yang merespons pergerakan kursor Anda.
            </p>
          </div>
        </div>

        <!-- 5 Themes Showcase Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          ${Object.values(this.themes).map(t => {
            const isActive = t.id === this.currentTheme;
            return `
              <div onclick="ThemeController.setTheme('${t.id}'); ThemeController.openThemeModal();" class="p-4 rounded-2xl transition-all cursor-pointer border ${isActive ? 'bg-[#15161e] border-[#5e6ad2] shadow-[0_0_25px_rgba(94,106,210,0.25)] ring-1 ring-[#5e6ad2]' : 'bg-[#0f1015] border-[#23252a] hover:border-white/20 hover:bg-[#15161e]/80'} flex flex-col justify-between">
                <div>
                  <!-- Theme Header -->
                  <div class="flex items-center justify-between mb-3">
                    <div class="flex items-center gap-2.5">
                      <div class="w-9 h-9 rounded-xl bg-gradient-to-tr ${t.indicator} p-0.5 shadow-md flex items-center justify-center">
                        <div class="w-full h-full rounded-[10px] bg-[#0c0d12]/75 flex items-center justify-center">
                          <span class="w-3 h-3 rounded-full bg-gradient-to-tr ${t.indicator}"></span>
                        </div>
                      </div>
                      <div>
                        <div class="flex items-center gap-1.5">
                          <h5 class="text-sm font-bold text-white tracking-tight">${t.name}</h5>
                          <span class="text-[9px] px-1.5 py-0.2 rounded font-semibold ${t.badgeBg}">${t.tag}</span>
                        </div>
                        <p class="text-[10px] text-[#8a8f98]">${t.subtitle}</p>
                      </div>
                    </div>
                    ${isActive ? `
                      <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                        <i data-lucide="check" class="w-3 h-3"></i> Aktif
                      </span>
                    ` : ''}
                  </div>

                  <!-- Theme Description -->
                  <p class="text-xs text-zinc-400 leading-relaxed mb-4">
                    ${t.description}
                  </p>
                </div>

                <!-- Palette Swatches & Action -->
                <div class="pt-3 border-t border-[#23252a] flex items-center justify-between">
                  <div class="flex items-center gap-1.5">
                    <span class="text-[10px] text-[#8a8f98] font-mono mr-1">Palet:</span>
                    ${t.swatches.map(color => `
                      <span class="w-4 h-4 rounded-full border border-white/10 shadow-sm" style="background-color: ${color};" title="${color}"></span>
                    `).join('')}
                  </div>
                  <button class="px-3 py-1 text-xs font-semibold rounded-lg transition-all ${isActive ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 hover:bg-white/10 text-white border border-white/10'}">
                    ${isActive ? 'Sedang Digunakan' : 'Terapkan Tema'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Shaders.com Dynamic Settings Card -->
        <div class="p-5 rounded-2xl bg-[#0f1015] border border-[#23252a] space-y-4">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div class="flex items-center gap-2">
                <i data-lucide="waves" class="w-4 h-4 text-cyan-400"></i>
                <h5 class="text-sm font-bold text-white">Shaders.com WebGL Fluid Engine</h5>
                <span class="px-1.5 py-0.2 rounded text-[9px] font-mono bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">60 FPS</span>
              </div>
              <p class="text-xs text-[#8a8f98] mt-0.5">
                Animasi procedural simplex noise domain warping berkinerja tinggi yang berfluktuasi lembut mengikuti kursor mouse Anda.
              </p>
            </div>
            
            <div class="flex items-center gap-3 shrink-0">
              <span class="text-xs font-semibold ${this.isShaderEnabled ? 'text-emerald-400' : 'text-zinc-500'}">
                ${this.isShaderEnabled ? 'Aktif' : 'Nonaktif'}
              </span>
              <label class="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" onchange="ThemeController.toggleShader(this.checked); ThemeController.openThemeModal();" class="sr-only peer" ${this.isShaderEnabled ? 'checked' : ''}>
                <div class="w-11 h-6 bg-[#23252a] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5e6ad2]"></div>
              </label>
            </div>
          </div>

          <!-- Intensity Selector -->
          ${this.isShaderEnabled ? `
            <div class="pt-3 border-t border-[#23252a] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span class="text-xs text-zinc-300 font-medium">Pilihan Intensitas Transparansi:</span>
              <div class="grid grid-cols-3 gap-2">
                <button onclick="ThemeController.setIntensity('subtle'); ThemeController.openThemeModal();" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${this.shaderIntensity === 'subtle' ? 'bg-[#5e6ad2] text-white border-transparent shadow-lg' : 'bg-[#15161e] text-[#8a8f98] border-[#23252a] hover:text-white'}">
                  Tipis (22%)
                </button>
                <button onclick="ThemeController.setIntensity('balanced'); ThemeController.openThemeModal();" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${this.shaderIntensity === 'balanced' ? 'bg-[#5e6ad2] text-white border-transparent shadow-lg' : 'bg-[#15161e] text-[#8a8f98] border-[#23252a] hover:text-white'}">
                  Seimbang (40%)
                </button>
                <button onclick="ThemeController.setIntensity('vibrant'); ThemeController.openThemeModal();" class="px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${this.shaderIntensity === 'vibrant' ? 'bg-[#5e6ad2] text-white border-transparent shadow-lg' : 'bg-[#15161e] text-[#8a8f98] border-[#23252a] hover:text-white'}">
                  Vibrant (65%)
                </button>
              </div>
            </div>
          ` : ''}
        </div>
      </div>
    `;

    if (window.App && typeof App.openGenericModal === 'function') {
      App.openGenericModal('Koleksi Multi-Tema & Shaders Mahasiswa', modalHtml, 'max-w-3xl');
    }
  }
};

window.ThemeController = ThemeController;
