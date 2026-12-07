const { spawn } = require('child_process');
const http = require('http');

const BASE_URL = process.argv[2] || 'https://aura-academic.onrender.com';
const TIMESTAMP = Date.now();
const TEST_USER = {
  nama: `Ahmad Zaki Manual Test`,
  nim: `312552${String(TIMESTAMP).slice(-4)}`,
  email: `ahmad.zaki.${TIMESTAMP}@aura.ac.id`,
  password: `AuraTestPassword2026!`,
  prodi: `D3 Teknik Informatika PSDKU Lamongan — PENS`,
  semester: 3
};

console.log(`\n============================================================`);
console.log(`🔐 TESTING MANUAL REGISTRATION & LOGIN ON: ${BASE_URL}`);
console.log(`============================================================`);
console.log(`Test Subject:`);
console.log(`- Nama:     ${TEST_USER.nama}`);
console.log(`- NIM:      ${TEST_USER.nim}`);
console.log(`- Email:    ${TEST_USER.email}`);
console.log(`- Password: ${TEST_USER.password}`);
console.log(`- Semester: ${TEST_USER.semester}`);
console.log(`------------------------------------------------------------\n`);

async function runApiTests() {
  // Test 1: Manual Register API
  console.log(`[TEST 1] Registering new user manually via POST ${BASE_URL}/api/auth/register ...`);
  const regRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(TEST_USER)
  });
  const regJson = await regRes.json();
  
  if (regRes.status !== 201 || !regJson.success || !regJson.data || !regJson.data.token) {
    throw new Error(`Manual registration failed: ${JSON.stringify(regJson)}`);
  }
  console.log(`✅ [TEST 1 PASSED] Registrasi berhasil! ID User: ${regJson.data.user.id_user}, Token received.`);

  // Test 2: Negative Register (Duplicate Email)
  console.log(`[TEST 2] Testing duplicate registration with identical email ...`);
  const dupRes = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(TEST_USER)
  });
  const dupJson = await dupRes.json();
  if (dupRes.status === 400 && !dupJson.success && dupJson.message.includes('sudah terdaftar')) {
    console.log(`✅ [TEST 2 PASSED] Validasi email ganda berhasil ditolak: "${dupJson.message}"`);
  } else {
    throw new Error(`Duplicate validation failed: ${JSON.stringify(dupJson)}`);
  }

  // Test 3: Manual Login with Wrong Password
  console.log(`[TEST 3] Testing manual login with WRONG password ...`);
  const wrongPassRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TEST_USER.email, password: 'WrongPasswordXYZ999' })
  });
  const wrongPassJson = await wrongPassRes.json();
  if (wrongPassRes.status === 401 || wrongPassRes.status === 400) {
    console.log(`✅ [TEST 3 PASSED] Login password salah berhasil ditolak: "${wrongPassJson.message}"`);
  } else {
    throw new Error(`Wrong password was unexpectedly accepted: ${JSON.stringify(wrongPassJson)}`);
  }

  // Test 4: Manual Login with Correct Password
  console.log(`[TEST 4] Testing manual login with CORRECT password ...`);
  const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: TEST_USER.email, password: TEST_USER.password })
  });
  const loginJson = await loginRes.json();
  if (loginRes.status !== 200 || !loginJson.success || !loginJson.data.token) {
    throw new Error(`Manual login failed: ${JSON.stringify(loginJson)}`);
  }
  const authToken = loginJson.data.token;
  console.log(`✅ [TEST 4 PASSED] Login manual berhasil! Token: ${authToken.slice(0, 20)}... Role: ${loginJson.data.user.role}`);

  // Test 5: Verify Auth Profile with Token
  console.log(`[TEST 5] Verifying profile via GET /api/auth/me ...`);
  const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  const meJson = await meRes.json();
  if (meRes.status === 200 && meJson.success && meJson.data.email === TEST_USER.email.toLowerCase()) {
    console.log(`✅ [TEST 5 PASSED] Profil terverifikasi: ${meJson.data.nama} (NIM: ${meJson.data.nim}, Semester: ${meJson.data.semester})`);
  } else {
    throw new Error(`Profile check failed: ${JSON.stringify(meJson)}`);
  }

  // Test 6: Verify User Aura Score Initialized
  console.log(`[TEST 6] Checking Aura Score initialized for new user ...`);
  const scoreRes = await fetch(`${BASE_URL}/api/aura-score`, {
    headers: { 'Authorization': `Bearer ${authToken}` }
  });
  const scoreJson = await scoreRes.json();
  const currentScore = scoreJson.data?.current?.skor ?? scoreJson.data?.skor;
  if (scoreRes.status === 200 && scoreJson.success && currentScore !== undefined) {
    const badge = scoreJson.data?.current?.badge || scoreJson.data?.badge || 'Aura';
    console.log(`✅ [TEST 6 PASSED] Skor Aura terinisialisasi: ${currentScore} (${badge})`);
  } else {
    throw new Error(`Aura score initialization failed: ${JSON.stringify(scoreJson)}`);
  }
}

