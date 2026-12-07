/**
 * Aura Improvement - Study Notes View (Linear Dark Design System)
 */

const NotesView = {
  notes: [],
  courses: [],
  selectedCourseId: '',
  searchQuery: '',

  async render() {
    const container = document.getElementById('view-notes');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98] animate-pulse">Memuat catatan belajar...</div>`;

    try {
      const [notesRes, coursesRes] = await Promise.all([
        App.api('/notes'),
        App.api('/courses')
      ]);

      this.notes = notesRes?.data || [];
      this.courses = coursesRes?.data || [];

      this.renderContent(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat catatan belajar</div>`;
    }
  },

  renderContent(container) {
    let filtered = [...this.notes];

    if (this.selectedCourseId) {
      filtered = filtered.filter(n => String(n.id_course) === String(this.selectedCourseId));
    }

    if (this.searchQuery.trim().length > 0) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(n => n.judul.toLowerCase().includes(q) || n.isi.toLowerCase().includes(q) || n.nama_mk.toLowerCase().includes(q));
    }

    container.innerHTML = `
      <!-- Action & Search Bar -->
      <div class="linear-panel p-4 rounded-2xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        
        <div class="flex flex-1 items-center gap-2">
          <!-- Course Filter Dropdown -->
          <select onchange="NotesView.handleCourseFilter(this.value)" class="px-3 py-2 text-xs bg-[#0a0b0e] border border-[#23252a] text-white rounded-xl focus:border-[#5e6ad2] outline-none">
            <option value="">Semua Mata Kuliah</option>
            ${this.courses.map(c => `<option value="${c.id_course}" ${String(c.id_course) === String(this.selectedCourseId) ? 'selected' : ''}>${c.nama_mk}</option>`).join('')}
          </select>

          <!-- Search Input -->
          <div class="relative flex-1">
            <i data-lucide="search" class="w-4 h-4 text-[#8a8f98] absolute left-3 top-2.5"></i>
            <input type="text" oninput="NotesView.handleSearch(this.value)" value="${this.searchQuery}" placeholder="Cari isi materi atau judul catatan..." class="w-full pl-9 pr-3 py-2 text-xs bg-[#0a0b0e] border border-[#23252a] text-white rounded-xl focus:border-[#5e6ad2] outline-none">
          </div>
        </div>

        <button onclick="NotesView.openAddNoteModal()" class="linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 shrink-0">
          <i data-lucide="plus" class="w-4 h-4"></i>
          Buat Catatan Baru
        </button>
      </div>

      <!-- Notes Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-4">
        ${filtered.length === 0 ? `
          <div class="col-span-full linear-panel p-12 text-center rounded-2xl">
            <i data-lucide="file-text" class="w-12 h-12 text-[#62666d] mx-auto mb-3"></i>
            <h4 class="font-bold text-white text-sm">Belum Ada Catatan Belajar</h4>
            <p class="text-xs text-[#8a8f98] mt-1 max-w-sm mx-auto">Tulis ringkasan rumus, pilar teori, atau catatan praktikum dosen agar siap saat ujian.</p>
            <button onclick="NotesView.openAddNoteModal()" class="mt-4 linear-btn-primary px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i> Buat Catatan Pertama
            </button>
          </div>
        ` : filtered.map(n => `
          <div class="linear-panel p-5 rounded-2xl flex flex-col justify-between space-y-3 cursor-pointer group hover:border-[#2e323b] transition-all" onclick="NotesView.openReadModal(${n.id_note})">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="px-2 py-0.5 rounded text-[10px] font-semibold tracking-wider text-white truncate max-w-[150px]" style="background-color: ${n.warna || '#5e6ad2'}">${n.nama_mk}</span>
                <span class="text-[10px] text-[#8a8f98] font-mono">${new Date(n.tanggal).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
              </div>
              <h3 class="text-sm font-bold text-white group-hover:text-[#828fff] transition-colors leading-snug">${n.judul}</h3>
              <p class="text-xs text-[#8a8f98] mt-2 line-clamp-4 leading-relaxed font-mono text-[11px] bg-[#0a0b0e] p-2.5 rounded-xl border border-[#23252a] whitespace-pre-wrap">${n.isi}</p>
            </div>

            <div class="pt-3 border-t border-[#23252a] flex items-center justify-between text-xs text-[#8a8f98]" onclick="event.stopPropagation()">
              <span class="text-[11px] truncate max-w-[150px] font-medium" style="color: ${n.warna || '#828fff'}">${n.nama_mk}</span>
              <div class="flex items-center gap-1">
                <button onclick="NotesView.openEditNoteModal(${n.id_note})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all" title="Edit">
                  <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                </button>
                <button onclick="NotesView.deleteNote(${n.id_note})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-rose-400 hover:bg-rose-500/10 transition-all" title="Hapus">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    App.refreshIcons();
  },

  handleCourseFilter(cId) {
    this.selectedCourseId = cId;
    this.renderContent(document.getElementById('view-notes'));
  },

  handleSearch(q) {
    this.searchQuery = q;
    this.renderContent(document.getElementById('view-notes'));
  },

  openReadModal(noteId) {
    const n = this.notes.find(x => x.id_note === noteId);
    if (!n) return;

    const html = `
      <div class="space-y-4">
        <div class="flex items-center justify-between pb-3 border-b border-[#23252a]">
          <div>
            <span class="px-2.5 py-1 rounded text-xs font-semibold text-white" style="background-color: ${n.warna || '#5e6ad2'}">${n.nama_mk}</span>
            <span class="text-xs text-[#8a8f98] ml-2">Dibuat: ${new Date(n.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' })}</span>
          </div>
        </div>
        <h2 class="text-lg font-bold text-white leading-snug">${n.judul}</h2>
        <div class="bg-[#0a0b0e] p-4 rounded-xl border border-[#23252a] text-xs sm:text-sm font-mono text-[#d0d6e0] whitespace-pre-wrap leading-relaxed max-h-[60vh] overflow-y-auto">
${n.isi}
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button onclick="NotesView.openEditNoteModal(${n.id_note})" class="px-4 py-2 border border-[#23252a] rounded-lg text-xs font-medium text-[#d0d6e0] hover:text-white hover:bg-white/5">Edit Catatan</button>
          <button onclick="App.closeGenericModal()" class="linear-btn-primary px-4 py-2 rounded-lg text-xs font-semibold">Tutup</button>
        </div>
      </div>
    `;

    App.openGenericModal('Pratinjau Catatan Belajar', html);
  },

  openAddNoteModal() {
    if (this.courses.length === 0) {
      App.toast('Tambahkan mata kuliah terlebih dahulu.', 'warning');
      return;
    }

    const today = new Date().toISOString().split('T')[0];

    const html = `
      <form onsubmit="NotesView.handleCreateNote(event)" class="space-y-4">
        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Mata Kuliah</label>
            <select id="note-course" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
              ${this.courses.map(c => `<option value="${c.id_course}">${c.nama_mk}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Tanggal</label>
            <input type="date" id="note-tanggal" value="${today}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Judul Topik Catatan</label>
          <input type="text" id="note-judul" required placeholder="e.g. Ringkasan 4 Pilar Pemrograman Berorientasi Objek" class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Isi Rangkuman Materi</label>
          <textarea id="note-isi" rows="6" required placeholder="Tuliskan poin-poin materi perkuliahan, kode program, rumus, atau konsep penting..." class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none font-mono text-xs"></textarea>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Catatan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Buat Catatan Belajar Baru', html);
  },

  async handleCreateNote(e) {
    e.preventDefault();
    const id_course = document.getElementById('note-course').value;
    const tanggal = document.getElementById('note-tanggal').value;
    const judul = document.getElementById('note-judul').value;
    const isi = document.getElementById('note-isi').value;

    try {
      await App.api('/notes', {
        method: 'POST',
        body: JSON.stringify({ id_course, tanggal, judul, isi })
      });
      App.closeGenericModal();
      App.toast('Catatan belajar berhasil disimpan!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  openEditNoteModal(noteId) {
    const n = this.notes.find(x => x.id_note === noteId);
    if (!n) return;

    const html = `
      <form onsubmit="NotesView.handleUpdateNote(event, ${n.id_note})" class="space-y-4">
        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Mata Kuliah</label>
            <select id="edit-note-course" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
              ${this.courses.map(c => `<option value="${c.id_course}" ${c.id_course === n.id_course ? 'selected' : ''}>${c.nama_mk}</option>`).join('')}
            </select>
          </div>
          <div>
            <label class="block text-xs font-medium text-[#8a8f98] mb-1">Tanggal</label>
            <input type="date" id="edit-note-tanggal" value="${n.tanggal}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
          </div>
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Judul Topik Catatan</label>
          <input type="text" id="edit-note-judul" value="${n.judul}" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none">
        </div>
        <div>
          <label class="block text-xs font-medium text-[#8a8f98] mb-1">Isi Rangkuman Materi</label>
          <textarea id="edit-note-isi" rows="6" required class="w-full px-3 py-2 text-sm bg-[#0a0b0e] border border-[#23252a] text-white rounded-lg focus:border-[#5e6ad2] outline-none font-mono text-xs">${n.isi}</textarea>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-lg text-sm text-[#8a8f98] hover:text-white hover:bg-white/5 transition-all">Batal</button>
          <button type="submit" class="linear-btn-primary px-4 py-2 rounded-lg text-sm font-semibold">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Catatan Belajar', html);
  },

  async handleUpdateNote(e, id) {
    e.preventDefault();
    const id_course = document.getElementById('edit-note-course').value;
    const tanggal = document.getElementById('edit-note-tanggal').value;
    const judul = document.getElementById('edit-note-judul').value;
    const isi = document.getElementById('edit-note-isi').value;

    try {
      await App.api(`/notes/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ id_course, tanggal, judul, isi })
      });
      App.closeGenericModal();
      App.toast('Catatan berhasil diperbarui!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async deleteNote(id) {
    if (!confirm('Hapus catatan belajar ini?')) return;
    try {
      await App.api(`/notes/${id}`, { method: 'DELETE' });
      App.toast('Catatan berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  }
};

window.NotesView = NotesView;
