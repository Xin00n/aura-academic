/**
 * Aura Improvement - Multi-Theme & Chromatic Fluid Background Shaders Engine
 * Seamlessly powers both:
 * 1. Landing Page (/) -> Autonomous 10s chromatic morphing cycle across 4 vibrant luxury presets
 * 2. Mahasiswa & Admin Dashboard -> 5 Dynamic luxury themes (Cyber Violet, Emerald, Solar, Synthwave, Ocean)
 * Full WebGL 60fps simplex noise domain warping with automatic 2D Canvas Fluid Plasma fallback.
 */

class FluidShaderInstance {
  constructor(canvasId, options = {}) {
    this.canvasId = canvasId;
    this.canvas = null;
    this.gl = null;
    this.ctx = null;
    this.use2DFallback = false;
    this.program = null;
    this.animationFrameId = null;
    this.isVisible = true;
    this.isEnabled = true;
    this.lastFrameTime = 0;
    this.mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
    this.startTime = performance.now();
    this.intersectionObserver = null;

    // Mode: autoMorph (landing page cycle) vs manual theme presets (student dashboard)
    this.autoMorph = options.autoMorph !== undefined ? options.autoMorph : false;

    // Automatic 10-second chromatic morphing cycle presets (for Landing Page)
    this.cycleDurationMs = 10000;
    this.transitionDurationMs = 3500;
    this.presets = [
      {
        name: 'Proud Diamond',
        colors: [
          [15 / 255, 18 / 255, 31 / 255],   // #0f121f (deep space obsidian)
          [0 / 255, 0 / 255, 150 / 255],     // #000096 (vibrant cobalt blue)
          [136 / 255, 0 / 255, 255 / 255],   // #8800ff (glowing royal purple)
          [123 / 255, 15 / 255, 255 / 255]   // #7b0fff (luminous ultraviolet)
        ],
        speed: 0.60,
        swirl: 0.42,
        waviness: 1.35
      },
      {
        name: 'Aurora Borealis',
        colors: [
          [10 / 255, 18 / 255, 38 / 255],    // #0a1226 (deep night navy)
          [30 / 255, 245 / 255, 145 / 255],  // #1ef591 (luminous emerald green)
          [145 / 255, 80 / 255, 255 / 255],  // #9150ff (vibrant aurora purple)
          [15 / 255, 175 / 255, 245 / 255]   // #0fafef (electric celestial cyan)
        ],
        speed: 0.65,
        swirl: 0.48,
        waviness: 1.45
      },
      {
        name: 'Solar Aura (Aura Emas)',
        colors: [
          [18 / 255, 12 / 255, 26 / 255],    // #120c1a (obsidian void)
          [240 / 255, 145 / 255, 15 / 255],  // #f0910f (radiant amber gold)
          [190 / 255, 25 / 255, 195 / 255],  // #be19c3 (cosmic magenta)
          [255 / 255, 215 / 255, 65 / 255]   // #ffd741 (luminous golden sunflare)
        ],
        speed: 0.58,
        swirl: 0.38,
        waviness: 1.25
      },
      {
        name: 'Cyber Violet & Cyan',
        colors: [
          [8 / 255, 9 / 255, 14 / 255],      // #08090e (midnight void)
          [110 / 255, 15 / 255, 245 / 255],  // #6e0ff5 (neon electric violet)
          [0 / 255, 245 / 255, 225 / 255],   // #00f5e1 (luminous aqua cyan)
          [145 / 255, 70 / 255, 250 / 255]   // #9146fa (vivid ultraviolet)
        ],
        speed: 0.62,
        swirl: 0.40,
        waviness: 1.30
      }
    ];

    // Current and morph state (used for dashboard theme transitions)
    this.isMorphing = false;
    this.morphStartTime = 0;
    this.morphDuration = 1200;

    const initialPreset = this.presets[0];
    this.currentColor = initialPreset.colors.map(c => [...c]);
    this.targetColor = initialPreset.colors.map(c => [...c]);
    this.startMorphColor = initialPreset.colors.map(c => [...c]);

    this.currentSpeed = initialPreset.speed;
    this.targetSpeed = initialPreset.speed;
    this.startMorphSpeed = initialPreset.speed;

    this.currentSwirl = initialPreset.swirl;
    this.targetSwirl = initialPreset.swirl;
    this.startMorphSwirl = initialPreset.swirl;

    this.currentWaviness = initialPreset.waviness;
    this.targetWaviness = initialPreset.waviness;
    this.startMorphWaviness = initialPreset.waviness;

    this.init();
  }