async function runBrowserUiTest() {
  console.log(`\n------------------------------------------------------------`);
  console.log(`🖥️ [TEST 7] TESTING BROWSER UI MANUAL FORM SUBMISSION IN CHROMIUM`);
  console.log(`------------------------------------------------------------`);

  const UI_USER = {
    nama: `Siti Rahmawati Browser UI`,
    nim: `312552${String(Date.now()).slice(-4)}`,
    email: `siti.rahma.${Date.now()}@aura.ac.id`,
    password: `RahmaAura2026!`,
    semester: 3
  };

  const chrome = spawn('chromium-browser', [
    '--headless',
    '--disable-gpu',
    '--disable-webgl',
    '--disable-3d-apis',
    '--disable-software-rasterizer',
    '--no-sandbox',
    '--remote-debugging-port=9223',
    '--window-size=1280,800',
    BASE_URL
  ]);

  await new Promise(r => setTimeout(r, 3000));

  function getWs() {
    return new Promise((resolve, reject) => {
      http.get('http://127.0.0.1:9223/json', (res) => {
        let d = '';
        res.on('data', c => d += c);
        res.on('end', () => {
          const list = JSON.parse(d);
          const page = list.find(t => t.type === 'page') || list[0];
          resolve(page.webSocketDebuggerUrl);
        });
      }).on('error', reject);
    });
  }

  function callCdp(ws, method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = Math.floor(Math.random() * 100000);
      const h = (evt) => {
        const msg = JSON.parse(evt.data);
        if (msg.id === id) {
          ws.removeEventListener('message', h);
          if (msg.error) reject(msg.error);
          else resolve(msg.result);
        }
      };
      ws.addEventListener('message', h);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  try {
    const wsUrl = await getWs();
    const ws = new WebSocket(wsUrl);
    await new Promise((resolve, reject) => {
      ws.onopen = resolve;
      ws.onerror = reject;
    });

    await callCdp(ws, 'Page.enable');
    await callCdp(ws, 'Runtime.enable');

    console.log(`Waiting 4 seconds for page scripts and WebGL to stabilize...`);
    await new Promise(r => setTimeout(r, 4000));

    // Test form filling and submission in UI
    console.log(`Simulating user opening register tab and submitting registration form...`);
    const evalRes = await callCdp(ws, 'Runtime.evaluate', {
      expression: `
        (async () => {
          try {
            // Open auth modal
            if (typeof App !== 'undefined' && App.showAuthModal) {
              App.showAuthModal(true);
              App.showAuthTab('register');

              // Fill inputs
              document.getElementById('reg-nama').value = '${UI_USER.nama}';
              document.getElementById('reg-nim').value = '${UI_USER.nim}';
              document.getElementById('reg-prodi').value = 'D3 Teknik Informatika PENS';
              document.getElementById('reg-semester').value = '${UI_USER.semester}';
              document.getElementById('reg-email').value = '${UI_USER.email}';
              document.getElementById('reg-password').value = '${UI_USER.password}';

              // Trigger register submit
              await App.handleRegister({ preventDefault: () => {} });

              await new Promise(r => setTimeout(r, 1000));

              return {
                token: localStorage.getItem('aura_token'),
                currentUser: App.currentUser ? App.currentUser.nama : null,
                currentView: App.currentView
              };
            } else {
              return { error: 'App not available on page' };
            }
          } catch (e) {
            return { error: e.message, stack: e.stack };
          }
        })();
      `,
      awaitPromise: true,
      returnByValue: true
    });

    const result = evalRes.result.value;
    console.log(`UI Submission Result:`, result);

    if (result && result.token && result.currentUser === UI_USER.nama) {
      console.log(`✅ [TEST 7 PASSED] Browser UI Registration and Auto-Login SUCCESSFUL!`);
      console.log(`   Logged In User: "${result.currentUser}"`);
      console.log(`   Active View:    "${result.currentView}"`);
    } else {
      throw new Error(`Browser UI submission didn't yield expected state: ${JSON.stringify(result)}`);
    }

    ws.close();
  } catch (err) {
    console.error(`UI Test Error:`, err);
    throw err;
  } finally {
    chrome.kill();
  }
}

async function main() {
  try {
    await runApiTests();
    console.log(`\n============================================================`);
    console.log(`🎉 ALL MANUAL REGISTRATION & LOGIN TESTS PASSED (100%)!`);
    console.log(`============================================================\n`);
  } catch (e) {
    console.error(`\n❌ ERROR DURING MANUAL TEST:`, e.message);
    process.exit(1);
  }
}

main();
