const year = document.querySelector("#year");

if (year) {
  year.textContent = new Date().getFullYear();
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));

    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
});

const canvas = document.querySelector("#hero-canvas");

function startFallbackAnimation(targetCanvas) {
  const context = targetCanvas.getContext("2d");
  const points = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random(),
    z: Math.random() * 0.8 + 0.2,
    speed: Math.random() * 0.0008 + 0.0003,
  }));

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    targetCanvas.width = Math.floor(targetCanvas.clientWidth * ratio);
    targetCanvas.height = Math.floor(targetCanvas.clientHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function draw() {
    const width = targetCanvas.clientWidth;
    const height = targetCanvas.clientHeight;

    context.clearRect(0, 0, width, height);
    context.fillStyle = "#07090d";
    context.fillRect(0, 0, width, height);

    points.forEach((point, index) => {
      point.x += point.speed;

      if (point.x > 1.08) {
        point.x = -0.08;
        point.y = Math.random();
      }

      const x = width * point.x;
      const y = height * point.y;
      const size = 1.4 + point.z * 3.4;

      context.beginPath();
      context.fillStyle = index % 3 === 0 ? "#4fd1c5" : index % 3 === 1 ? "#f59e5b" : "#80d26b";
      context.globalAlpha = 0.38 + point.z * 0.42;
      context.arc(x, y, size, 0, Math.PI * 2);
      context.fill();
    });

    context.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  window.addEventListener("resize", resize);
  draw();
}

function startThreeScene(targetCanvas) {
  if (!window.THREE || !targetCanvas) {
    startFallbackAnimation(targetCanvas);
    return;
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({
    canvas: targetCanvas,
    antialias: true,
    alpha: true,
  });

  camera.position.set(0, 0.3, 7);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const group = new THREE.Group();
  scene.add(group);

  const cubeMaterial = new THREE.MeshStandardMaterial({
    color: 0x4fd1c5,
    metalness: 0.42,
    roughness: 0.22,
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0xf59e5b,
    metalness: 0.34,
    roughness: 0.3,
  });
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x80d26b,
    transparent: true,
    opacity: 0.62,
  });

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(1.35, 1), cubeMaterial);
  group.add(core);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.25, 0.035, 16, 120),
    accentMaterial
  );
  ring.rotation.x = Math.PI / 2.7;
  group.add(ring);

  const secondaryRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.08, 0.018, 16, 120),
    cubeMaterial
  );
  secondaryRing.rotation.y = Math.PI / 2.4;
  group.add(secondaryRing);

  const particlesGeometry = new THREE.BufferGeometry();
  const particleCount = 520;
  const positions = new Float32Array(particleCount * 3);

  for (let index = 0; index < particleCount; index += 1) {
    const radius = 3.2 + Math.random() * 4.4;
    const angle = Math.random() * Math.PI * 2;
    const height = (Math.random() - 0.5) * 4.8;

    positions[index * 3] = Math.cos(angle) * radius;
    positions[index * 3 + 1] = height;
    positions[index * 3 + 2] = Math.sin(angle) * radius;
  }

  particlesGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const particles = new THREE.Points(
    particlesGeometry,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.026,
      transparent: true,
      opacity: 0.66,
    })
  );
  scene.add(particles);

  const pathPoints = [
    new THREE.Vector3(-3.4, -1.2, 0),
    new THREE.Vector3(-1.2, 0.9, -1.4),
    new THREE.Vector3(1.4, -0.5, 0.8),
    new THREE.Vector3(3.2, 1.1, -0.4),
  ];
  const orbitLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pathPoints), lineMaterial);
  scene.add(orbitLine);

  scene.add(new THREE.AmbientLight(0xffffff, 0.58));

  const keyLight = new THREE.PointLight(0x4fd1c5, 2.6, 16);
  keyLight.position.set(3.5, 4, 5);
  scene.add(keyLight);

  const warmLight = new THREE.PointLight(0xf59e5b, 1.8, 14);
  warmLight.position.set(-4, -2, 3);
  scene.add(warmLight);

  function resize() {
    const width = targetCanvas.clientWidth;
    const height = targetCanvas.clientHeight;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  }

  function animate(time) {
    const seconds = time * 0.001;

    group.rotation.x = seconds * 0.18;
    group.rotation.y = seconds * 0.34;
    ring.rotation.z = seconds * 0.58;
    secondaryRing.rotation.x = seconds * 0.26;
    particles.rotation.y = seconds * 0.045;
    particles.rotation.x = Math.sin(seconds * 0.2) * 0.12;
    orbitLine.rotation.y = seconds * 0.25;

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener("resize", resize);
  requestAnimationFrame(animate);
}

if (canvas) {
  window.addEventListener("load", () => startThreeScene(canvas));
}
