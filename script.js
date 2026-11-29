// ---------- Scroll reveal ----------
document.documentElement.classList.add('js');

(function () {
  var targets = document.querySelectorAll(
    '.section h2, .section > p, .project-card, .skill-group, .contact-links'
  );
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach(function (el, i) {
    el.classList.add('reveal');
    el.style.setProperty('--d', (i % 4) * 90 + 'ms');
    io.observe(el);
  });
})();

// ---------- 3D tilt on cards and photo ----------
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;

  document.querySelectorAll('.project-card, .skill-group, .hero-photo').forEach(function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform =
        'perspective(900px) rotateX(' + (-y * 14).toFixed(2) + 'deg) rotateY(' +
        (x * 14).toFixed(2) + 'deg) scale3d(1.03, 1.03, 1.03)';
    });
    el.addEventListener('mouseleave', function () {
      el.style.transform = '';
    });
  });
})();

// ---------- Three.js 3D background ----------
(function () {
  var canvas = document.getElementById('bg-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = window.innerWidth < 700;

  var renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.z = 7;

  // Starfield of particles
  var count = isSmall ? 400 : 1000;
  var positions = new Float32Array(count * 3);
  for (var i = 0; i < count * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 34;
  }
  var starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  var stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0x7fb0ff, size: 0.04, transparent: true, opacity: 0.85 })
  );
  scene.add(stars);

  // Wireframe shapes
  var knot = new THREE.Mesh(
    new THREE.TorusKnotGeometry(1.2, 0.34, 140, 18),
    new THREE.MeshBasicMaterial({ color: 0x4f8cff, wireframe: true, transparent: true, opacity: 0.32 })
  );
  knot.position.set(isSmall ? 0 : 3.4, 0.4, -2);
  scene.add(knot);

  var ico = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.0, 1),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, wireframe: true, transparent: true, opacity: 0.28 })
  );
  ico.position.set(-4.2, -2, -3);
  scene.add(ico);

  var ring = new THREE.Mesh(
    new THREE.TorusGeometry(1.3, 0.04, 16, 80),
    new THREE.MeshBasicMaterial({ color: 0x8b5cf6, transparent: true, opacity: 0.4 })
  );
  ring.position.set(-2.5, 2.4, -4);
  scene.add(ring);

  function resize() {
    var w = window.innerWidth;
    var h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Mouse + scroll reactions
  var mx = 0, my = 0, tx = 0, ty = 0, scrollY = 0;
  window.addEventListener('mousemove', function (e) {
    tx = (e.clientX / window.innerWidth - 0.5) * 2;
    ty = (e.clientY / window.innerHeight - 0.5) * 2;
  });
  window.addEventListener('scroll', function () { scrollY = window.scrollY; });

  var clock = new THREE.Clock();

  function frame() {
    var t = clock.getElapsedTime();

    mx += (tx - mx) * 0.05;
    my += (ty - my) * 0.05;

    stars.rotation.y = t * 0.02 + scrollY * 0.0003;
    stars.rotation.x = scrollY * 0.00015;

    knot.rotation.x = t * 0.15 + scrollY * 0.0008;
    knot.rotation.y = t * 0.2;
    ico.rotation.x = t * 0.2;
    ico.rotation.y = t * 0.25 + scrollY * 0.001;
    ring.rotation.x = t * 0.3;
    ring.rotation.y = t * 0.15;

    camera.position.x = mx * 0.6;
    camera.position.y = -my * 0.4 - scrollY * 0.0012;
    camera.lookAt(0, -scrollY * 0.0012, 0);

    renderer.render(scene, camera);
    if (!reduce) requestAnimationFrame(frame);
  }
  frame();
})();