  init() {
    this.canvas = document.getElementById(this.canvasId);
    if (!this.canvas) return false;

    // Apply hardware acceleration CSS
    this.canvas.style.transform = 'translateZ(0)';
    this.canvas.style.willChange = 'transform';
    this.canvas.style.pointerEvents = 'none';

    // Passive mouse tracking
    let mouseTicking = false;
    window.addEventListener('mousemove', (e) => {
      if (!mouseTicking && this.isVisible && this.isEnabled) {
        requestAnimationFrame(() => {
          if (this.canvas) {
            const rect = this.canvas.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0) {
              this.mouse.targetX = (e.clientX - rect.left) / rect.width;
              this.mouse.targetY = 1.0 - (e.clientY - rect.top) / rect.height;
            }
          }
          mouseTicking = false;
        });
        mouseTicking = true;
      }
    }, { passive: true });

    // IntersectionObserver for saving GPU cycles
    if ('IntersectionObserver' in window) {
      if (this.intersectionObserver) this.intersectionObserver.disconnect();
      this.intersectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          this.isVisible = entry.isIntersecting;
          if (this.isVisible && !this.animationFrameId && this.isEnabled) {
            this.lastFrameTime = performance.now();
            this.renderLoop();
          }
        });
      }, { threshold: 0.05 });
      this.intersectionObserver.observe(this.canvas);
    }

    // Visibility change
    document.addEventListener('visibilitychange', () => {
      this.isVisible = !document.hidden;
      if (this.isVisible && !this.animationFrameId && this.isEnabled) {
        this.lastFrameTime = performance.now();
        this.renderLoop();
      }
    });

    return this.initEngine();
  }

  initEngine() {
    if (!this.canvas) return false;

    // Attempt WebGL first
    let gl = null;
    try {
      gl = this.canvas.getContext('webgl', {
        alpha: false,
        depth: false,
        stencil: false,
        antialias: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      }) || this.canvas.getContext('experimental-webgl');
    } catch (e) {
      gl = null;
    }

    if (gl) {
      const ok = this.setupWebGL(gl);
      if (ok) {
        this.gl = gl;
        this.use2DFallback = false;
        this.resize();
        this.lastFrameTime = performance.now();
        this.renderLoop();
        return true;
      }
    }

    // Fallback to high-performance 2D Canvas Fluid Engine
    console.info(`[FluidShader] WebGL unavailable on #${this.canvasId}, using 2D Canvas Fluid Plasma engine.`);
    this.use2DFallback = true;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.lastFrameTime = performance.now();
    this.renderLoop();
    return true;
  }

  setupWebGL(gl) {
    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    const fsSource = `
      precision mediump float;
      uniform vec2 u_resolution;
      uniform vec2 u_mouse;
      uniform float u_time;
      uniform vec3 u_col1;
      uniform vec3 u_col2;
      uniform vec3 u_col3;
      uniform vec3 u_col4;
      uniform float u_speed;
      uniform float u_swirl;
      uniform float u_waviness;

      vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }
      float snoise(vec2 v) {
        const vec4 C = vec4(0.2113248654, 0.3660254038, -0.5773502692, 0.0243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod(i, 289.0);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m * m; m = m * m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 a0 = x - floor(x + 0.5);
        m *= 1.792842914 - 0.85373472 * (a0*a0 + h*h);
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
      }

      float fbm2(vec2 p) {
        return snoise(p) * 0.65 + snoise(p * 2.15 + vec2(43.12, 17.56)) * 0.35;
      }

      void main() {
        vec2 st = gl_FragCoord.xy / u_resolution.xy;
        float aspect = u_resolution.x / u_resolution.y;
        vec2 p = (st - 0.5) * vec2(aspect, 1.0);

        vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0);
        float d = length(p - m);
        p += (p - m) * (smoothstep(0.7, 0.0, d) * 0.12);

        float t = u_time * u_speed * 0.18;

        float angle = length(p) * u_swirl;
        mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
        vec2 warpedP = rot * p;

        float n1 = fbm2(warpedP * 1.4 + vec2(t * 0.28, t * 0.18));
        float n2 = fbm2(warpedP * 2.0 - vec2(t * 0.19, -t * 0.35) + vec2(n1 * u_waviness * 0.6));
        float n3 = sin(warpedP.x * 2.2 + t * 0.5) * cos(warpedP.y * 1.8 - t * 0.4) + n2 * 0.5;

        float mix1 = smoothstep(-0.45, 0.25, n1);
        float mix2 = smoothstep(-0.25, 0.55, n2);
        float mix3 = smoothstep(0.05, 0.75, n3);

        vec3 col = mix(u_col1, u_col2, mix1);
        col = mix(col, u_col3, mix2 * 0.92);
        col = mix(col, u_col4, mix3 * 0.85);

        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        col += (grain - 0.5) * 0.03;

        gl_FragColor = vec4(col, 1.0);
      }
    `;

    const vs = this.compileShader(gl, gl.VERTEX_SHADER, vsSource);
    const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return false;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[FluidShader] Program link error:', gl.getProgramInfoLog(program));
      return false;
    }

    this.program = program;

    const posBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'a_pos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    this.uniforms = {
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      time: gl.getUniformLocation(program, 'u_time'),
      col1: gl.getUniformLocation(program, 'u_col1'),
      col2: gl.getUniformLocation(program, 'u_col2'),
      col3: gl.getUniformLocation(program, 'u_col3'),
      col4: gl.getUniformLocation(program, 'u_col4'),
      speed: gl.getUniformLocation(program, 'u_speed'),
      swirl: gl.getUniformLocation(program, 'u_swirl'),
      waviness: gl.getUniformLocation(program, 'u_waviness')
    };

    let resizeTimer = null;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => this.resize(), 100);
    }, { passive: true });

    return true;
  }

  compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('[FluidShader] Shader compile error:', gl.getShaderInfoLog(shader));
      return null;
    }
    return shader;
  }

  resize() {
    if (!this.canvas) return;
    const parent = this.canvas.parentElement;
    const rect = parent ? parent.getBoundingClientRect() : { width: window.innerWidth, height: window.innerHeight };

    const targetW = Math.min(Math.floor((rect.width || 1200) * 0.45), 640);
    const aspect = (rect.height || 700) / (rect.width || 1200);
    const targetH = Math.max(Math.floor(targetW * aspect), 320);

    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      if (this.gl) {
        this.gl.viewport(0, 0, targetW, targetH);
      }
    }
  }

  setThemePreset(themeData, animate = true) {
    if (!themeData || !themeData.colors) return;

    if (!animate) {
      this.isMorphing = false;
      this.currentColor = themeData.colors.map(c => [...c]);
      this.targetColor = themeData.colors.map(c => [...c]);
      this.currentSpeed = themeData.speed;
      this.targetSpeed = themeData.speed;
      this.currentSwirl = themeData.swirl;
      this.targetSwirl = themeData.swirl;
      this.currentWaviness = themeData.waviness;
      this.targetWaviness = themeData.waviness;
      return;
    }

    this.isMorphing = true;
    this.morphStartTime = performance.now();
    this.startMorphColor = this.currentColor.map(c => [...c]);
    this.targetColor = themeData.colors.map(c => [...c]);

    this.startMorphSpeed = this.currentSpeed;
    this.targetSpeed = themeData.speed;

    this.startMorphSwirl = this.currentSwirl;
    this.targetSwirl = themeData.swirl;

    this.startMorphWaviness = this.currentWaviness;
    this.targetWaviness = themeData.waviness;
  }

  renderLoop() {
    if (!this.isVisible || !this.isEnabled) {
      this.animationFrameId = null;
      return;
    }

    const now = performance.now();
    const elapsed = now - this.lastFrameTime;

    if (elapsed < 16.0) {
      this.animationFrameId = requestAnimationFrame(() => this.renderLoop());
      return;
    }
    this.lastFrameTime = now - (elapsed % 16.0);

    // Butter-smooth mouse lerp
    this.mouse.x += (this.mouse.targetX - this.mouse.x) * 0.06;
    this.mouse.y += (this.mouse.targetY - this.mouse.y) * 0.06;

    const currentTime = (now - this.startTime) * 0.001;
    const totalElapsedMs = now - this.startTime;

    let activeCol1, activeCol2, activeCol3, activeCol4;
    let activeSpeed, activeSwirl, activeWaviness;

    const lerpVal = (a, b, w) => a + (b - a) * w;
    const lerpCol = (c1, c2, w) => [lerpVal(c1[0], c2[0], w), lerpVal(c1[1], c2[1], w), lerpVal(c1[2], c2[2], w)];

    if (this.autoMorph) {
      // Automatic 10s chromatic cycle
      const totalPresets = this.presets.length;
      const phaseIndex = Math.floor(totalElapsedMs / this.cycleDurationMs);
      const timeInPhase = totalElapsedMs % this.cycleDurationMs;

      const fromIndex = phaseIndex % totalPresets;
      const toIndex = (phaseIndex + 1) % totalPresets;

      const fromPreset = this.presets[fromIndex];
      const toPreset = this.presets[toIndex];

      let t = 0.0;
      const morphStart = this.cycleDurationMs - this.transitionDurationMs;
      if (timeInPhase > morphStart) {
        const linearT = (timeInPhase - morphStart) / this.transitionDurationMs;
        t = linearT * linearT * (3.0 - 2.0 * linearT); // Hermite smoothstep
      }

      activeCol1 = lerpCol(fromPreset.colors[0], toPreset.colors[0], t);
      activeCol2 = lerpCol(fromPreset.colors[1], toPreset.colors[1], t);
      activeCol3 = lerpCol(fromPreset.colors[2], toPreset.colors[2], t);
      activeCol4 = lerpCol(fromPreset.colors[3], toPreset.colors[3], t);

      activeSpeed = lerpVal(fromPreset.speed, toPreset.speed, t);
      activeSwirl = lerpVal(fromPreset.swirl, toPreset.swirl, t);
      activeWaviness = lerpVal(fromPreset.waviness, toPreset.waviness, t);
    } else {
      // Manual / theme-driven morph
      if (this.isMorphing) {
        const morphElapsed = now - this.morphStartTime;
        const progress = Math.min(morphElapsed / this.morphDuration, 1.0);
        const t = progress * progress * (3.0 - 2.0 * progress);

        this.currentColor = [
          lerpCol(this.startMorphColor[0], this.targetColor[0], t),
          lerpCol(this.startMorphColor[1], this.targetColor[1], t),
          lerpCol(this.startMorphColor[2], this.targetColor[2], t),
          lerpCol(this.startMorphColor[3], this.targetColor[3], t)
        ];
        this.currentSpeed = lerpVal(this.startMorphSpeed, this.targetSpeed, t);
        this.currentSwirl = lerpVal(this.startMorphSwirl, this.targetSwirl, t);
        this.currentWaviness = lerpVal(this.startMorphWaviness, this.targetWaviness, t);

        if (progress >= 1.0) this.isMorphing = false;
      }

      activeCol1 = this.currentColor[0];
      activeCol2 = this.currentColor[1];
      activeCol3 = this.currentColor[2];
      activeCol4 = this.currentColor[3];
      activeSpeed = this.currentSpeed;
      activeSwirl = this.currentSwirl;
      activeWaviness = this.currentWaviness;
    }

    if (!this.use2DFallback && this.gl && this.program) {
      // Render WebGL
      const gl = this.gl;
      gl.useProgram(this.program);

      gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
      gl.uniform2f(this.uniforms.mouse, this.mouse.x, this.mouse.y);
      gl.uniform1f(this.uniforms.time, currentTime);

      gl.uniform3fv(this.uniforms.col1, activeCol1);
      gl.uniform3fv(this.uniforms.col2, activeCol2);
      gl.uniform3fv(this.uniforms.col3, activeCol3);
      gl.uniform3fv(this.uniforms.col4, activeCol4);

      gl.uniform1f(this.uniforms.speed, activeSpeed);
      gl.uniform1f(this.uniforms.swirl, activeSwirl);
      gl.uniform1f(this.uniforms.waviness, activeWaviness);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    } else if (this.ctx) {
      // Render 2D Canvas Fluid Plasma Fallback
      this.render2DPlasma(activeCol1, activeCol2, activeCol3, activeCol4, currentTime, activeSpeed);
    }

    this.animationFrameId = requestAnimationFrame(() => this.renderLoop());
  }

  render2DPlasma(c1, c2, c3, c4, time, speed) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Convert [0..1] float rgb to string
    const toRGB = (c, alpha = 1) => `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${alpha})`;

    // Background base
    ctx.fillStyle = toRGB(c1, 1);
    ctx.fillRect(0, 0, w, h);

    const t = time * speed * 0.8;

    // Orb 1: Primary vibrant color (c2)
    const x1 = w * 0.5 + Math.cos(t * 0.7) * (w * 0.28) + (this.mouse.x - 0.5) * (w * 0.15);
    const y1 = h * 0.45 + Math.sin(t * 0.9) * (h * 0.25) - (this.mouse.y - 0.5) * (h * 0.15);
    const r1 = Math.min(w, h) * 0.65;
    const g1 = ctx.createRadialGradient(x1, y1, 0, x1, y1, r1);
    g1.addColorStop(0, toRGB(c2, 0.75));
    g1.addColorStop(0.5, toRGB(c2, 0.35));
    g1.addColorStop(1, 'transparent');
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    // Orb 2: Highlight chromatic color (c3)
    const x2 = w * 0.5 - Math.sin(t * 0.8) * (w * 0.32);
    const y2 = h * 0.55 + Math.cos(t * 0.6) * (h * 0.28);
    const r2 = Math.min(w, h) * 0.60;
    const g2 = ctx.createRadialGradient(x2, y2, 0, x2, y2, r2);
    g2.addColorStop(0, toRGB(c3, 0.70));
    g2.addColorStop(0.5, toRGB(c3, 0.25));
    g2.addColorStop(1, 'transparent');
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    // Orb 3: Luminous accent color (c4)
    const x3 = w * 0.5 + Math.sin(t * 1.1) * (w * 0.20);
    const y3 = h * 0.5 - Math.cos(t * 1.0) * (h * 0.20);
    const r3 = Math.min(w, h) * 0.48;
    const g3 = ctx.createRadialGradient(x3, y3, 0, x3, y3, r3);
    g3.addColorStop(0, toRGB(c4, 0.85));
    g3.addColorStop(0.6, toRGB(c4, 0.30));
    g3.addColorStop(1, 'transparent');
    ctx.fillStyle = g3;
    ctx.fillRect(0, 0, w, h);
  }

  pause() {
    this.isVisible = false;
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  resume() {
    this.isVisible = true;
    if (!this.animationFrameId && this.isEnabled) {
      this.lastFrameTime = performance.now();
      this.renderLoop();
    }
  }

  destroy() {
    this.pause();
    if (this.intersectionObserver) {
      this.intersectionObserver.disconnect();
    }
  }
}

