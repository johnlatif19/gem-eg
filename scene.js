
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

export function initScene(containerId) {
  const container = document.getElementById(containerId);
  const loading = document.getElementById("sceneLoading");

  if (!container) return null;

  let scene;
  let camera;
  let renderer;
  let obelisk;
  let animationId;
  let observer;
  let isVisible = true;
  let isDragging = false;
  let previousX = 0;
  let previousY = 0;
  let targetRotation = 0;
  let targetTilt = 0;

  try {
    scene = new THREE.Scene();
    scene.background = new THREE.Color("#080807");

    camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );

    camera.position.set(0, 1.2, 8);

    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.8));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    container.appendChild(renderer.domElement);

    // LIGHTING
    const ambientLight = new THREE.AmbientLight("#fff0cf", 1.3);
    scene.add(ambientLight);

    const goldLight = new THREE.PointLight("#e7b65b", 85, 30);
    goldLight.position.set(3, 4, 5);
    scene.add(goldLight);

    const backLight = new THREE.PointLight("#8d5a20", 65, 20);
    backLight.position.set(-4, 2, -3);
    scene.add(backLight);

    const topLight = new THREE.DirectionalLight("#fff2d2", 2);
    topLight.position.set(0, 8, 4);
    scene.add(topLight);

    // GOLD MATERIAL
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: "#c69a42",
      metalness: 0.88,
      roughness: 0.24
    });

    const darkGoldMaterial = new THREE.MeshStandardMaterial({
      color: "#76501f",
      metalness: 0.8,
      roughness: 0.35
    });

    // OBELISK GROUP
    obelisk = new THREE.Group();

    // Main body
    const bodyGeometry = new THREE.CylinderGeometry(
      0.65,
      0.9,
      3.8,
      4,
      1
    );

    const body = new THREE.Mesh(bodyGeometry, goldMaterial);
    body.position.y = 1.9;
    body.castShadow = true;
    body.receiveShadow = true;
    obelisk.add(body);

    // Pyramid tip
    const tipGeometry = new THREE.ConeGeometry(0.65, 1.4, 4);
    const tip = new THREE.Mesh(tipGeometry, goldMaterial);
    tip.position.y = 4.5;
    tip.rotation.y = Math.PI / 4;
    tip.castShadow = true;
    obelisk.add(tip);

    // Base layers
    const baseGeometry = new THREE.BoxGeometry(2.1, 0.3, 2.1);
    const base = new THREE.Mesh(baseGeometry, darkGoldMaterial);
    base.position.y = -0.2;
    obelisk.add(base);

    const baseTopGeometry = new THREE.BoxGeometry(1.7, 0.22, 1.7);
    const baseTop = new THREE.Mesh(baseTopGeometry, goldMaterial);
    baseTop.position.y = 0.05;
    obelisk.add(baseTop);

    // Decorative rings
    for (let i = 0; i < 4; i++) {
      const ringGeometry = new THREE.TorusGeometry(
        0.72 - i * 0.035,
        0.035,
        8,
        4
      );

      const ring = new THREE.Mesh(ringGeometry, darkGoldMaterial);
      ring.position.y = 0.5 + i * 0.12;
      ring.rotation.y = Math.PI / 4;
      obelisk.add(ring);
    }

    // Decorative central emblem
    const emblemGeometry = new THREE.OctahedronGeometry(0.25, 0);
    const emblem = new THREE.Mesh(emblemGeometry, darkGoldMaterial);
    emblem.position.set(0, 2.3, 0.68);
    obelisk.add(emblem);

    scene.add(obelisk);

    // FLOOR
    const floorGeometry = new THREE.CircleGeometry(5, 64);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: "#17130d",
      metalness: 0.5,
      roughness: 0.8
    });

    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.4;
    floor.receiveShadow = true;
    scene.add(floor);

    // FLOATING PARTICLES
    const particleCount = 100;
    const positions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = Math.random() * 7;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      color: "#d6b36b",
      size: 0.035,
      transparent: true,
      opacity: 0.65
    });

    const particles = new THREE.Points(
      particleGeometry,
      particleMaterial
    );

    scene.add(particles);

    // RESIZE
    function resize() {
      if (!container.clientWidth || !container.clientHeight) return;

      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(
        container.clientWidth,
        container.clientHeight
      );
    }

    window.addEventListener("resize", resize);

    // MOUSE AND TOUCH INTERACTION
    const canvas = renderer.domElement;

    function pointerDown(event) {
      isDragging = true;
      previousX = event.clientX;
      previousY = event.clientY;
      canvas.style.cursor = "grabbing";
    }

    function pointerMove(event) {
      if (!isDragging) return;

      const deltaX = event.clientX - previousX;
      const deltaY = event.clientY - previousY;

      targetRotation += deltaX * 0.008;
      targetTilt += deltaY * 0.003;

      targetTilt = THREE.MathUtils.clamp(
        targetTilt,
        -0.25,
        0.25
      );

      previousX = event.clientX;
      previousY = event.clientY;
    }

    function pointerUp() {
      isDragging = false;
      canvas.style.cursor = "grab";
    }

    canvas.style.cursor = "grab";
    canvas.style.touchAction = "pan-y";

    canvas.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointermove", pointerMove);
    window.addEventListener("pointerup", pointerUp);
    window.addEventListener("pointercancel", pointerUp);

    // REDUCED MOTION
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // VISIBILITY OBSERVER
    observer = new IntersectionObserver(entries => {
      isVisible = entries[0].isIntersecting;
    });

    observer.observe(container);

    // ANIMATION
    const clock = new THREE.Clock();

    function animate() {
      animationId = requestAnimationFrame(animate);

      if (!isVisible || document.hidden) return;

      const time = clock.getElapsedTime();

      if (!isDragging && !reducedMotion) {
        targetRotation += 0.002;
      }

      obelisk.rotation.y +=
        (targetRotation - obelisk.rotation.y) * 0.06;

      obelisk.rotation.x +=
        (targetTilt - obelisk.rotation.x) * 0.06;

      if (!reducedMotion) {
        obelisk.position.y = Math.sin(time * 0.8) * 0.08;
        particles.rotation.y = time * 0.025;
      }

      renderer.render(scene, camera);

      if (loading) loading.style.display = "none";
    }

    animate();

    // CLEANUP
    return function destroy() {
      cancelAnimationFrame(animationId);
      observer?.disconnect();

      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", pointerMove);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("pointercancel", pointerUp);

      canvas.removeEventListener("pointerdown", pointerDown);

      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          const materials = Array.isArray(object.material)
            ? object.material
            : [object.material];

          materials.forEach(material => material.dispose());
        }
      });

      renderer.dispose();
      renderer.domElement.remove();
    };

  } catch (error) {
    console.error("3D scene error:", error);

    if (loading) {
      loading.textContent = "3D EXPERIENCE UNAVAILABLE";
    }

    return null;
  }
}
