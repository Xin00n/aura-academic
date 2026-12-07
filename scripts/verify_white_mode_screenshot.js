const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

async function main() {
  const chrome = spawn('chromium-browser', [
    '--headless',
    '--disable-gpu',
    '--disable-webgl',
    '--disable-3d-apis',
    '--disable-software-rasterizer',
    '--no-sandbox',
    '--remote-debugging-port=9228',
    '--window-size=1440,900',
    'http://localhost:3001'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  function getPageWs() {
    return new Promise((resolve, reject) => {
      http.get('http://127.0.0.1:9228/json', (res) => {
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
    const wsUrl = await getPageWs();
    const ws = new WebSocket(wsUrl);
    await new Promise(r => { ws.onopen = r; });

    await callCdp(ws, 'Page.enable');
    await callCdp(ws, 'Runtime.enable');

    console.log('Logging in and navigating to grades in White Mode...');
    await callCdp(ws, 'Runtime.evaluate', {
      expression: `
        (async () => {
          localStorage.setItem('aura_student_theme', 'pure-light');
          document.documentElement.classList.remove('route-landing');
          document.documentElement.classList.add('route-app');
          document.getElementById('landing-page-container').style.display = 'none';
          document.getElementById('app-container').style.display = 'flex';
          
          await window.App.quickDemoLogin('galang@aura.ac.id');
          await window.App.navigate('grades');
          const app = document.getElementById('app-container');
          if (app) app.setAttribute('data-theme', 'pure-light');
          document.body.style.backgroundColor = '#f8fafc';
        })();
      `,
      awaitPromise: true
    });

    await new Promise(r => setTimeout(r, 2000));

    console.log('Capturing screenshot of White Mode Grades...');
    const shot = await callCdp(ws, 'Page.captureScreenshot', { format: 'png' });
    const outPath = '/home/user/.gemini/antigravity-cli/brain/5915ff88-7c50-46e7-a651-0d7c4f1511e0/screenshot-grades-fixed.png';
    fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
    console.log(`Saved screenshot to: ${outPath}`);

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    chrome.kill();
  }
}

main();
