/**
 * Aura Improvement - Courses & Schedules View (Linear Dark Style)
 */

const CoursesView = {
  courses: [],
  schedules: [],
  activeTab: 'courses',

  async render() {
    const container = document.getElementById('view-courses');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98]">Memuat data perkuliahan...</div>`;

    try {
      const [coursesRes, schedulesRes] = await Promise.all([
        App.api('/courses'),
        App.api('/schedules')
      ]);

      this.courses = coursesRes?.data || [];
      this.schedules = schedulesRes?.data || [];

      this.renderTabs(container);
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat mata kuliah</div>`;
    }
  },

  renderTabs(container) {
    container.innerHTML = `
      <!-- Header Action Bar -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#0f1015] p-3.5 rounded-2xl border border-[#23252a]">
        <div class="flex items-center gap-1.5 w-full sm:w-auto">
          <button onclick="CoursesView.switchTab('courses')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'courses' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'bg-[#15161e] text-[#8a8f98] hover:text-white border border-[#23252a]'}">
            Daftar Mata Kuliah (${this.courses.length})
          </button>
          <button onclick="CoursesView.switchTab('schedules')" class="px-4 py-2 rounded-xl text-xs font-bold transition-all ${this.activeTab === 'schedules' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'bg-[#15161e] text-[#8a8f98] hover:text-white border border-[#23252a]'}">
            Jadwal Kuliah Mingguan (${this.schedules.length})
          </button>
        </div>

        <div class="flex items-center gap-2 w-full sm:w-auto">
          ${this.activeTab === 'courses' ? `
            <button onclick="CoursesView.openAddCourseModal()" class="w-full sm:w-auto px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-xs font-bold shadow-[0_0_20px_rgba(94,106,210,0.3)] flex items-center justify-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i>
              Tambah Mata Kuliah
            </button>
          ` : `
            <button onclick="CoursesView.openAddScheduleModal()" class="w-full sm:w-auto px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-xs font-bold shadow-[0_0_20px_rgba(94,106,210,0.3)] flex items-center justify-center gap-2">
              <i data-lucide="plus" class="w-4 h-4"></i>
              Tambah Jadwal Baru
            </button>
          `}
        </div>
      </div>

      <!-- Tab Content -->
      <div id="course-tab-content">
        ${this.activeTab === 'courses' ? this.renderCoursesTab() : this.renderSchedulesTab()}
      </div>
    `;

    App.refreshIcons();
  },

  switchTab(tab) {
    this.activeTab = tab;
    this.renderTabs(document.getElementById('view-courses'));
  },

  renderCoursesTab() {
    if (this.courses.length === 0) {
      return `
        <div class="linear-panel rounded-2xl p-12 text-center mt-6">
          <i data-lucide="book-open" class="w-12 h-12 text-[#62666d] mx-auto mb-3"></i>
          <h4 class="font-bold text-white text-base">Belum Ada Mata Kuliah</h4>
          <p class="text-xs text-[#8a8f98] mt-1 max-w-sm mx-auto">Tambahkan mata kuliah yang Anda tempuh semester ini untuk mulai mengelola tugas, nilai, dan jadwal.</p>
          <button onclick="CoursesView.openAddCourseModal()" class="mt-4 px-4 py-2 bg-[#5e6ad2] text-white rounded-xl text-xs font-bold inline-flex items-center gap-2">
            <i data-lucide="plus" class="w-4 h-4"></i> Tambah Mata Kuliah Pertama
          </button>
        </div>
      `;
    }

    return `
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
        ${this.courses.map(c => `
          <div class="linear-panel linear-card-hover rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden group">
            <div class="absolute top-0 left-0 right-0 h-1" style="background-color: ${c.warna || '#5e6ad2'}"></div>
            
            <div>
              <div class="flex items-center justify-between mb-3">
                <span class="px-2.5 py-1 rounded-lg text-[11px] font-bold text-white shadow-xs flex items-center gap-1.5" style="background-color: ${c.warna || '#5e6ad2'}">
                  <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
                  Mata Kuliah
                </span>
                <span class="text-xs font-medium text-[#8a8f98]">${c.schedules ? c.schedules.length : 0} sesi jadwal</span>
              </div>

              <h3 class="text-base font-bold text-white group-hover:text-[#828fff] transition-colors leading-snug">${c.nama_mk}</h3>
              <p class="text-xs text-[#8a8f98] mt-1.5 flex items-center gap-1.5">
                <i data-lucide="user" class="w-3.5 h-3.5 text-[#62666d]"></i>
                ${c.dosen || 'Dosen Pengampu'}
              </p>

              <!-- Grade & Task Badges -->
              <div class="mt-4 pt-3 border-t border-[#23252a] flex items-center justify-between text-xs">
                <div>
                  <span class="text-[10px] text-[#62666d] uppercase font-semibold block">Nilai Akhir</span>
                  <span class="font-extrabold text-white">${c.final_score !== null ? `${c.final_score} (${c.grade_letter})` : '<span class="text-[#62666d] font-normal">Belum ada</span>'}</span>
                </div>
                <div class="text-right">
                  <span class="text-[10px] text-[#62666d] uppercase font-semibold block">Tugas Pending</span>
                  <span class="font-bold ${c.pending_tasks_count > 0 ? 'text-amber-400' : 'text-[#62666d]'}">${c.pending_tasks_count} tugas</span>
                </div>
              </div>
            </div>

            <!-- Card Actions -->
            <div class="mt-4 pt-3 border-t border-[#23252a] flex items-center justify-between">
              <span class="text-[11px] text-[#62666d]">${c.schedules ? c.schedules.length : 0} sesi jadwal/minggu</span>
              <div class="flex items-center gap-1">
                <button onclick="CoursesView.openEditCourseModal(${c.id_course})" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-[#5e6ad2] hover:bg-[#15161e] transition-all" title="Edit">
                  <i data-lucide="edit-3" class="w-4 h-4"></i>
                </button>
                <button onclick="CoursesView.deleteCourse(${c.id_course}, '${c.nama_mk}')" class="p-1.5 rounded-lg text-[#8a8f98] hover:text-rose-400 hover:bg-rose-500/10 transition-all" title="Hapus">
                  <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderSchedulesTab() {
    const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];

    return `
      <div class="space-y-4 mt-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          ${days.map(day => {
            const daySchedules = this.schedules.filter(s => s.hari === day);
            return `
              <div class="linear-panel rounded-2xl overflow-hidden flex flex-col">
                <div class="bg-[#15161e] px-4 py-2.5 border-b border-[#23252a] flex items-center justify-between">
                  <h4 class="font-bold text-xs text-white uppercase tracking-wider">${day}</h4>
                  <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${daySchedules.length > 0 ? 'bg-[#5e6ad2]/20 text-[#828fff] border border-[#5e6ad2]/30' : 'bg-[#1c1d27] text-[#62666d]'}">
                    ${daySchedules.length} Kuliah
                  </span>
                </div>
                
                <div class="p-3 flex-1 space-y-2">
                  ${daySchedules.length === 0 ? `
                    <div class="py-6 text-center text-[11px] text-[#62666d] italic">Tidak ada perkuliahan</div>
                  ` : daySchedules.map(s => `
                    <div class="p-3 rounded-xl border border-[#23252a] bg-[#15161e]/50 hover:bg-[#15161e] transition-all relative group">
                      <div class="flex items-center justify-between">
                        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${s.warna || '#5e6ad2'}"></span>
                        <span class="text-[10px] font-bold text-[#d0d6e0] bg-[#08090c] px-2 py-0.5 rounded border border-[#23252a] font-mono">${s.jam_mulai} - ${s.jam_selesai}</span>
                      </div>
                      <h5 class="text-xs font-bold text-white mt-1.5 leading-snug">${s.nama_mk}</h5>
                      <div class="flex items-center justify-between mt-2 text-[10px] text-[#8a8f98]">
                        <span class="flex items-center gap-1 truncate max-w-[170px]">
                          <i data-lucide="map-pin" class="w-3 h-3 text-[#62666d] shrink-0"></i> ${s.ruangan || 'Ruang Kuliah'}
                        </span>
                        <button onclick="CoursesView.deleteSchedule(${s.id_schedule})" class="text-rose-400 hover:text-rose-300 opacity-0 group-hover:opacity-100 transition-opacity">
                          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                        </button>
                      </div>
                    </div>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  },

  openAddCourseModal() {
    const html = `
      <form onsubmit="CoursesView.handleCreateCourse(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Nama Mata Kuliah</label>
          <input type="text" id="course-nama" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="e.g. Pemrograman Berorientasi Objek">
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Dosen Pengampu</label>
            <input type="text" id="course-dosen" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="e.g. Yunia Ikawati, S.ST, M.Tr.Kom.">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Warna Label</label>
            <input type="color" id="course-warna" value="#5e6ad2" class="w-full h-9 p-1 bg-[#15161e] border border-[#23252a] rounded-xl cursor-pointer">
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Mata Kuliah</button>
        </div>
      </form>
    `;

    App.openGenericModal('Tambah Mata Kuliah Baru', html);
  },

  async handleCreateCourse(e) {
    e.preventDefault();
    const nama_mk = document.getElementById('course-nama').value;
    const warna = document.getElementById('course-warna').value;
    const dosen = document.getElementById('course-dosen').value;

    try {
      await App.api('/courses', {
        method: 'POST',
        body: JSON.stringify({ nama_mk, warna, dosen })
      });
      App.closeGenericModal();
      App.toast('Mata kuliah berhasil ditambahkan!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  openEditCourseModal(courseId) {
    const c = this.courses.find(x => x.id_course === courseId);
    if (!c) return;

    const html = `
      <form onsubmit="CoursesView.handleUpdateCourse(event, ${c.id_course})" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Nama Mata Kuliah</label>
          <input type="text" id="edit-course-nama" value="${c.nama_mk}" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div class="col-span-2">
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Dosen Pengampu</label>
            <input type="text" id="edit-course-dosen" value="${c.dosen || ''}" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="e.g. Yunia Ikawati, S.ST, M.Tr.Kom.">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Warna Label</label>
            <input type="color" id="edit-course-warna" value="${c.warna || '#5e6ad2'}" class="w-full h-9 p-1 bg-[#15161e] border border-[#23252a] rounded-xl cursor-pointer">
          </div>
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Perubahan</button>
        </div>
      </form>
    `;

    App.openGenericModal('Edit Data Mata Kuliah', html);
  },

  async handleUpdateCourse(e, id) {
    e.preventDefault();
    const nama_mk = document.getElementById('edit-course-nama').value;
    const warna = document.getElementById('edit-course-warna').value;
    const dosen = document.getElementById('edit-course-dosen').value;

    try {
      await App.api(`/courses/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ nama_mk, warna, dosen })
      });
      App.closeGenericModal();
      App.toast('Mata kuliah berhasil diperbarui!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async deleteCourse(id, name) {
    if (!confirm(`Hapus mata kuliah "${name}" beserta seluruh data nilai dan jadwal terkait?`)) return;

    try {
      await App.api(`/courses/${id}`, { method: 'DELETE' });
      App.toast('Mata kuliah berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  },

  openAddScheduleModal() {
    if (this.courses.length === 0) {
      App.toast('Tambahkan mata kuliah terlebih dahulu sebelum membuat jadwal.', 'warning');
      return;
    }

    const html = `
      <form onsubmit="CoursesView.handleCreateSchedule(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Pilih Mata Kuliah</label>
          <select id="sch-course" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
            ${this.courses.map(c => `<option value="${c.id_course}">${c.nama_mk}</option>`).join('')}
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Hari Perkuliahan</label>
          <select id="sch-hari" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
            <option value="Senin">Senin</option>
            <option value="Selasa">Selasa</option>
            <option value="Rabu">Rabu</option>
            <option value="Kamis">Kamis</option>
            <option value="Jumat">Jumat</option>
            <option value="Sabtu">Sabtu</option>
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Jam Mulai</label>
            <input type="time" id="sch-mulai" value="08:00" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Jam Selesai</label>
            <input type="time" id="sch-selesai" value="10:30" required class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Ruangan / Laboratorium</label>
          <input type="text" id="sch-ruangan" placeholder="e.g. Lab Komputer 2" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Jadwal</button>
        </div>
      </form>
    `;

    App.openGenericModal('Tambah Jadwal Kuliah Baru', html);
  },

  async handleCreateSchedule(e) {
    e.preventDefault();
    const id_course = document.getElementById('sch-course').value;
    const hari = document.getElementById('sch-hari').value;
    const jam_mulai = document.getElementById('sch-mulai').value;
    const jam_selesai = document.getElementById('sch-selesai').value;
    const ruangan = document.getElementById('sch-ruangan').value;

    if (jam_mulai >= jam_selesai) {
      App.toast('Jam mulai harus lebih awal dari jam selesai.', 'warning');
      return;
    }

    // Client-side conflict detection to prevent overlapping schedules
    const conflict = this.schedules.find(s => 
      s.hari === hari && s.jam_mulai < jam_selesai && s.jam_selesai > jam_mulai
    );
    if (conflict) {
      App.toast(`Jadwal bentrok! Pada hari ${hari} pukul ${conflict.jam_mulai} - ${conflict.jam_selesai} sudah ada jadwal untuk mata kuliah '${conflict.nama_mk}'. Silakan atur waktu lain agar tidak bertabrakan.`, 'error');
      return;
    }

    try {
      await App.api('/schedules', {
        method: 'POST',
        body: JSON.stringify({ id_course, hari, jam_mulai, jam_selesai, ruangan })
      });
      App.closeGenericModal();
      App.toast('Jadwal kuliah berhasil ditambahkan!', 'success');
      this.render();
    } catch (e) {
      // toast shown in api()
    }
  },

  async deleteSchedule(id) {
    if (!confirm('Hapus jadwal kuliah ini?')) return;
    try {
      await App.api(`/schedules/${id}`, { method: 'DELETE' });
      App.toast('Jadwal berhasil dihapus', 'info');
      this.render();
    } catch (e) {
      // handled
    }
  }
};

window.CoursesView = CoursesView;
