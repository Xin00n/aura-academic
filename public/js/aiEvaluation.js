/**
 * Aura Improvement - AI Academic Evaluation & Document Intelligence Suite
 * (Ported & Enhanced from SPPG AI Pipeline Architecture)
 * Linear Dark Luxury Design System
 */

const AiView = {
  activeTab: 'evaluation', // 'evaluation' | 'chat'
  evaluations: [],
  config: null,
  isSendingChat: false,
  chatMessages: [
    {
      sender: 'ai',
      text: 'Halo! Saya **Asisten Akademik AI Aura Improvement**. Siap membantu analisis performa studi, bedah konsep PBO (Java), strategi pembagian waktu Pomodoro, dan tips persiapan ujian. Ada yang bisa saya bantu hari ini?',
      time: 'Baru saja'
    }
  ],

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  },

  scrollChatToBottom() {
    const area = document.getElementById('chat-scroll-area');
    if (area) area.scrollTop = area.scrollHeight;
  },

  async render() {
    const container = document.getElementById('view-ai');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Memuat modul AI Intelligence...</div>`;

    try {
      const [evalRes, cfgRes] = await Promise.all([
        App.api('/ai/evaluations').catch(() => ({ data: [] })),
        App.api('/ai/config').catch(() => ({ data: null }))
      ]);

      this.evaluations = evalRes?.data || [];
      this.config = cfgRes?.data || {
        model: 'gemini-3.6-flash',
        status: 'ONLINE',
        latency_ms: 180,
        provider: 'AI Multimodal Engine'
      };

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat modul AI: ${e.message}</div>`;
    }
  },

  switchTab(tabName) {
    this.activeTab = tabName;
    const container = document.getElementById('view-ai');
    if (container) this.renderContent(container);
  },

  renderContent(container) {
    const latest = this.evaluations.length > 0 ? this.evaluations[0] : null;

    container.innerHTML = `
      <!-- AI Header Hero Card -->
      <div class="linear-panel-elevated rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div class="absolute -right-16 -bottom-16 w-80 h-80 bg-[#5e6ad2]/15 rounded-full blur-3xl pointer-events-none"></div>

        <div class="max-w-2xl relative z-10">
          <div class="flex items-center gap-2 mb-3">
            <div class="linear-badge">
              <i data-lucide="bot" class="w-3.5 h-3.5 text-[#828fff]"></i>
              <span>AI Multimodal Academic Intelligence</span>
            </div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              ${this.config?.status || 'ONLINE'} • ${this.config?.latency_ms ? this.config.latency_ms + 'ms' : 'Active'}
            </span>
          </div>

          <h2 class="text-2xl sm:text-3xl font-bold text-white tracking-tight">Pusat Kecerdasan Buatan Akademik</h2>
          <p class="text-white text-xs sm:text-sm mt-2 leading-relaxed">
            Menghadirkan diagnosis performa studi mahasiswa, estimasi waktu pemulihan nilai, dan asisten konsultasi akademik interaktif.
          </p>

          <!-- Module Navigation Tabs -->
          <div class="mt-5 flex flex-wrap gap-2">
            <button onclick="AiView.switchTab('evaluation')" class="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${this.activeTab === 'evaluation' ? 'bg-[#5e6ad2] text-white shadow-lg shadow-[#5e6ad2]/20' : 'bg-[#15161e] border border-[#23252a] text-[#8a8f98] hover:text-white'}">
              <i data-lucide="sparkles" class="w-3.5 h-3.5"></i>
              <span>Evaluasi Performa</span>
            </button>
            <button onclick="AiView.switchTab('chat')" class="px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${this.activeTab === 'chat' ? 'bg-[#5e6ad2] text-white shadow-lg shadow-[#5e6ad2]/20' : 'bg-[#15161e] border border-[#23252a] text-[#8a8f98] hover:text-white'}">
              <i data-lucide="message-square" class="w-3.5 h-3.5"></i>
              <span>Tanya Asisten AI</span>
            </button>
          </div>
        </div>

        <div class="w-24 h-24 rounded-2xl bg-[#0a0b0e] border border-[#23252a] flex flex-col items-center justify-center shrink-0 relative z-10 text-center p-2">
          <i data-lucide="brain" class="w-10 h-10 text-[#828fff] animate-pulse mb-1"></i>
          <span class="text-[9px] font-mono text-[#8a8f98] truncate w-full">${this.config?.model || 'Gemini 3.6 Flash'}</span>
        </div>
      </div>

      <!-- TAB CONTENT AREA -->
      <div id="ai-tab-container" class="space-y-6">
        ${this.renderActiveTabContent(latest)}
      </div>
    `;

    App.refreshIcons();
    if (this.activeTab === 'chat') {
      const scrollEl = document.getElementById('chat-scroll-area');
      if (scrollEl) scrollEl.scrollTop = scrollEl.scrollHeight;
    }
  },

  renderActiveTabContent(latest) {
    if (this.activeTab === 'chat') {
      return this.renderChatTab();
    }
    // Default: 'evaluation'
    return this.renderEvaluationTab(latest);
  },

  /**
   * TAB 1: EVALUASI PERFORMA MAHASISWA
   */
  renderEvaluationTab(latest) {
    return `
      <!-- Privacy Notice Banner (Proposal Section 4 Item 10) -->
      <div class="bg-[#0a0b0e] border border-[#23252a] rounded-2xl p-4 flex items-start justify-between gap-3 text-xs text-[#d0d6e0]">
        <div class="flex items-start gap-3">
          <i data-lucide="shield-check" class="w-5 h-5 text-emerald-400 shrink-0 mt-0.5"></i>
          <div>
            <strong class="font-bold text-white">Privasi Terjamin (Privacy-Preserving AI):</strong>
            <p class="text-[#8a8f98] text-[11px] mt-0.5 leading-relaxed">
              Sesuai dokumen rancangan proposal Aura Improvement: <em>"Hanya data agregat performa akademik tanpa identitas pribadi (PII) yang dianalisis oleh AI."</em>
            </p>
          </div>
        </div>
        <button onclick="AiView.generateNewEvaluation()" id="btn-generate-ai" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0">
          <i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i>
          <span>Susun Evaluasi Baru</span>
        </button>
      </div>

      <!-- Latest Evaluation Card -->
      ${latest ? `
        <div class="linear-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-[#23252a] gap-2">
            <div>
              <div class="flex items-center gap-2">
                <span class="px-3 py-1 rounded-full text-xs font-semibold bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30">Periode: ${latest.periode}</span>
                <span class="text-xs text-[#8a8f98] font-mono">Dihasilkan pada: ${new Date(latest.created_at).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}</span>
              </div>
              <h3 class="text-lg font-bold text-white mt-2">Ringkasan Evaluasi Performa Akademik Mahasiswa</h3>
            </div>
            <span class="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-medium flex items-center gap-1 self-start sm:self-auto">
              <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Terverifikasi Sistem
            </span>
          </div>

          <!-- 1. Kesimpulan Utama -->
          <div class="p-5 rounded-2xl bg-[#0a0b0e] border border-[#23252a]">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-[#828fff] flex items-center gap-2 mb-2">
              <i data-lucide="file-text" class="w-4 h-4"></i>
              Kesimpulan Umum
            </h4>
            <p class="text-sm text-[#d0d6e0] leading-relaxed">${latest.kesimpulan}</p>
          </div>

          <!-- 2 & 3. Strengths and Weaknesses Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <!-- Kekuatan -->
            <div class="p-5 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
              <h4 class="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-2">
                <i data-lucide="check-circle-2" class="w-4 h-4 text-emerald-400"></i>
                Kekuatan Akademik (Strengths)
              </h4>
              <div class="eval-bullet-text text-xs text-[#d0d6e0] leading-relaxed whitespace-pre-line space-y-1">
                ${latest.kekuatan}
              </div>
            </div>

            <!-- Kelemahan / Area Rentan -->
            <div class="p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2">
              <h4 class="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <i data-lucide="alert-triangle" class="w-4 h-4 text-amber-400"></i>
                Area Perbaikan & Kerentanan (Weaknesses)
              </h4>
              <div class="eval-bullet-text text-xs text-[#d0d6e0] leading-relaxed whitespace-pre-line space-y-1">
                ${latest.kelemahan}
              </div>
            </div>
          </div>

          <!-- 4. Saran & Rekomendasi Terarah -->
          <div class="p-5 rounded-2xl bg-[#5e6ad2]/10 border border-[#5e6ad2]/25 space-y-2">
            <h4 class="text-xs font-semibold uppercase tracking-wider text-[#828fff] flex items-center gap-2">
              <i data-lucide="lightbulb" class="w-4 h-4 text-[#828fff]"></i>
              Rekomendasi Langkah Belajar (Action Plan)
            </h4>
            <div class="text-xs sm:text-sm text-white leading-relaxed whitespace-pre-line font-medium pl-1">
              ${latest.saran}
            </div>
          </div>

          <!-- 5. Estimasi Waktu Perbaikan & Target Capaian (Ported from SPPG) -->
          <div class="p-4 rounded-2xl bg-[#14151a] border border-cyan-500/30 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                <i data-lucide="clock" class="w-5 h-5"></i>
              </div>
              <div>
                <span class="text-[10px] uppercase font-bold text-cyan-400 tracking-wider">Estimasi Waktu Akselerasi / Pemulihan Nilai</span>
                <p class="text-xs font-bold text-white mt-0.5">${latest.estimasi_waktu || '3 Minggu Pemantapan Mandiri (Target IPS ≥ 3.50)'}</p>
              </div>
            </div>
            <button onclick="App.navigate('timer')" class="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-semibold flex items-center gap-1.5 transition-all shrink-0">
              <i data-lucide="timer" class="w-3.5 h-3.5"></i>
              <span>Buka Focus Timer &rarr;</span>
            </button>
          </div>
        </div>
      ` : `
        <div class="linear-panel rounded-3xl p-12 text-center">
          <i data-lucide="bot" class="w-12 h-12 text-[#828fff] mx-auto mb-3"></i>
          <h4 class="font-bold text-white text-base">Belum Ada Evaluasi AI yang Disusun</h4>
          <p class="text-xs text-[#8a8f98] mt-1 max-w-sm mx-auto">Klik tombol 'Susun Evaluasi Baru' untuk memulai analisis komprehensif performa studi Anda.</p>
        </div>
      `}

      <!-- Historical Archive Section -->
      ${this.evaluations.length > 1 ? `
        <div class="linear-panel rounded-3xl p-6 space-y-4">
          <h3 class="font-bold text-white text-sm flex items-center gap-2">
            <i data-lucide="archive" class="w-4 h-4 text-[#828fff]"></i>
            <span>Arsip Riwayat Evaluasi AI Terdahulu</span>
          </h3>
          <div class="divide-y divide-[#23252a]">
            ${this.evaluations.slice(1).map(ev => `
              <div class="py-4 space-y-2">
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-[#828fff]">Periode: ${ev.periode}</span>
                  <span class="text-[#8a8f98] font-mono">${new Date(ev.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                </div>
                <p class="text-xs text-[#8a8f98] line-clamp-2">${ev.kesimpulan}</p>
                <div class="text-[11px] text-cyan-400 font-mono flex items-center gap-1">
                  <i data-lucide="clock" class="w-3 h-3"></i>
                  <span>${ev.estimasi_waktu || '3 Minggu Pemantapan'}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      ` : ''}
    `;
  },


  /**
   * TAB 3: TANYA ASISTEN AI (KONSULTASI BELAJAR INTERAKTIF)
   */
  renderChatTab() {
    return `
      <div class="linear-panel rounded-3xl p-6 sm:p-8 space-y-5">
        <div class="flex items-center justify-between pb-4 border-b border-[#23252a]">
          <div>
            <div class="linear-badge mb-1">
              <i data-lucide="message-square" class="w-3.5 h-3.5 text-[#828fff]"></i>
              <span>Konsultasi Belajar Cerdas</span>
            </div>
            <h3 class="text-lg font-bold text-white">Tanya Asisten AI Akademik Aura</h3>
            <p class="text-xs text-[#8a8f98] mt-0.5">Diskusikan materi PBO, pembagian jadwal belajar, atau strategi persiapan ujian secara interaktif.</p>
          </div>
          <span class="px-2.5 py-1 rounded-full text-[10px] font-mono bg-purple-500/15 text-purple-300 border border-purple-500/30 hidden sm:inline-flex items-center gap-1">
            <span class="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse"></span>
            Siap Menjawab
          </span>
        </div>

        <!-- Quick Question Chips -->
        <div class="flex flex-wrap gap-2 text-xs">
          <span class="text-[11px] text-[#8a8f98] self-center">Pertanyaan Cepat:</span>
          <button onclick="AiView.sendPresetQuestion('Jelaskan konsep Polymorphism dan Inheritance dalam PBO Java')" class="px-2.5 py-1 rounded-lg bg-[#14151a] hover:bg-[#1f202b] text-[#d0d6e0] border border-[#23252a] text-[11px] transition-all">
            💡 Konsep Polymorphism PBO
          </button>
          <button onclick="AiView.sendPresetQuestion('Bagaimana cara membagi waktu Pomodoro untuk matkul praktikum lab?')" class="px-2.5 py-1 rounded-lg bg-[#14151a] hover:bg-[#1f202b] text-[#d0d6e0] border border-[#23252a] text-[11px] transition-all">
            ⏱️ Pembagian Waktu Pomodoro
          </button>
          <button onclick="AiView.sendPresetQuestion('Bagaimana strategi menaikkan IPS dan Aura Score menjadi Emas?')" class="px-2.5 py-1 rounded-lg bg-[#14151a] hover:bg-[#1f202b] text-[#d0d6e0] border border-[#23252a] text-[11px] transition-all">
            🏆 Strategi IPS & Aura Emas
          </button>
          <button onclick="AiView.sendPresetQuestion('Bagaimana rekomendasi pembobotan nilai komponen mata kuliah (Praktikum, Tugas, Kuis, UTS, UAS, Proyek) agar seimbang 100%?')" class="px-2.5 py-1 rounded-lg bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[11px] transition-all flex items-center gap-1 font-medium">
            <i data-lucide="sparkles" class="w-3 h-3 text-amber-300"></i>
            <span>⚡ Rekomendasi Bobot Nilai AI</span>
          </button>
        </div>

        <!-- Chat Messages Container -->
        <div id="chat-scroll-area" class="h-80 overflow-y-auto space-y-4 p-4 rounded-2xl bg-[#0a0b0e] border border-[#23252a]">
          ${this.chatMessages.map(m => `
            <div class="flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}">
              ${m.sender === 'ai' ? `
                <div class="w-8 h-8 rounded-xl bg-[#5e6ad2]/20 border border-[#5e6ad2]/40 flex items-center justify-center text-[#828fff] shrink-0">
                  <i data-lucide="bot" class="w-4 h-4"></i>
                </div>
              ` : ''}
              <div class="max-w-xl rounded-2xl p-3.5 text-xs ${m.sender === 'user' ? 'bg-[#5e6ad2] text-white rounded-tr-none' : 'bg-[#15161e] border border-[#23252a] text-white rounded-tl-none'} space-y-1">
                <div class="leading-relaxed whitespace-pre-line">${this.escapeHtml(m.text)}</div>
                <span class="text-[9px] text-zinc-300 font-mono block text-right">${this.escapeHtml(m.time)}</span>
              </div>
            </div>
          `).join('')}
          ${this.isSendingChat ? `
            <div class="flex gap-3 justify-start">
              <div class="w-8 h-8 rounded-xl bg-[#5e6ad2]/20 border border-[#5e6ad2]/40 flex items-center justify-center text-[#828fff] shrink-0">
                <i data-lucide="bot" class="w-4 h-4"></i>
              </div>
              <div class="max-w-xl rounded-2xl p-3.5 text-xs bg-[#15161e] border border-[#23252a] text-[#8a8f98] rounded-tl-none animate-pulse">
                Asisten AI sedang menyusun jawaban...
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Chat Input Form -->
        <form onsubmit="AiView.handleSendMessage(event)" class="flex gap-2">
          <input type="text" id="aiChatInput" placeholder="Tanyakan seputar PBO, tugas, jadwal, atau target nilai..." ${this.isSendingChat ? 'disabled' : ''} class="flex-1 px-4 py-3 text-xs bg-[#0a0b0e] border border-[#23252a] rounded-xl text-white placeholder-[#8a8f98] focus:border-[#5e6ad2] outline-none disabled:opacity-60">
          <button type="submit" id="btnSendChat" ${this.isSendingChat ? 'disabled' : ''} class="linear-btn-primary px-5 py-3 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 disabled:opacity-60">
            <span>${this.isSendingChat ? 'Mengirim...' : 'Kirim'}</span>
            <i data-lucide="send" class="w-3.5 h-3.5"></i>
          </button>
        </form>
      </div>
    `;
  },


  /**
   * Action Handlers
   */
  async generateNewEvaluation() {
    const btn = document.getElementById('btn-generate-ai');
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = `<span class="animate-spin inline-block mr-2">⚙️</span> Menganalisis Data Akademik...`;
    }

    try {
      const now = new Date();
      const periode = `${now.toLocaleString('id-ID', { month: 'long', year: 'numeric' })}`;

      const res = await App.api('/ai/evaluate', {
        method: 'POST',
        body: JSON.stringify({ periode })
      });

      if (res && res.data) {
        App.launchConfetti();
        App.playAudioChime();
        App.toast('Evaluasi akademik AI berhasil disusun!', 'success');
        await this.render();
      }
    } catch (e) {
      App.toast('Gagal menyusun evaluasi: ' + e.message, 'error');
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = `<i data-lucide="sparkles" class="w-3.5 h-3.5 text-amber-300"></i> Susun Evaluasi Baru`;
      }
    }
  },


  sendPresetQuestion(q) {
    const input = document.getElementById('aiChatInput');
    if (input) {
      input.value = q;
      const form = input.closest('form');
      if (form) form.requestSubmit();
    }
  },

  async handleSendMessage(e) {
    e.preventDefault();
    if (this.isSendingChat) return;
    const input = document.getElementById('aiChatInput');
    const query = input?.value?.trim();
    if (!query) return;

    input.value = '';

    const history = this.chatMessages.slice(-8).map(m => ({ sender: m.sender, text: m.text }));
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    // Push user message
    this.chatMessages.push({
      sender: 'user',
      text: query,
      time: timeStr
    });
    this.isSendingChat = true;

    // Re-render chat container
    const container = document.getElementById('view-ai');
    if (container) {
      this.renderContent(container);
      this.scrollChatToBottom();
    }

    try {
      const res = await App.api('/ai/consult', {
        method: 'POST',
        body: JSON.stringify({ query, history })
      });

      if (res && res.data && res.data.answer) {
        this.chatMessages.push({
          sender: 'ai',
          text: res.data.answer,
          time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        });
      }
    } catch (err) {
      this.chatMessages.push({
        sender: 'ai',
        text: 'Maaf, terjadi kendala saat memproses pertanyaan Anda: ' + err.message,
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      });
    } finally {
      this.isSendingChat = false;
      if (container) {
        this.renderContent(container);
        this.scrollChatToBottom();
      }
    }
  },

};

window.AiView = AiView;
window.AiEvaluationView = AiView;
