/**
 * Aura Improvement - Academic Goals View (Linear Dark Design System)
 */

const GoalsView = {
  goals: [],

  async render() {
    const container = document.getElementById('view-goals');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Memuat target akademik...</div>`;

    try {
      const res = await App.api('/goals');
      this.goals = res?.data || [];

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat target akademik</div>`;
    }
  },

  renderContent(container) {
    const achievedCount = this.goals.filter(g => g.status === 'Tercapai').length;
    const inProgressCount = this.goals.filter(g => g.status === 'Dalam Proses').length;

    container.innerHTML = `
      <!-- Header Banner -->
      <div class="linear-panel-elevated p-6 sm:p-8 rounded-2xl relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div class="absolute -right-16 -top-16 w-64 h-64 bg-[#5e6ad2]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div class="relative z-10">
          <span class="linear-badge">Target Capaian & Milestone</span>
          <h2 class="text-2xl sm:text-3xl font-bold text-white mt-2 tracking-tight">Rencana & Target Akademik</h2>
          <p class="text-white text-xs sm:text-sm mt-1 max-w-lg">Tetapkan target capaian IPS, IPK, maupun nilai mata kuliah tertentu untuk menjaga motivasi belajar terarah.</p>
        </div>
        <button onclick="GoalsView.openAddGoalModal()" class="linear-btn-primary px-5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shrink-0 relative z-10">
          <i data-lucide="plus" class="w-4 h-4"></i>
          Tetapkan Target Baru
        </button>
      </div>

      <!-- Quick Metrics -->
      <div class="grid grid-cols-3 gap-4">
        <div class="linear-panel p-4 rounded-xl text-center">
          <span class="text-[11px] font-medium text-[#8a8f98] uppercase tracking-wider">Total Target</span>
          <div class="text-2xl font-bold text-white mt-1">${this.goals.length}</div>
        </div>
        <div class="linear-panel p-4 rounded-xl text-center">
          <span class="text-[11px] font-medium text-[#828fff] uppercase tracking-wider">Dalam Proses</span>
          <div class="text-2xl font-bold text-[#828fff] mt-1">${inProgressCount}</div>
        </div>
        <div class="linear-panel p-4 rounded-xl text-center">
          <span class="text-[11px] font-medium text-emerald-400 uppercase tracking-wider">Tercapai</span>
          <div class="text-2xl font-bold text-emerald-400 mt-1">${achievedCount}</div>
        </div>
      </div>

      <!-- Goals Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
        ${this.goals.length === 0 ? `
          <div class="col-span-2 linear-panel p-12 text-center rounded-2xl">
            <i data-lucide="target" class="w-12 h-12 text-[#62666d] mx-auto mb-3"></i>
            <h4 class="font-bold text-white text-sm">Belum Ada Target Akademik</h4>
            <p class="text-xs text-[#8a8f98] mt-1">Mulai tetapkan target IPS, IPK atau nilai mata kuliah impian Anda semester ini.</p>
            <button onclick="GoalsView.openAddGoalModal()" class="mt-4 linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Tetapkan Target Pertama
            </button>
          </div>
        ` : this.goals.map(g => {
          const isAchieved = g.status === 'Tercapai';
          return `
            <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-4 hover:border-[#2e323b] transition-all">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="px-2.5 py-1 rounded-md text-[10px] font-semibold uppercase tracking-wider ${isAchieved ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30' : 'bg-[#5e6ad2]/15 text-[#828fff] border border-[#5e6ad2]/30'}">
                    ${g.jenis_target}
                  </span>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-medium ${isAchieved ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}">
                    ${g.status}
                  </span>
                </div>

                <div class="flex items-baseline justify-between mt-3">
                  <div>
                    <span class="text-[10px] text-[#8a8f98] font-medium uppercase tracking-wider block">Nilai Target</span>
                    <span class="text-2xl font-bold text-white">${g.nilai_target}</span>
                  </div>
                  <div class="text-right">
                    <span class="text-[10px] text-[#8a8f98] font-medium uppercase tracking-wider block">Capaian Saat Ini</span>
                    <span class="text-lg font-bold text-[#828fff]">${g.current_value_display}</span>
                  </div>
                </div>

                <!-- Progress Bar -->
                <div class="mt-4">
                  <div class="flex items-center justify-between text-xs mb-1.5 font-medium">
                    <span class="text-[#8a8f98]">Ketercapaian</span>
                    <span class="${isAchieved ? 'text-emerald-400' : 'text-[#828fff]'}">${g.progress_percentage}%</span>
                  </div>
                  <div class="w-full bg-[#1a1c23] rounded-full h-2 overflow-hidden border border-[#23252a]">
                    <div class="h-2 rounded-full transition-all duration-700 ${isAchieved ? 'bg-emerald-500' : 'bg-gradient-to-r from-[#5e6ad2] to-[#828fff]'}" style="width: ${g.progress_percentage}%"></div>
                  </div>
                </div>
              </div>

              <!-- Footer with Deadline & Actions -->
              <div class="pt-3 border-t border-[#23252a] flex items-center justify-between text-xs text-[#8a8f98]">
                <span class="flex items-center gap-1.5 text-[11px]">
                  <i data-lucide="calendar" class="w-3.5 h-3.5 text-[#62666d]"></i>
                  Tenggat: ${g.deadline ? new Date(g.deadline).toLocaleDateString('id-ID', { dateStyle: 'medium' }) : 'Semester Berjalan'}
                </span>
                <div class="flex items-center gap-1">
                  <button onclick="GoalsView.openEditGoalModal(${g.id_goal})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all" title="Edit">
                    <i data-lucide="edit-3" class="w-4 h-4"></i>
                  </button>
                  <button onclick="GoalsView.deleteGoal(${g.id_goal})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-rose-400 hover:bg-rose-500/10 transition-all" title="Hapus">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                  </button>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    App.refreshIcons();
  },

  openAddGoalModal() {
    const html = `
      <form onsubmit="GoalsView.handleCreateGoal(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Jenis Target Akademik</label>
          <input type="text" id="goal-jenis" required list="goal-presets" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none" placeholder="e.g. Target IPS Semester 3, Target Nilai A PBO">
          <datalist id="goal-presets">
            <option value="Target IPK Kumulatif (≥ 3.80)">
            <option value="Target IPS Semester 3 (≥ 3.85)">
            <option value="Target Nilai A PBO (Skor ≥ 85)">
            <option value="Target Nilai A Basis Data">
            <option value="Target Nilai A Workshop Web">
          </datalist>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Nilai / Patokan Target</label>
            <input type="number" id="goal-nilai" step="0.01" min="0" max="100" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none" placeholder="e.g. 3.85 atau 88">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Tenggat Target</label>
            <input type="date" id="goal-deadline" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none">
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Status Ketercapaian</label>
          <select id="goal-status" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none">
            <option value="Dalam Proses" selected>Dalam Proses</option>
            <option value="Tercapai">Tercapai</option>
            <option value="Belum Tercapai">Belum Tercapai</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Target</button>
        </div>
      </form>
    `;

    App.openGenericModal('Tetapkan Target Akademik Baru', html);
  },

  async handleCreateGoal(e) {
    e.preventDefault();
    const jenis_target = document.getElementById('goal-jenis').value;
    const nilai_target = document.getElementById('goal-nilai').value;
    const deadline = document.getElementById('goal-deadline').value;
    const status = document.getElementById('goal-status').value;

    try {
      await App.api('/goals', {
        method: 'POST',
        body: JSON.stringify({ jenis_target, nilai_target, deadline, status })
      });
      App.closeGenericModal();
      App.toast('Target akademik berhasil ditetapkan!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  openEditGoalModal(goalId) {
    const g = this.goals.find(x => x.id_goal === goalId);
    if (!g) return;

    const html = `
      <form onsubmit="GoalsView.handleUpdateGoal(event, ${g.id_goal})" class="space-y-4">
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Jenis Target Akademik</label>
          <input type="text" id="edit-goal-jenis" value="${g.jenis_target}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none">
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Nilai Target</label>
            <input type="number" id="edit-goal-nilai" step="0.01" min="0" max="100" value="${g.nilai_target}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none">
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Tenggat Target</label>
            <input type="date" id="edit-goal-deadline" value="${g.deadline || ''}" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none">
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Status Ketercapaian</label>
          <select id="edit-goal-status" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] focus:ring-1 focus:ring-[#5e6ad2] outline-none">
            <option value="Dalam Proses" ${g.status === 'Dalam Proses' ? 'selected' : ''}>Dalam Proses</option>
            <option value="Tercapai" ${g.status === 'Tercapai' ? 'selected' : ''}>Tercapai</option>
            <option value="Belum Tercapai" ${g.status === 'Belum Tercapai' ? 'selected' : ''}>Belum Tercapai</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Target Akademik', html);
  },

  async handleUpdateGoal(e, id) {
    e.preventDefault();
    const jenis_target = document.getElementById('edit-goal-jenis').value;
    const nilai_target = document.getElementById('edit-goal-nilai').value;
    const deadline = document.getElementById('edit-goal-deadline').value;
    const status = document.getElementById('edit-goal-status').value;

    try {
      await App.api(`/goals/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ jenis_target, nilai_target, deadline, status })
      });
      App.closeGenericModal();
      App.toast('Target akademik berhasil diperbarui!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async deleteGoal(id) {
    if (!confirm('Hapus target akademik ini?')) return;
    try {
      await App.api(`/goals/${id}`, { method: 'DELETE' });
      App.toast('Target akademik dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  }
};

window.GoalsView = GoalsView;
