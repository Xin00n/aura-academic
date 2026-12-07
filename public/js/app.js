/**
 * Aura Improvement - Core App Framework
 */

const App = {
  currentUser: null,
  token: localStorage.getItem('aura_token') || null,
  currentView: (window.location.hash && window.location.hash !== '#landing') ? window.location.hash.replace('#', '') : 'landing',

  // Initialize App
  async init() {
    this.refreshIcons();

    const hash = window.location.hash.replace('#', '');
    const validViews = ['landing', 'dashboard', 'courses', 'tasks', 'grades', 'goals', 'notes', 'timer', 'score', 'ai', 'tips', 'docs', 'admin', 'signin', 'login', 'register'];
    
    if (hash && validViews.includes(hash)) {
      this.currentView = hash;
    }

    window.addEventListener('hashchange', () => {
      const h = window.location.hash.replace('#', '');
      if (h && validViews.includes(h)) {
        if (this.currentView !== h) this.navigate(h);
      } else if (!h || h === 'landing') {
        this.navigate('landing');
      }
    });

    const urlParams = new URLSearchParams(window.location.search);
    const demoParam = urlParams.get('demo');
    const themeParam = urlParams.get('theme');
    if (themeParam && window.ThemeController) {
      ThemeController.setTheme(themeParam, false);
    }

    if (demoParam === 'admin') {
      await this.quickDemoLogin('admin@aura.ac.id');
    } else if (demoParam === 'revano') {
      await this.quickDemoLogin('revano@aura.ac.id');
    } else if (demoParam === 'galang') {
      await this.quickDemoLogin('galang@aura.ac.id');
    } else if (hash && hash !== 'landing' && validViews.includes(hash)) {
      if (!this.token) {
        await this.quickDemoLogin('galang@aura.ac.id');
      } else {
        await this.loadUserProfile();
      }
      this.navigate(hash);
    } else {
      // Default to landing page
      if (this.token) {
        this.loadUserProfile().catch(() => {});
      }
      this.currentView = 'landing';
      this.navigate('landing');
    }
  },

  // Lucide Icons refresher
  refreshIcons() {
    if (window.lucide) {
      lucide.createIcons();
    }
  },

  // API Client with automatic Authorization header
  async api(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(`/api${endpoint}`, {
        ...options,
        headers
      });

      const data = await response.json();

      if (response.status === 401) {
        this.logout('Sesi Anda telah kedaluwarsa. Silakan masuk kembali.');
        return null;
      }

      if (!response.ok) {
        throw new Error(data.message || 'Terjadi kesalahan sistem.');
      }

      return data;
    } catch (err) {
      this.toast(err.message, 'error');
      throw err;
    }
  },

  // User Profile
  async loadUserProfile() {
    try {
      const res = await this.api('/auth/me');
      if (res && res.data) {
        this.currentUser = res.data;
        this.updateUserUI();
        this.showAuthModal(false);
        this.navigate(this.currentView);
        this.loadNotifications();
      }
    } catch (e) {
      this.showAuthModal(true);
    }
  },

  updateUserUI() {
    if (!this.currentUser) return;
    const nameEl = document.getElementById('user-nama');
    const roleEl = document.getElementById('user-role-badge');
    const avatarEl = document.getElementById('user-avatar');

    if (nameEl) nameEl.textContent = this.currentUser.nama;
    if (roleEl) {
      roleEl.textContent = `${this.currentUser.role.toUpperCase()} • ${this.currentUser.nim || this.currentUser.prodi || ''}`;
      if (this.currentUser.role === 'admin') {
        roleEl.className = 'text-[10px] text-purple-600 font-bold uppercase';
      } else {
        roleEl.className = 'text-[10px] text-indigo-600 font-bold uppercase';
      }
    }
    if (avatarEl && this.currentUser.avatar) {
      avatarEl.src = this.currentUser.avatar;
    }

    // Toggle admin nav section vs student nav section
    const adminNav = document.getElementById('nav-section-admin');
    const studentNav = document.getElementById('nav-section-student');

    if (this.currentUser.role === 'admin') {
      if (adminNav) adminNav.classList.remove('hidden');
      if (studentNav) studentNav.classList.add('hidden');
    } else {
      if (adminNav) adminNav.classList.add('hidden');
      if (studentNav) studentNav.classList.remove('hidden');
    }
  },

  // Auth UI Handling (Routes to dedicated /users/sign_in page identical to Kilo.ai)
  showAuthModal(show) {
    if (show) {
      window.location.href = '/users/sign_in';
      return;
    }
    const modal = document.getElementById('auth-modal');
    if (modal) {
      modal.classList.add('hidden');
    }
    this.refreshIcons();
  },

  showAuthTab(tab) {
    const loginForm = document.getElementById('form-login');
    const regForm = document.getElementById('form-register');
    const tabLogin = document.getElementById('tab-btn-login');
    const tabReg = document.getElementById('tab-btn-register');
    const authTitle = document.getElementById('auth-title');
    const authSubtitle = document.getElementById('auth-subtitle');
    const switchBtn = document.getElementById('auth-switch-btn');

    if (tab === 'login') {
      if (loginForm) loginForm.classList.remove('hidden');
      if (regForm) regForm.classList.add('hidden');
      if (tabLogin) tabLogin.className = 'flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-white/10 text-white shadow-sm transition-all';
      if (tabReg) tabReg.className = 'flex-1 py-1.5 text-center text-xs font-semibold rounded-lg text-zinc-400 hover:text-white transition-all';
      if (authTitle) authTitle.textContent = 'Welcome.';
      if (authSubtitle) authSubtitle.textContent = 'Sign in or create an account to get started';
      if (switchBtn) switchBtn.innerHTML = `Don't have an account? <span class="text-amber-400 font-semibold underline underline-offset-4">Sign up</span>`;
    } else {
      if (loginForm) loginForm.classList.add('hidden');
      if (regForm) regForm.classList.remove('hidden');
      if (tabReg) tabReg.className = 'flex-1 py-1.5 text-center text-xs font-semibold rounded-lg bg-white/10 text-white shadow-sm transition-all';
      if (tabLogin) tabLogin.className = 'flex-1 py-1.5 text-center text-xs font-semibold rounded-lg text-zinc-400 hover:text-white transition-all';
      if (authTitle) authTitle.textContent = 'Create an account.';
      if (authSubtitle) authSubtitle.textContent = 'Enter your student details to start farming Aura';
      if (switchBtn) switchBtn.innerHTML = `Already have an account? <span class="text-amber-400 font-semibold underline underline-offset-4">Sign in</span>`;
    }
    this.refreshIcons();
  },

  toggleAuthMode() {
    const regForm = document.getElementById('form-register');
    const isRegisterHidden = regForm && regForm.classList.contains('hidden');
    this.showAuthTab(isRegisterHidden ? 'register' : 'login');
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    try {
      const res = await this.api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });

      if (res && res.data) {
        this.token = res.data.token;
        this.currentUser = res.data.user;
        localStorage.setItem('aura_token', this.token);
        this.toast(`Selamat datang kembali, ${this.currentUser.nama}!`, 'success');
        this.showAuthModal(false);
        this.updateUserUI();
        this.navigate('dashboard');
        this.loadNotifications();
      }
    } catch (err) {
      // toast shown in api()
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const nama = document.getElementById('reg-nama').value;
    const nim = document.getElementById('reg-nim').value;
    const prodi = document.getElementById('reg-prodi').value;
    const semester = document.getElementById('reg-semester').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-password').value;

    try {
      const res = await this.api('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ nama, nim, prodi, semester, email, password })
      });

      if (res && res.data) {
        this.token = res.data.token;
        this.currentUser = res.data.user;
        localStorage.setItem('aura_token', this.token);
        this.toast(`Akun berhasil dibuat. Selamat datang di Aura, ${this.currentUser.nama}!`, 'success');
        this.showAuthModal(false);
        this.updateUserUI();
        this.navigate('dashboard');
      }
    } catch (err) {
      // error shown in api()
    }
  },

  // 1-Click Demo Switcher
  async quickDemoLogin(email) {
    try {
      const res = await this.api('/auth/quick-switch', {
        method: 'POST',
        body: JSON.stringify({ email })
      });

      if (res && res.data) {
        this.token = res.data.token;
        this.currentUser = res.data.user;
        localStorage.setItem('aura_token', this.token);
        this.toast(`Beralih ke akun: ${this.currentUser.nama} (${this.currentUser.role})`, 'info');
        this.showAuthModal(false);
        this.updateUserUI();
        const targetView = (this.currentView && this.currentView !== 'dashboard' && this.currentView !== 'landing') ? this.currentView : (this.currentUser.role === 'admin' ? 'admin' : 'dashboard');
        this.navigate(targetView);
        this.loadNotifications();
      }
    } catch (e) {
      this.toast('Gagal beralih demo akun', 'error');
    }
  },

  logout(message = 'Anda telah keluar dari aplikasi.') {
    this.token = null;
    this.currentUser = null;
    localStorage.removeItem('aura_token');
    this.toast(message, 'info');
    this.navigate('landing');
  },

  // SPA Navigation Router
  navigate(viewName) {
    if (!viewName || viewName === '/' || viewName === 'landing') {
      viewName = 'landing';
      try {
        if (window.location.hash) {
          history.replaceState(null, null, window.location.pathname);
        }
      } catch (e) {}
    } else {
      if (window.location.hash.replace('#', '') !== viewName) {
        try { history.replaceState(null, null, `#${viewName}`); } catch (e) {}
      }
    }
    this.currentView = viewName;

    const landingContainer = document.getElementById('landing-page-container');
    const appContainer = document.getElementById('app-container');

    // Handle Sign In / Register View Routes -> Standalone Kilo-style page
    if (viewName === 'signin' || viewName === 'login' || viewName === 'register') {
      window.location.href = viewName === 'register' ? '/users/sign_in?mode=signup' : '/users/sign_in';
      return;
    }

    // Handle Landing Page vs App Container Viewport
    if (viewName === 'landing') {
      document.documentElement.classList.remove('route-app');
      document.documentElement.classList.add('route-landing');
      document.documentElement.removeAttribute('data-theme');
      document.body.removeAttribute('data-theme');
      if (landingContainer) landingContainer.classList.remove('hidden');
      if (appContainer) appContainer.classList.add('hidden');
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (window.ShaderController) ShaderController.onViewChange('landing');
      if (typeof LandingView !== 'undefined') {
        LandingView.render();
      }
      this.refreshIcons();
      return;
    } else {
      document.documentElement.classList.remove('route-landing');
      document.documentElement.classList.add('route-app');
      if (landingContainer) landingContainer.classList.add('hidden');
      if (appContainer) {
        appContainer.classList.remove('hidden');
        const storedTheme = localStorage.getItem('aura_student_theme') || 'cyber-violet';
        appContainer.setAttribute('data-theme', storedTheme);
      }
      if (window.ShaderController) ShaderController.onViewChange('student');

      // Auto-load student demo if entering app views without token
      if (!this.token && ['dashboard', 'courses', 'tasks', 'grades', 'goals', 'notes', 'timer', 'score', 'ai', 'tips', 'admin'].includes(viewName)) {
        this.currentView = viewName;
        this.quickDemoLogin('galang@aura.ac.id');
        return;
      }
    }

    // Hide all view sections
    document.querySelectorAll('.view-section').forEach(sec => sec.classList.remove('active'));

    // Highlight active nav button
    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.classList.remove('bg-[#15161e]', 'text-white', 'font-semibold', 'border', 'border-[#282b33]', 'bg-indigo-50', 'text-indigo-600', 'font-bold');
      btn.classList.add('text-[#8a8f98]');
    });

    const targetSection = document.getElementById(`view-${viewName}`);
    if (targetSection) {
      targetSection.classList.add('active');
    }

    const activeNavBtn = document.getElementById(`nav-${viewName}`) || (viewName === 'score' ? document.getElementById('nav-dashboard') : null);
    if (activeNavBtn) {
      activeNavBtn.classList.remove('text-[#8a8f98]');
      activeNavBtn.classList.add('bg-[#15161e]', 'text-white', 'font-semibold', 'border', 'border-[#282b33]');
    }

    // Update topbar title
    this.updateTopbar(viewName);
    this.refreshSidebarBadges();

    // Call view-specific loaders
    switch (viewName) {
      case 'dashboard':
        if (this.currentUser && this.currentUser.role === 'admin') {
          this.navigate('admin');
        } else {
          DashboardView.render();
        }
        break;
      case 'courses':
        CoursesView.render();
        break;
      case 'tasks':
        TasksView.render();
        break;
      case 'grades':
        GradesView.render();
        break;
      case 'goals':
        GoalsView.render();
        break;
      case 'notes':
        NotesView.render();
        break;
      case 'timer':
        TimerView.render();
        break;
      case 'score':
        ScoreView.render();
        break;
      case 'ai':
        AiView.render();
        break;
      case 'tips':
        this.renderTipsView();
        break;
      case 'admin':
        AdminView.render();
        break;
      case 'docs':
        DiagramsView.render();
        break;
    }

    // Close mobile sidebar if open
    const sidebar = document.getElementById('sidebar');
    if (sidebar && !sidebar.classList.contains('-translate-x-full')) {
      sidebar.classList.add('-translate-x-full');
    }

    this.refreshIcons();
  },

  async refreshSidebarBadges() {
    if (!this.token || this.currentUser?.role === 'admin') return;
    try {
      const [coursesRes, tasksRes, gradesRes] = await Promise.all([
        this.api('/courses').catch(() => null),
        this.api('/tasks').catch(() => null),
        this.api('/grades').catch(() => null)
      ]);
      const courses = coursesRes?.data || [];
      const tasks = tasksRes?.data || [];
      const grades = gradesRes?.data || {};
      const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
      set('badge-courses-count', courses.length);
      set('badge-tasks-pending', tasks.filter(t => t.status !== 'Selesai').length);
      set('badge-current-ips', Number(grades.ips || 0).toFixed(2));
    } catch (e) {}
  },

  updateTopbar(view) {
    const titleEl = document.getElementById('topbar-title');
    const subtitleEl = document.getElementById('topbar-subtitle');

    const titles = {
      landing: { title: 'Halaman Depan Utama', sub: 'Ekosistem Pengembangan Diri & Akademik Mahasiswa PENS' },
      dashboard: { title: 'Dashboard Progres Akademik', sub: 'Ringkasan jadwal, tugas, target, dan grafik performa belajar Anda' },
      courses: { title: 'Mata Kuliah & Jadwal Kuliah', sub: 'Kelola data mata kuliah, dosen pengampu, dan jadwal perkuliahan mingguan' },
      tasks: { title: 'Manajemen Tugas & Deadline', sub: 'Pantau batas waktu tugas, atur prioritas pengerjaan, dan cegah keterlambatan' },
      grades: { title: 'Pencatatan Nilai & Estimasi IPS/IPK', sub: 'Kalkulasi nilai akhir otomatis, konversi huruf, dan pemantauan capaian indeks prestasi' },
      goals: { title: 'Target Capaian Akademik', sub: 'Tetapkan target IPS, IPK, maupun nilai mata kuliah untuk memandu arah belajar' },
      notes: { title: 'Catatan Materi Belajar', sub: 'Penyimpanan materi dan rangkuman per mata kuliah untuk persiapan ujian' },
      timer: { title: 'Focus Timer (Teknik Pomodoro)', sub: 'Sesi belajar terfokus per mata kuliah dengan pencatatan durasi otomatis' },
      score: { title: 'Aura Score Mahasiswa', sub: 'Indikator holistik perkembangan akademik berbasis tugas, target, konsistensi, & nilai' },
      ai: { title: 'Kesimpulan Evaluasi Berbasis AI', sub: 'Diagnosis cerdas kekuatan, kelemahan, dan rekomendasi langkah belajar konkret' },
      tips: { title: 'Tips & Strategi Belajar Mahasiswa', sub: 'Koleksi kiat manajemen waktu dan metode belajar efektif dari Admin Akademik' },
      admin: { title: 'Panel Administrator Akademik', sub: 'Pusat manajemen data mahasiswa, publikasi tips, dan statistik ekosistem aplikasi' },
      docs: { title: 'Diagram Sistem & Dokumen Proposal', sub: 'Arsitektur Use Case, Flowchart Sistem, dan ERD Relasional 12 Tabel' }
    };

    if (titles[view]) {
      if (titleEl) titleEl.textContent = titles[view].title;
      if (subtitleEl) subtitleEl.textContent = titles[view].sub;
    }
  },

  toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    if (sidebar) {
      sidebar.classList.toggle('-translate-x-full');
    }
  },

  // Notifications
  async loadNotifications() {
    try {
      const res = await this.api('/notifications');
      if (res && res.data) {
        const { unread_count, notifications } = res.data;
        const badge = document.getElementById('notif-badge');
        const list = document.getElementById('notif-list');

        if (badge) {
          if (unread_count > 0) {
            badge.classList.remove('hidden');
          } else {
            badge.classList.add('hidden');
          }
        }

        if (list) {
          if (notifications.length === 0) {
            list.innerHTML = `<div class="p-6 text-center text-xs text-[#8a8f98]">Belum ada notifikasi baru</div>`;
          } else {
            list.innerHTML = notifications.map(n => `
              <div onclick="App.markNotificationRead(${n.id_notif})" class="p-3 rounded-xl hover:bg-[#15161e] transition-all cursor-pointer flex items-start gap-3 ${n.dibaca ? 'opacity-60 bg-[#0a0b0e]' : 'bg-[#5e6ad2]/10 border border-[#5e6ad2]/20 shadow-xs'}">
                <div class="w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.dibaca ? 'bg-[#34343a]' : 'bg-[#5e6ad2] shadow-[0_0_8px_rgba(94,106,210,0.8)] animate-pulse'}"></div>
                <div class="flex-1 min-w-0">
                  <p class="text-xs ${n.dibaca ? 'font-normal text-[#8a8f98]' : 'font-semibold text-white'} leading-snug">${n.pesan}</p>
                  <span class="text-[10px] text-[#62666d] mt-1.5 block font-mono">${new Date(n.waktu).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}</span>
                </div>
              </div>
            `).join('');
          }
        }
      }
    } catch (e) {
      console.warn('Failed to load notifications');
    }
  },

  toggleNotificationDropdown() {
    const dd = document.getElementById('notif-dropdown');
    if (dd) {
      dd.classList.toggle('hidden');
    }
  },

  async markNotificationRead(id) {
    await this.api(`/notifications/${id}/read`, { method: 'PATCH' });
    this.loadNotifications();
  },

  async markAllNotificationsRead() {
    await this.api('/notifications/read-all', { method: 'POST' });
    this.loadNotifications();
    this.toast('Semua notifikasi ditandai sudah dibaca', 'info');
  },

  // Generic Modal System
  openGenericModal(title, contentHtml, maxWidth = 'max-w-xl') {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    const titleEl = document.getElementById('generic-modal-title');
    const bodyEl = document.getElementById('generic-modal-body');

    if (content) {
      content.classList.remove('max-w-md', 'max-w-lg', 'max-w-xl', 'max-w-2xl', 'max-w-3xl', 'max-w-4xl');
      content.classList.add(maxWidth);
    }
    if (titleEl) titleEl.textContent = title;
    if (bodyEl) bodyEl.innerHTML = contentHtml;
    if (modal) modal.classList.remove('hidden');

    this.refreshIcons();
  },

  closeGenericModal() {
    const modal = document.getElementById('generic-modal');
    const content = document.getElementById('generic-modal-content');
    if (content) {
      content.classList.remove('max-w-md', 'max-w-lg', 'max-w-2xl', 'max-w-3xl', 'max-w-4xl');
      content.classList.add('max-w-xl');
    }
    if (modal) modal.classList.add('hidden');
  },

  // Image Lightbox (Diagrams)
  openLightbox(src, title) {
    const modal = document.getElementById('lightbox-modal');
    const img = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');

    if (img) img.src = src;
    if (titleEl) titleEl.textContent = title;
    if (modal) modal.classList.remove('hidden');
    this.refreshIcons();
  },

  closeLightbox() {
    const modal = document.getElementById('lightbox-modal');
    if (modal) modal.classList.add('hidden');
  },

  // Toast Notification System
  toast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const colors = {
      success: 'bg-emerald-600 text-white shadow-emerald-200',
      error: 'bg-rose-600 text-white shadow-rose-200',
      info: 'bg-indigo-600 text-white shadow-indigo-200',
      warning: 'bg-amber-600 text-white shadow-amber-200'
    };
    const icons = {
      success: 'check-circle-2',
      error: 'alert-circle',
      info: 'info',
      warning: 'alert-triangle'
    };

    toast.className = `toast-item px-4 py-3 rounded-xl shadow-lg flex items-center gap-3 text-sm font-medium ${colors[type] || colors.info}`;
    toast.innerHTML = `
      <i data-lucide="${icons[type] || 'info'}" class="w-5 h-5 shrink-0"></i>
      <span class="flex-1">${message}</span>
    `;

    container.appendChild(toast);
    this.refreshIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(16px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3500);
  },

  // Profile Modal
  openProfileModal() {
    if (!this.currentUser) return;
    const u = this.currentUser;

    const html = `
      <form onsubmit="App.handleSaveProfile(event)" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Nama Lengkap</label>
          <input type="text" id="prof-nama" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" value="${u.nama}" required>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">NIM</label>
            <input type="text" id="prof-nim" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" value="${u.nim || ''}">
          </div>
          <div>
            <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Semester</label>
            <input type="number" id="prof-semester" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" value="${u.semester || 1}" min="1" max="14">
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Program Studi</label>
          <input type="text" id="prof-prodi" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" value="${u.prodi || ''}">
        </div>
        <div>
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">URL Avatar / Foto Profil</label>
          <input type="url" id="prof-avatar" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" value="${u.avatar || ''}">
        </div>
        <div class="pt-2 border-t border-[#23252a]">
          <label class="block text-xs font-semibold text-[#8a8f98] mb-1">Ubah Password (opsional)</label>
          <input type="password" id="prof-pass" class="w-full px-3 py-2 text-sm bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]" placeholder="Kosongkan jika tidak ingin mengubah password">
        </div>
        <div class="flex justify-end gap-2 pt-3">
          <button type="button" onclick="App.closeGenericModal()" class="px-4 py-2 border border-[#23252a] rounded-xl text-sm font-medium text-[#8a8f98] hover:bg-[#15161e]">Batal</button>
          <button type="submit" class="px-4 py-2 bg-[#5e6ad2] hover:bg-[#717ded] text-white rounded-xl text-sm font-semibold shadow-md">Simpan Perubahan</button>
        </div>
      </form>
    `;

    this.openGenericModal('Pengaturan Profil Pengguna', html);
  },

  async handleSaveProfile(e) {
    e.preventDefault();
    const nama = document.getElementById('prof-nama').value;
    const nim = document.getElementById('prof-nim').value;
    const semester = document.getElementById('prof-semester').value;
    const prodi = document.getElementById('prof-prodi').value;
    const avatar = document.getElementById('prof-avatar').value;
    const password = document.getElementById('prof-pass').value;

    const body = { nama, nim, semester, prodi, avatar };
    if (password && password.trim().length > 0) {
      body.password = password;
    }

    try {
      const res = await this.api('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(body)
      });

      if (res && res.data) {
        this.currentUser = res.data;
        this.updateUserUI();
        this.closeGenericModal();
        this.toast('Profil berhasil diperbarui!', 'success');
      }
    } catch (e) {
      // toast shown in api()
    }
  },

  // Audio Tone Synthesizer for Timer Alert
  playAudioChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn('Audio API unavailable:', e);
    }
  },

  // Confetti celebration
  launchConfetti() {
    if (window.confetti) {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
    }
  },

  // Render Tips Belajar for Student (Linear Dark Style)
  async renderTipsView() {
    const container = document.getElementById('view-tips');
    if (!container) return;

    container.innerHTML = `<div class="p-8 text-center text-[#8a8f98]">Memuat tips belajar...</div>`;

    try {
      const res = await this.api('/tips');
      if (!res || !res.data) return;

      const { categories, tips } = res.data;

      container.innerHTML = `
        <div class="linear-panel-elevated rounded-3xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div class="max-w-xl z-10">
            <span class="px-2.5 py-1 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full text-xs font-bold">Kiat Akademik & Kebiasaan Efektif</span>
            <h2 class="text-2xl sm:text-3xl font-extrabold mt-3 tracking-tight text-white">Koleksi Tips Belajar Mahasiswa</h2>
            <p class="text-white text-xs sm:text-sm mt-2 leading-relaxed">Dikelola langsung oleh Tim Administrator Akademik untuk membantu Anda mengelola waktu, konsistensi belajar, dan persiapan ujian secara cerdas.</p>
          </div>
          <div class="w-16 h-16 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center shrink-0">
            <i data-lucide="lightbulb" class="w-8 h-8 text-amber-400"></i>
          </div>
        </div>

        <!-- Filter bar -->
        <div class="flex flex-wrap items-center justify-between gap-3 bg-[#0f1015] p-3 rounded-2xl border border-[#23252a]">
          <div class="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            ${categories.map(c => `
              <button onclick="App.filterTipsCategory('${c}')" class="px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${c === 'Semua' ? 'bg-[#5e6ad2] text-white shadow-xs' : 'bg-[#15161e] text-[#8a8f98] hover:text-white border border-[#23252a]'}">
                ${c}
              </button>
            `).join('')}
          </div>
          <div class="relative w-full sm:w-64">
            <i data-lucide="search" class="w-3.5 h-3.5 text-[#62666d] absolute left-3 top-2.5"></i>
            <input type="text" oninput="App.searchTips(this.value)" placeholder="Cari topik tips..." class="w-full pl-9 pr-3 py-1.5 text-xs bg-[#15161e] border border-[#23252a] text-white rounded-xl focus:ring-2 focus:ring-[#5e6ad2]">
          </div>
        </div>

        <!-- Tips Cards Grid -->
        <div id="tips-cards-grid" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          ${tips.map(t => `
            <div class="linear-panel rounded-2xl p-5 border border-[#23252a] hover:border-[#5e6ad2]/50 transition-all space-y-3 flex flex-col justify-between">
              <div>
                <div class="flex items-center justify-between mb-2">
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">${t.kategori}</span>
                  <span class="text-[10px] text-[#62666d]">${new Date(t.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
                </div>
                <h3 class="text-sm font-bold text-white leading-snug">${t.judul}</h3>
                <p class="text-xs text-[#8a8f98] mt-2 leading-relaxed whitespace-pre-line">${t.isi}</p>
              </div>
              <div class="pt-3 border-t border-[#23252a] flex items-center justify-between text-[11px] text-[#62666d]">
                <span class="flex items-center gap-1 text-[#8a8f98]">
                  <i data-lucide="user-check" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
                  ${t.author_name}
                </span>
                <span class="text-[#828fff] font-semibold flex items-center gap-1">
                  <i data-lucide="bookmark-check" class="w-3.5 h-3.5"></i> Terverifikasi
                </span>
              </div>
            </div>
          `).join('')}
        </div>
      `;

      this.refreshIcons();
    } catch (e) {
      container.innerHTML = `<div class="p-8 text-center text-rose-400">Gagal memuat tips belajar</div>`;
    }
  },

  async filterTipsCategory(cat) {
    const res = await this.api(`/tips?kategori=${encodeURIComponent(cat)}`);
    if (res && res.data) {
      this.updateTipsGrid(res.data.tips);
    }
  },

  async searchTips(q) {
    const res = await this.api(`/tips?search=${encodeURIComponent(q)}`);
    if (res && res.data) {
      this.updateTipsGrid(res.data.tips);
    }
  },

  updateTipsGrid(tips) {
    const grid = document.getElementById('tips-cards-grid');
    if (!grid) return;
    if (tips.length === 0) {
      grid.innerHTML = `<div class="col-span-2 p-8 text-center text-xs text-slate-400">Tidak ada tips yang cocok dengan pencarian</div>`;
      return;
    }
    grid.innerHTML = tips.map(t => `
      <div class="linear-panel rounded-2xl p-6 border border-[#23252a] hover:border-[#2e3140] transition-all space-y-3 flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">${t.kategori}</span>
            <span class="text-[11px] text-[#8a8f98]">${new Date(t.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' })}</span>
          </div>
          <h3 class="text-base font-bold text-white leading-snug">${t.judul}</h3>
          <p class="text-xs text-[#8a8f98] mt-2 leading-relaxed whitespace-pre-line">${t.isi}</p>
        </div>
        <div class="pt-3 border-t border-[#23252a] flex items-center justify-between text-[11px] text-[#8a8f98]">
          <span class="flex items-center gap-1">
            <i data-lucide="user-check" class="w-3.5 h-3.5 text-[#5e6ad2]"></i>
            ${t.author_name}
          </span>
          <span class="text-[#828fff] font-semibold flex items-center gap-1">
            <i data-lucide="bookmark-check" class="w-3.5 h-3.5"></i> Disarankan
          </span>
        </div>
      </div>
    `).join('');
    this.refreshIcons();
  }
};

window.App = App;
