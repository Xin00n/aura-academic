/**
 * Aura Improvement - Tasks & Deadline Management View (Linear Dark Style)
 */

const TasksView = {
  tasks: [],
  courses: [],
  filterStatus: 'Semua',
  filterPriority: 'Semua',
  searchQuery: '',

  async render() {
    const container = document.getElementById('view-tasks');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98]">Memuat data tugas...</div>`;

    try {
      const [tasksRes, coursesRes] = await Promise.all([
        App.api('/tasks'),
        App.api('/courses')
      ]);

      this.tasks = tasksRes?.data || [];
      this.courses = coursesRes?.data || [];

      this.renderTaskList(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat tugas</div>`;
    }
  },

  renderTaskList(container) {
    let filtered = [...this.tasks];

    if (this.filterStatus !== 'Semua') {
      filtered = filtered.filter(t => t.status === this.filterStatus);
    }

    if (this.filterPriority !== 'Semua') {
      filtered = filtered.filter(t => t.prioritas === this.filterPriority);
    }

    if (this.searchQuery.trim().length > 0) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(t => t.judul.toLowerCase().includes(q) || (t.deskripsi && t.deskripsi.toLowerCase().includes(q)) || t.nama_mk.toLowerCase().includes(q));
    }

    const completedCount = this.tasks.filter(t => t.status === 'Selesai').length;
    const pendingCount = this.tasks.length - completedCount;

    container.innerHTML = `
      <!-- Top Action Bar -->
      <div class="linear-panel p-4 rounded-2xl space-y-4">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <!-- Filters -->
          <div class="flex flex-wrap items-center gap-1.5">
            ${['Semua', 'Belum Selesai', 'Dalam Proses', 'Selesai'].map(s => `
              <button onclick="TasksView.setFilterStatus('${s}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${this.filterStatus === s ? 'bg-[#5e6ad2] text-white shadow-xs' : 'bg-[#15161e] text-[#8a8f98] hover:text-white border border-[#23252a]'}">
                ${s}
              </button>
            `).join('')}
          </div>

          <!-- Add Task Button -->
          <button onclick="TasksView.openAddTaskModal()" class="w-full sm:w-auto px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-xs font-bold shadow-[0_0_20px_rgba(94,106,210,0.3)] flex items-center justify-center gap-2 shrink-0">
            <i data-lucide="plus" class="w-4 h-4"></i>
            Tambah Tugas Baru
          </button>
        </div>

        <!-- Search & Secondary Filter Bar -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-[#23252a]">
          <div class="sm:col-span-2 relative">
            <i data-lucide="search" class="w-4 h-4 text-[#62666d] absolute left-3 top-2.5"></i>
            <input type="text" oninput="TasksView.handleSearch(this.value)" value="${this.searchQuery}" placeholder="Cari judul tugas, mata kuliah, atau deskripsi..." class="w-full pl-9 pr-3 py-2 text-xs bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
          <div>
            <select onchange="TasksView.setFilterPriority(this.value)" class="w-full px-3 py-2 text-xs bg-[#15161e] border border-[#23252a] text-[#d0d6e0] rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
              <option value="Semua" ${this.filterPriority === 'Semua' ? 'selected' : ''}>Semua Prioritas</option>
              <option value="Tinggi" ${this.filterPriority === 'Tinggi' ? 'selected' : ''}>Prioritas Tinggi</option>
              <option value="Sedang" ${this.filterPriority === 'Sedang' ? 'selected' : ''}>Prioritas Sedang</option>
              <option value="Rendah" ${this.filterPriority === 'Rendah' ? 'selected' : ''}>Prioritas Rendah</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Quick Summary Stats -->
      <div class="grid grid-cols-3 gap-3">
        <div class="linear-panel rounded-2xl p-4 text-center">
          <span class="text-[10px] font-bold text-[#8a8f98] uppercase">Total Tugas</span>
          <div class="text-xl font-black text-white mt-1">${this.tasks.length}</div>
        </div>
        <div class="linear-panel rounded-2xl p-4 text-center">
          <span class="text-[10px] font-bold text-amber-400 uppercase">Pending / Proses</span>
          <div class="text-xl font-black text-amber-400 mt-1">${pendingCount}</div>
        </div>
        <div class="linear-panel rounded-2xl p-4 text-center">
          <span class="text-[10px] font-bold text-emerald-400 uppercase">Tuntas Diselesaikan</span>
          <div class="text-xl font-black text-emerald-400 mt-1">${completedCount}</div>
        </div>
      </div>

      <!-- Tasks List / Cards -->
      <div class="space-y-2.5 mt-4">
        ${filtered.length === 0 ? `
          <div class="linear-panel rounded-2xl p-12 text-center">
            <i data-lucide="check-circle" class="w-12 h-12 text-[#62666d] mx-auto mb-3"></i>
            <h4 class="font-bold text-white text-sm">Tidak Ada Tugas yang Ditemukan</h4>
            <p class="text-xs text-[#8a8f98] mt-1">Coba sesuaikan kata kunci pencarian atau filter status.</p>
          </div>
        ` : filtered.map(t => {
          const isDone = t.status === 'Selesai';
          return `
            <div class="linear-panel linear-card-hover rounded-2xl p-4 sm:p-4.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${isDone ? 'opacity-50' : ''}">
              
              <div class="flex items-start gap-3.5 min-w-0 flex-1">
                <!-- Checkbox Toggle -->
                <button onclick="TasksView.toggleStatus(${t.id_task})" class="mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center transition-all shrink-0 ${isDone ? 'bg-[#5e6ad2] border-[#5e6ad2] text-white shadow-[0_0_10px_rgba(94,106,210,0.4)]' : 'border-[#34343a] hover:border-[#5e6ad2] bg-[#15161e]'}">
                  ${isDone ? '<i data-lucide="check" class="w-3.5 h-3.5"></i>' : ''}
                </button>

                <!-- Task Details -->
                <div class="min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-[10px] font-bold px-2 py-0.5 rounded-md text-white shadow-2xs" style="background-color: ${t.warna || '#5e6ad2'}">${t.nama_mk}</span>
                    <h4 class="text-sm font-bold text-white ${isDone ? 'line-through text-[#62666d]' : ''}">${t.judul}</h4>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${t.prioritas === 'Tinggi' ? 'badge-priority-tinggi' : (t.prioritas === 'Sedang' ? 'badge-priority-sedang' : 'badge-priority-rendah')}">${t.prioritas}</span>
                    <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#1c1d27] text-[#8a8f98] border border-[#23252a]">${t.status}</span>
                  </div>

                  ${t.deskripsi ? `<p class="text-xs text-[#8a8f98] mt-1.5 line-clamp-2">${t.deskripsi}</p>` : ''}

                  <!-- Deadline Info -->
                  <div class="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-[#8a8f98]">
                    <span class="flex items-center gap-1 font-medium ${t.deadline_status === 'overdue' || t.diff_hours <= 24 ? 'text-rose-400 font-bold' : (t.diff_days <= 3 ? 'text-amber-400 font-semibold' : '')}">
                      <i data-lucide="clock" class="w-3.5 h-3.5"></i>
                      Batas Waktu: ${new Date(t.deadline).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                    <span>•</span>
                    <span class="font-medium" style="color: ${t.warna || '#5e6ad2'}">${t.nama_mk}</span>
                  </div>
                </div>
              </div>

              <!-- Right: Urgency Badge & Actions -->
              <div class="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-0 border-[#23252a] shrink-0">
                ${isDone ? `
                  <span class="px-2.5 py-1 rounded-xl text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                    <i data-lucide="check-circle" class="w-3.5 h-3.5"></i> Tuntas
                  </span>
                ` : (t.deadline_status === 'overdue' ? `
                  <span class="px-2.5 py-1 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse flex items-center gap-1">
                    <i data-lucide="alert-triangle" class="w-3.5 h-3.5"></i> Terlewat!
                  </span>
                ` : (t.diff_hours <= 24 ? `
                  <span class="px-2.5 py-1 rounded-xl text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 animate-pulse flex items-center gap-1">
                    <i data-lucide="alert-circle" class="w-3.5 h-3.5"></i> Deadline Hari Ini!
                  </span>
                ` : (t.diff_days <= 3 ? `
                  <span class="px-2.5 py-1 rounded-xl text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <i data-lucide="clock" class="w-3.5 h-3.5"></i> ${t.diff_days} hari lagi
                  </span>
                ` : `
                  <span class="px-2.5 py-1 rounded-xl text-xs font-semibold bg-[#15161e] text-[#8a8f98] border border-[#23252a]">
                    ${t.diff_days} hari lagi
                  </span>
                `)))}

                <!-- Action buttons -->
                <button onclick="TasksView.openEditTaskModal(${t.id_task})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-[#5e6ad2] hover:bg-[#15161e] transition-all" title="Edit">
                  <i data-lucide="edit-3" class="w-4 h-4"></i>
                </button>
                <button onclick="TasksView.deleteTask(${t.id_task})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-rose-400 hover:bg-rose-500/10 transition-all" title="Hapus">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>

            </div>
          `;
        }).join('')}
      </div>
    `;

    App.refreshIcons();
  },

  setFilterStatus(s) {
    this.filterStatus = s;
    this.renderTaskList(document.getElementById('view-tasks'));
  },

  setFilterPriority(p) {
    this.filterPriority = p;
    this.renderTaskList(document.getElementById('view-tasks'));
  },

  handleSearch(q) {
    this.searchQuery = q;
    this.renderTaskList(document.getElementById('view-tasks'));
  },

  async toggleStatus(id) {
    try {
      const res = await App.api(`/tasks/${id}/toggle`, { method: 'PATCH' });
      if (res && res.data) {
        if (res.data.status === 'Selesai') {
          App.launchConfetti();
          App.playAudioChime();
        }
        App.toast(res.message, 'success');
        this.render();
      }
    } catch (e) {
      // handled
    }
  },

  openAddTaskModal() {
    if (this.courses.length === 0) {
      App.toast('Silakan tambahkan mata kuliah terlebih dahulu sebelum membuat tugas.', 'warning');
      return;
    }

    const defaultDeadline = new Date();
    defaultDeadline.setDate(defaultDeadline.getDate() + 3);
    const deadlineVal = defaultDeadline.toISOString().slice(0, 16);

    const html = `
      <form onsubmit="TasksView.handleCreateTask(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Mata Kuliah</label>
          <select id="task-course" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
            ${this.courses.map(c => `<option value="${c.id_course}">${c.nama_mk}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Judul Tugas</label>
          <input type="text" id="task-judul" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="e.g. Implementasi Interface OOP">
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Deskripsi & Instruksi Pengerjaan</label>
          <textarea id="task-deskripsi" rows="3" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="Rincian petunjuk pengumpulan tugas, kriteria, link git, dll..."></textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Deadline Pengumpulan</label>
            <input type="datetime-local" id="task-deadline" required value="${deadlineVal}" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Prioritas</label>
            <select id="task-prioritas" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
              <option value="Tinggi">Tinggi (Mendesak / Bobot Besar)</option>
              <option value="Sedang" selected>Sedang (Standar)</option>
              <option value="Rendah">Rendah (Fleksibel)</option>
            </select>
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Tugas</button>
        </div>
      </form>
    `;

    App.openGenericModal('Tambah Tugas Baru', html);
  },

  async handleCreateTask(e) {
    e.preventDefault();
    const id_course = document.getElementById('task-course').value;
    const judul = document.getElementById('task-judul').value;
    const deskripsi = document.getElementById('task-deskripsi').value;
    const deadline = document.getElementById('task-deadline').value;
    const prioritas = document.getElementById('task-prioritas').value;

    try {
      await App.api('/tasks', {
        method: 'POST',
        body: JSON.stringify({ id_course, judul, deskripsi, deadline, prioritas })
      });
      App.closeGenericModal();
      App.toast('Tugas baru berhasil ditambahkan!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  openEditTaskModal(taskId) {
    const t = this.tasks.find(x => x.id_task === taskId);
    if (!t) return;

    const deadlineVal = t.deadline ? t.deadline.replace(' ', 'T').slice(0, 16) : '';

    const html = `
      <form onsubmit="TasksView.handleUpdateTask(event, ${t.id_task})" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Mata Kuliah</label>
          <select id="edit-task-course" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
            ${this.courses.map(c => `<option value="${c.id_course}" ${c.id_course === t.id_course ? 'selected' : ''}>${c.nama_mk}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Judul Tugas</label>
          <input type="text" id="edit-task-judul" value="${t.judul}" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Deskripsi</label>
          <textarea id="edit-task-deskripsi" rows="3" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">${t.deskripsi || ''}</textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Deadline</label>
            <input type="datetime-local" id="edit-task-deadline" required value="${deadlineVal}" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Prioritas</label>
            <select id="edit-task-prioritas" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
              <option value="Tinggi" ${t.prioritas === 'Tinggi' ? 'selected' : ''}>Tinggi</option>
              <option value="Sedang" ${t.prioritas === 'Sedang' ? 'selected' : ''}>Sedang</option>
              <option value="Rendah" ${t.prioritas === 'Rendah' ? 'selected' : ''}>Rendah</option>
            </select>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Status</label>
          <select id="edit-task-status" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
            <option value="Belum Selesai" ${t.status === 'Belum Selesai' ? 'selected' : ''}>Belum Selesai</option>
            <option value="Dalam Proses" ${t.status === 'Dalam Proses' ? 'selected' : ''}>Dalam Proses</option>
            <option value="Selesai" ${t.status === 'Selesai' ? 'selected' : ''}>Selesai</option>
          </select>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Tugas', html);
  },

  async handleUpdateTask(e, id) {
    e.preventDefault();
    const id_course = document.getElementById('edit-task-course').value;
    const judul = document.getElementById('edit-task-judul').value;
    const deskripsi = document.getElementById('edit-task-deskripsi').value;
    const deadline = document.getElementById('edit-task-deadline').value;
    const prioritas = document.getElementById('edit-task-prioritas').value;
    const status = document.getElementById('edit-task-status').value;

    try {
      await App.api(`/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ id_course, judul, deskripsi, deadline, prioritas, status })
      });
      App.closeGenericModal();
      App.toast('Tugas berhasil diperbarui!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async deleteTask(id) {
    if (!confirm('Hapus tugas ini?')) return;
    try {
      await App.api(`/tasks/${id}`, { method: 'DELETE' });
      App.toast('Tugas berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  }
};

window.TasksView = TasksView;
