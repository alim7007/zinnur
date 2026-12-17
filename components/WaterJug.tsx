"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export default function WaterJug() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 8);

    scene.add(new THREE.AmbientLight(0xffffff, 0.5));
    const key = new THREE.DirectionalLight(0xffffff, 2);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0x42c8f4, 30, 20);
    rim.position.set(-3, 1, 3);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    // Bottle profile (matches the photo: 4 ribs, label zone, wide shoulders)
    const profile: [number, number][] = [
      [0, -1.8],
      [0.55, -1.8],
      [0.82, -1.75],
      [0.96, -1.62],
      [1, -1.5],
      [1, -1.4],
      [0.95, -1.34],
      [0.94, -1.12],
      [1, -1.06],
      [1, -0.86],
      [0.94, -0.8],
      [0.94, -0.1],
      [1, -0.05],
      [1, 0.13],
      [0.94, 0.19],
      [0.94, 0.36],
      [1, 0.42],
      [1, 0.62],
      [0.95, 0.7],
      [0.9, 0.85],
      [0.7, 1.0],
      [0.45, 1.14],
      [0.27, 1.24],
      [0.22, 1.3],
      [0.2, 1.36],
      [0.2, 1.52],
    ];

    const plastic = new THREE.MeshPhysicalMaterial({
      color: 0x7cc6f5,
      transparent: true,
      opacity: 0.5,
      roughness: 0.08,
      metalness: 0,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.7,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const bottle = new THREE.Mesh(
      new THREE.LatheGeometry(
        profile.map(([x, y]) => new THREE.Vector2(x, y)),
        96,
      ),
      plastic,
    );
    bottle.renderOrder = 3;
    group.add(bottle);

    // Water inside
    const waterPts = [
      ...profile
        .filter(([, y]) => y <= 1.36)
        .map(([x, y]) => new THREE.Vector2(x * 0.95, y * 0.99)),
      new THREE.Vector2(0, 1.36),
    ];
    const water = new THREE.Mesh(
      new THREE.LatheGeometry(waterPts, 96),
      new THREE.MeshPhysicalMaterial({
        color: 0x3da5ec,
        transparent: true,
        opacity: 0.55,
        roughness: 0.05,
        clearcoat: 1,
        emissive: 0x0b4f94,
        emissiveIntensity: 0.25,
        depthWrite: false,
      }),
    );
    water.renderOrder = 1;
    group.add(water);

    // Frosted texture on ribs
    const nc = document.createElement("canvas");
    nc.width = 128;
    nc.height = 128;
    const nctx = nc.getContext("2d")!;
    nctx.fillStyle = "#808080";
    nctx.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 900; i++) {
      const x = Math.random() * 128,
        y = Math.random() * 128,
        r = 2 + Math.random() * 4;
      const g = nctx.createRadialGradient(x, y, 0, x, y, r);
      const v = Math.random() > 0.5 ? 255 : 40;
      g.addColorStop(0, `rgba(${v},${v},${v},0.7)`);
      g.addColorStop(1, "rgba(128,128,128,0)");
      nctx.fillStyle = g;
      nctx.beginPath();
      nctx.arc(x, y, r, 0, 7);
      nctx.fill();
    }
    const noiseTex = new THREE.CanvasTexture(nc);
    noiseTex.wrapS = noiseTex.wrapT = THREE.RepeatWrapping;
    noiseTex.repeat.set(30, 3);
    const ribMat = new THREE.MeshStandardMaterial({
      color: 0xc4e7ff,
      transparent: true,
      opacity: 0.38,
      roughness: 0.5,
      bumpMap: noiseTex,
      bumpScale: 3,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const ribBands: [number, number][] = [
      [-1.66, -1.42],
      [-1.04, -0.88],
      [-0.03, 0.11],
      [0.44, 0.6],
    ];
    for (const [a, b] of ribBands) {
      const m = new THREE.Mesh(
        new THREE.CylinderGeometry(1.006, 1.006, b - a, 96, 1, true),
        ribMat,
      );
      m.position.y = (a + b) / 2;
      m.renderOrder = 4;
      group.add(m);
    }

    // Label cut from the real photo
    const LW = 2048,
      LH = 240,
      frac = 0.3;
    const lc = document.createElement("canvas");
    lc.width = LW;
    lc.height = LH;
    const lctx = lc.getContext("2d")!;
    lctx.fillStyle = "#e3f3fd";
    lctx.fillRect(0, 0, LW, LH);
    lctx.fillStyle = "#0b4fa8";
    lctx.fillRect(0, LH * 0.77, LW, LH * 0.23);
    const labelTex = new THREE.CanvasTexture(lc);
    labelTex.colorSpace = THREE.SRGBColorSpace;
    labelTex.wrapS = THREE.RepeatWrapping;
    labelTex.offset.x = 0.25;
    labelTex.anisotropy = 8;

    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive) return;
      const k = img.naturalWidth / 1024;
      const cw = LW * frac;
      for (const cx of [LW * 0.25, LW * 0.75]) {
        lctx.drawImage(
          img,
          125 * k,
          830 * k,
          780 * k,
          300 * k,
          cx - cw / 2,
          0,
          cw,
          LH,
        );
      }
      labelTex.needsUpdate = true;
    };
    img.src = "/images/single.png";

    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.947, 0.947, 0.74, 96, 1, true),
      new THREE.MeshStandardMaterial({
        map: labelTex,
        roughness: 0.45,
        side: THREE.DoubleSide,
      }),
    );
    label.position.y = -0.5;
    group.add(label);

    // Cap + neck ring
    const capPts = [
      [0, 1.81],
      [0.18, 1.8],
      [0.23, 1.76],
      [0.235, 1.7],
      [0.235, 1.54],
      [0.21, 1.52],
      [0, 1.52],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    group.add(
      new THREE.Mesh(
        new THREE.LatheGeometry(capPts, 48),
        new THREE.MeshPhysicalMaterial({
          color: 0x1160d0,
          roughness: 0.25,
          clearcoat: 1,
        }),
      ),
    );
    const neckRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.035, 12, 48),
      new THREE.MeshPhysicalMaterial({
        color: 0x0a4fb5,
        roughness: 0.3,
        clearcoat: 1,
      }),
    );
    neckRing.rotation.x = Math.PI / 2;
    neckRing.position.y = 1.3;
    group.add(neckRing);

    // Bubbles
    const bubbleGeo = new THREE.SphereGeometry(0.03, 10, 10);
    const bubbleMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xbfeaff,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.8,
    });
    const bubbles = Array.from({ length: 18 }, () => {
      const m = new THREE.Mesh(bubbleGeo, bubbleMat);
      const a = Math.random() * Math.PI * 2,
        r = Math.random() * 0.7;
      m.position.set(
        Math.cos(a) * r,
        -1.6 + Math.random() * 2.5,
        Math.sin(a) * r,
      );
      m.scale.setScalar(0.5 + Math.random());
      group.add(m);
      return { m, speed: 0.15 + Math.random() * 0.3, a, r };
    });

    // Pouring droplets
    const dropGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const dropMat = new THREE.MeshStandardMaterial({ color: 0x42c8f4 });
    const drops = Array.from({ length: 30 }, () => {
      const m = new THREE.Mesh(dropGeo, dropMat);
      m.visible = false;
      scene.add(m);
      return { m, v: new THREE.Vector3(), life: 0 };
    });

    const mouse = { x: 0, y: 0 };
    let energy = 0,
      lastScroll = window.scrollY,
      pSmooth = 0,
      base = { x: 0, y: 0, s: 1 };

    function resize() {
      const w = window.innerWidth,
        h = window.innerHeight;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const visW =
        2 * Math.tan(THREE.MathUtils.degToRad(20)) * 8 * camera.aspect;
      const mobile = w < 850;
      base = mobile
        ? { x: 0, y: -1.2, s: 0.55 }
        : { x: visW * 0.24, y: 0, s: 0.85 };
    }
    function onMove(e: PointerEvent) {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
      energy = Math.min(1, energy + 0.02);
    }
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove);

    let raf = 0,
      prev = performance.now();
    const spout = new THREE.Vector3();

    function loop(now: number) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      const time = now / 1000;
      const sy = window.scrollY;
      const p = Math.min(1, sy / (window.innerHeight * 0.9));
      pSmooth += (p - pSmooth) * 0.08;

      energy = Math.min(1, energy + Math.abs(sy - lastScroll) * 0.004);
      lastScroll = sy;
      energy *= 0.95;

      group.position.x = base.x * (1 - pSmooth);
      group.position.y = base.y + Math.sin(time * 1.2) * 0.08 + pSmooth * 0.4;
      group.scale.setScalar(base.s * (1 - pSmooth * 0.3));
      group.rotation.y =
        Math.sin(time * 0.6) * 0.45 + sy * 0.004 + mouse.x * 0.3;
      group.rotation.z = pSmooth * 1.0 + mouse.y * 0.05;
      group.rotation.x = mouse.y * 0.1;

      mount.style.opacity = String(1 - Math.max(0, (pSmooth - 0.7) / 0.3));

      // water slosh
      const w = 1 + Math.sin(time * 7) * energy * 0.025;
      water.scale.set(w, 1, w);

      for (const b of bubbles) {
        b.m.position.y += b.speed * dt * (1 + energy * 4);
        if (b.m.position.y > 1.0) b.m.position.y = -1.6;
        b.m.position.x = Math.cos(b.a + time * 0.5) * b.r;
        b.m.position.z = Math.sin(b.a + time * 0.5) * b.r;
      }

      group.updateMatrixWorld();
      if (pSmooth > 0.25 && pSmooth < 0.9 && Math.random() < 0.6) {
        const d = drops.find((x) => x.life <= 0);
        if (d) {
          spout.set(0, 1.85, 0).applyMatrix4(group.matrixWorld);
          d.m.position.copy(spout);
          d.v.set(-1 - Math.random(), -0.5, (Math.random() - 0.5) * 0.4);
          d.life = 1.5;
          d.m.visible = true;
        }
      }
      for (const d of drops) {
        if (d.life <= 0) continue;
        d.v.y -= 9 * dt;
        d.m.position.addScaledVector(d.v, dt);
        d.life -= dt;
        if (d.life <= 0) d.m.visible = false;
      }

      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
      labelTex.dispose();
      noiseTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="jug-layer" ref={mountRef} />;
}
