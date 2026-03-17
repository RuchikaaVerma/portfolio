'use strict';
/* ══════════════════════════════════════════════════════════
   RUCHIKA VERMA — 3D AI/ML PORTFOLIO JS
   ══════════════════════════════════════════════════════════ */

// ─── CURSOR ───────────────────────────────────────────────
(function () {
  const cur   = document.getElementById('rv-cursor');
  const trail = document.getElementById('rv-trail');
  if (!cur) return;
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cur.style.left = mx + 'px';
    cur.style.top  = my + 'px';
  });
  setInterval(() => {
    trail.style.left = mx + 'px';
    trail.style.top  = my + 'px';
  }, 60);
  document.querySelectorAll('a,button,.tech-cube,.proj-card,.skill-card').forEach(el => {
    el.addEventListener('mouseenter', () => {
      trail.style.width  = '64px';
      trail.style.height = '64px';
      trail.style.borderColor = 'rgba(236,72,153,.5)';
    });
    el.addEventListener('mouseleave', () => {
      trail.style.width  = '48px';
      trail.style.height = '48px';
      trail.style.borderColor = 'rgba(123,92,255,.3)';
    });
  });
})();

// ─── THREE.JS NEURAL NETWORK BACKGROUND ───────────────────
(function () {
  if (typeof THREE === 'undefined') return;
  const canvas = document.getElementById('neural-canvas');
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 300;

  // ── Nodes ──
  const N = 80;
  const nodeGeo = new THREE.SphereGeometry(1.2, 8, 8);
  const nodeMat = new THREE.MeshBasicMaterial({ color: 0x7b5cff });
  const nodes   = [];
  const positions = [];

  for (let i = 0; i < N; i++) {
    const mesh = new THREE.Mesh(nodeGeo, nodeMat.clone());
    const x = (Math.random() - .5) * 700;
    const y = (Math.random() - .5) * 500;
    const z = (Math.random() - .5) * 300;
    mesh.position.set(x, y, z);
    mesh.userData = { ox: x, oy: y, oz: z, phase: Math.random() * Math.PI * 2, speed: .3 + Math.random() * .4 };
    // vary color: violet, pink, teal
    const colors = [0x7b5cff, 0xec4899, 0x2dd4bf, 0xa78bfa];
    mesh.material.color.setHex(colors[Math.floor(Math.random() * colors.length)]);
    scene.add(mesh);
    nodes.push(mesh);
    positions.push(new THREE.Vector3(x, y, z));
  }

  // ── Edges ──
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x7b5cff, transparent: true, opacity: .12 });
  const EDGE_DIST = 130;
  const lineGroup = new THREE.Group();
  scene.add(lineGroup);

  function rebuildEdges() {
    while (lineGroup.children.length) lineGroup.remove(lineGroup.children[0]);
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        const d = nodes[i].position.distanceTo(nodes[j].position);
        if (d < EDGE_DIST) {
          const geo = new THREE.BufferGeometry().setFromPoints([
            nodes[i].position.clone(),
            nodes[j].position.clone()
          ]);
          const opacity = (1 - d / EDGE_DIST) * .2;
          const mat = new THREE.LineBasicMaterial({ color: 0x7b5cff, transparent: true, opacity });
          lineGroup.add(new THREE.Line(geo, mat));
        }
      }
    }
  }

  // ── Floating data particles ──
  const partGeo   = new THREE.BufferGeometry();
  const partCount = 200;
  const partPos   = new Float32Array(partCount * 3);
  const partVel   = [];
  for (let i = 0; i < partCount; i++) {
    partPos[i*3]   = (Math.random() - .5) * 800;
    partPos[i*3+1] = (Math.random() - .5) * 600;
    partPos[i*3+2] = (Math.random() - .5) * 400;
    partVel.push({ vx: (Math.random()-.5)*.3, vy: (Math.random()-.5)*.3, vz: (Math.random()-.5)*.2 });
  }
  partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
  const partMat  = new THREE.PointsMaterial({ color: 0x5eead4, size: 1.2, transparent: true, opacity: .5 });
  const particles = new THREE.Points(partGeo, partMat);
  scene.add(particles);

  // ── Mouse parallax ──
  let mx = 0, my = 0;
  document.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - .5) * 2;
    my = (e.clientY / window.innerHeight - .5) * 2;
  });

  // ── Resize ──
  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let frame = 0;
  function animate() {
    requestAnimationFrame(animate);
    frame++;
    const t = frame * .005;

    // Drift nodes
    nodes.forEach(n => {
      n.position.x = n.userData.ox + Math.sin(t * n.userData.speed + n.userData.phase) * 18;
      n.position.y = n.userData.oy + Math.cos(t * n.userData.speed * .7 + n.userData.phase) * 12;
    });

    // Rebuild edges every 8 frames (performance balance)
    if (frame % 8 === 0) rebuildEdges();

    // Drift particles
    const pp = particles.geometry.attributes.position.array;
    for (let i = 0; i < partCount; i++) {
      pp[i*3]   += partVel[i].vx;
      pp[i*3+1] += partVel[i].vy;
      pp[i*3+2] += partVel[i].vz;
      if (Math.abs(pp[i*3])   > 400) partVel[i].vx *= -1;
      if (Math.abs(pp[i*3+1]) > 300) partVel[i].vy *= -1;
      if (Math.abs(pp[i*3+2]) > 200) partVel[i].vz *= -1;
    }
    particles.geometry.attributes.position.needsUpdate = true;

    // Camera parallax
    camera.position.x += (mx * 30 - camera.position.x) * .03;
    camera.position.y += (-my * 20 - camera.position.y) * .03;
    camera.lookAt(scene.position);

    // Slow scene rotation
    scene.rotation.y = t * .04;

    renderer.render(scene, camera);
  }
  animate();
})();