/**
 * ShaderController - Master Coordinator
 */
const ShaderController = {
  themes: {
    'cyber-violet': {
      colors: [
        [15 / 255, 18 / 255, 31 / 255],   // deep space obsidian
        [30 / 255, 20 / 255, 190 / 255],  // cobalt blue
        [136 / 255, 0 / 255, 255 / 255],  // glowing royal purple
        [123 / 255, 15 / 255, 255 / 255]  // luminous ultraviolet
      ],
      speed: 0.60,
      swirl: 0.42,
      waviness: 1.35
    },
    'emerald-matrix': {
      colors: [
        [4 / 255, 14 / 255, 10 / 255],    // matrix dark void
        [16 / 255, 185 / 255, 129 / 255], // neon emerald green
        [5 / 255, 140 / 255, 95 / 255],   // deep forest jade
        [30 / 255, 245 / 255, 215 / 255]  // luminous mint cyan
      ],
      speed: 0.65,
      swirl: 0.46,
      waviness: 1.45
    },
    'solar-flare': {
      colors: [
        [18 / 255, 10 / 255, 4 / 255],    // imperial bronze void
        [245 / 255, 158 / 255, 11 / 255], // radiant sunburst amber
        [217 / 255, 83 / 255, 10 / 255],  // molten plasma orange
        [255 / 255, 220 / 255, 80 / 255]  // glowing solar gold
      ],
      speed: 0.58,
      swirl: 0.38,
      waviness: 1.25
    },
    'synthwave-sunset': {
      colors: [
        [14 / 255, 6 / 255, 20 / 255],    // midnight plum void
        [236 / 255, 72 / 255, 153 / 255], // neon laser pink
        [147 / 255, 51 / 255, 234 / 255], // electric hyper violet
        [6 / 255, 182 / 255, 212 / 255]   // glowing synthwave cyan
      ],
      speed: 0.62,
      swirl: 0.44,
      waviness: 1.38
    },
    'ocean-abyss': {
      colors: [
        [3 / 255, 9 / 255, 22 / 255],     // abyssal midnight trench
        [14 / 255, 165 / 255, 233 / 255], // electric arctic azure
        [37 / 255, 99 / 255, 235 / 255],  // deep royal sapphire
        [0 / 255, 245 / 255, 225 / 255]   // crystalline glacier aqua
      ],
      speed: 0.60,
      swirl: 0.40,
      waviness: 1.30
    },
    'pure-light': {
      colors: [
        [248 / 255, 250 / 255, 252 / 255], // ultra soft slate white
        [224 / 255, 231 / 255, 255 / 255], // soft pastel indigo
        [199 / 255, 210 / 255, 254 / 255], // gentle periwinkle
        [241 / 255, 245 / 255, 249 / 255]  // clean porcelain white
      ],
      speed: 0.35,
      swirl: 0.25,
      waviness: 1.10
    }
  },

  landingInstance: null,
  studentInstance: null,
  currentThemeKey: 'cyber-violet',
  isEnabled: true,

  init(canvasId = 'aura-shader-canvas') {
    if (canvasId === 'student-shader-canvas') {
      return this.initStudent(canvasId);
    }
    return this.initLanding(canvasId);
  },

  initLanding(canvasId = 'aura-shader-canvas') {
    const el = document.getElementById(canvasId);
    if (!el) return null;

    // Check if previous instance is attached to a detached DOM canvas
    if (this.landingInstance) {
      if (this.landingInstance.canvas !== el || !document.body.contains(this.landingInstance.canvas)) {
        this.landingInstance.destroy();
        this.landingInstance = null;
      }
    }

    if (!this.landingInstance) {
      // Landing page ALWAYS uses autonomous 10s chromatic morphing cycle across dynamic themes
      this.landingInstance = new FluidShaderInstance(canvasId, { autoMorph: true });
    } else {
      this.landingInstance.resume();
    }
    return this.landingInstance;
  },

  initStudent(canvasId = 'student-shader-canvas') {
    const el = document.getElementById(canvasId);
    if (!el) return null;

    if (this.studentInstance) {
      if (this.studentInstance.canvas !== el || !document.body.contains(this.studentInstance.canvas)) {
        this.studentInstance.destroy();
        this.studentInstance = null;
      }
    }

    if (!this.studentInstance) {
      this.studentInstance = new FluidShaderInstance(canvasId, { autoMorph: false });
      const storedTheme = localStorage.getItem('aura_student_theme') || this.currentThemeKey;
      const initialTheme = this.themes[storedTheme] || this.themes['cyber-violet'];
      this.studentInstance.setThemePreset(initialTheme, false);
      this.studentInstance.isEnabled = this.isEnabled;
    } else {
      this.studentInstance.resume();
    }
    return this.studentInstance;
  },

  setTheme(themeKey, animate = true) {
    if (!this.themes[themeKey]) themeKey = 'cyber-violet';
    this.currentThemeKey = themeKey;
    const themeData = this.themes[themeKey];

    // Theme switching strictly applies to student & admin dashboard instance, NEVER landing page
    if (this.studentInstance) {
      this.studentInstance.setThemePreset(themeData, animate);
    }
  },

  setEnabled(enabled) {
    this.isEnabled = !!enabled;
    if (this.studentInstance) {
      this.studentInstance.isEnabled = this.isEnabled;
      if (this.isEnabled) this.studentInstance.resume();
      else this.studentInstance.pause();
    }
  },

  onViewChange(viewName) {
    if (viewName === 'landing') {
      if (this.studentInstance) this.studentInstance.pause();
      if (this.landingInstance) this.landingInstance.resume();
      else this.initLanding();
    } else {
      if (this.landingInstance) this.landingInstance.pause();
      if (this.studentInstance) {
        if (this.isEnabled) this.studentInstance.resume();
      } else {
        this.initStudent();
      }
    }
  }
};

window.ShaderController = ShaderController;

// Auto-boot landing shader on initial load if route is / or #landing
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const hash = (window.location.hash || '').replace('#', '');
      if (!hash || hash === 'landing') {
        setTimeout(() => ShaderController.initLanding(), 50);
      }
    });
  } else {
    const hash = (window.location.hash || '').replace('#', '');
    if (!hash || hash === 'landing') {
      setTimeout(() => ShaderController.initLanding(), 50);
    }
  }
}