// ─── TYPEWRITER ───────────────────────────────────────────
(function () {
  const el = document.getElementById('hero-tw');
  if (!el) return;
  const phrases = [
    'Full-Stack Developer',
    'Flask & Python Engineer',
    'AI/ML Explorer',
    'Open Source Contributor',
    'React Frontend Builder',
    'Backend Systems Architect',
  ];
  let pi = 0, ci = 0, del = false;
  function tick() {
    const cur = phrases[pi];
    el.textContent = del ? cur.slice(0, ci--) : cur.slice(0, ci++);
    let w = del ? 55 : 95;
    if (!del && ci > cur.length) { w = 2200; del = true; }
    else if (del && ci < 0) { del = false; ci = 0; pi = (pi+1) % phrases.length; w = 400; }
    setTimeout(tick, w);
  }
  tick();
})();

// ─── SCROLL REVEAL ────────────────────────────────────────
(function () {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => obs.observe(el));
})();

// ─── 3D TILT ON CARDS ────────────────────────────────────
(function () {
  document.querySelectorAll('.proj-card, .skill-card, .tech-cube, .stat-3d').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = (e.clientX - r.left) / r.width  - .5;
      const y  = (e.clientY - r.top)  / r.height - .5;
      const rx = -y * 10, ry = x * 10;
      card.style.transform = `perspective(600px) translateY(-8px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ─── NAV SHRINK ───────────────────────────────────────────
window.addEventListener('scroll', () => {
  document.querySelector('nav').style.background =
    window.scrollY > 60 ? 'rgba(4,6,15,0.96)' : 'rgba(4,6,15,0.7)';
}, { passive: true });

// ─── SMOOTH SCROLL ────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const t = document.querySelector(a.getAttribute('href'));
    if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  });
});

// ─── BACK TO TOP ──────────────────────────────────────────
document.querySelector('.back-top')?.addEventListener('click', () =>
  window.scrollTo({ top: 0, behavior: 'smooth' })
);

// ─── STAGGER GRID ITEMS ───────────────────────────────────
document.querySelectorAll('.skills-3d-grid, .proj-grid, .icon-showcase').forEach(grid => {
  const obs = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) {
      grid.querySelectorAll('.reveal').forEach((el, i) => {
        el.style.transitionDelay = (i * .07) + 's';
      });
      obs.disconnect();
    }
  }, { threshold: .05 });
  obs.observe(grid);
});

// ─── MOBILE NAV ───────────────────────────────────────────
document.querySelector('.hamburger')?.addEventListener('click', function() {
  document.querySelector('.nav-links').classList.toggle('open');
});

// ══════════════════════════════════════════════════════════
//  RV INTRO SPLASH — ADD-ON ONLY (appended to main.js)
// ══════════════════════════════════════════════════════════
(function () {
  const splash   = document.getElementById('rv-splash');
  const barFill  = document.getElementById('splash-bar-fill');
  const pct      = document.getElementById('splash-pct');
  const lineEl   = document.getElementById('splash-line');
  if (!splash) return;

  // Prevent page scroll while splash is showing
  document.body.style.overflow = 'hidden';

  const bootLines = [
    { txt: 'Initializing neural interface...', clr: 'sl-active' },
    { txt: 'Loading AI/ML modules...',         clr: 'sl-active' },
    { txt: 'Mounting Flask backend...',        clr: 'sl-active' },
    { txt: 'Importing Python libraries...',    clr: 'sl-active' },
    { txt: 'Spinning up 3D renderer...',       clr: 'sl-active' },
    { txt: 'Connecting GitHub repos...',       clr: 'sl-active' },
    { txt: 'System online.',                   clr: 'sl-ok'     },
  ];

  // Spawn floating particles
  const colors  = ['#7b5cff','#ec4899','#2dd4bf','#a78bfa','#f472b6'];
  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'splash-particle';
    const sz = Math.random() * 5 + 2;
    Object.assign(p.style, {
      width:  sz + 'px',
      height: sz + 'px',
      left:   (Math.random() * 100) + '%',
      bottom: '-10px',
      background: colors[Math.floor(Math.random() * colors.length)],
      animationDuration:  (Math.random() * 8 + 6) + 's',
      animationDelay:     (Math.random() * 3) + 's',
      filter: 'blur(' + (Math.random() > .5 ? '1px' : '0px') + ')',
    });
    splash.appendChild(p);
  }

  // Animate progress bar + boot lines
  let progress = 0;
  let lineIdx  = 0;
  const TOTAL_MS = 2600; // total splash duration
  const STEP_MS  = 30;
  const INCREMENT = 100 / (TOTAL_MS / STEP_MS);
  const LINE_INTERVAL = TOTAL_MS / bootLines.length;

  // Show first line immediately
  if (lineEl) {
    lineEl.className = bootLines[0].clr;
    lineEl.textContent = '> ' + bootLines[0].txt;
  }
  lineIdx = 1;

  // Line rotation
  const lineTimer = setInterval(() => {
    if (!lineEl || lineIdx >= bootLines.length) return;
    const bl = bootLines[lineIdx++];
    lineEl.className = bl.clr;
    lineEl.textContent = '> ' + bl.txt;
  }, LINE_INTERVAL);

  // Progress bar
  const barTimer = setInterval(() => {
    progress = Math.min(progress + INCREMENT, 100);
    if (barFill) barFill.style.width = progress + '%';
    if (pct)     pct.textContent     = Math.floor(progress) + '%';

    if (progress >= 100) {
      clearInterval(barTimer);
      clearInterval(lineTimer);
      // Brief pause at 100% then dismiss
      setTimeout(() => {
        splash.classList.add('splash-out');
        document.body.style.overflow = '';
        // Remove from DOM after transition
        setTimeout(() => splash.remove(), 800);
      }, 300);
    }
  }, STEP_MS);
})();