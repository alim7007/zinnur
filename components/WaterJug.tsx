"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function WaterJug() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current!;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0, 8);

    scene.add(new THREE.AmbientLight(0xffffff, 1.3));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.PointLight(0x42c8f4, 40, 20);
    rim.position.set(-3, 1, 3);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    // Jug body
    const bodyPts = [
      [0, -1.35],
      [0.8, -1.35],
      [0.95, -1.25],
      [1, -1.05],
      [1, 0.75],
      [0.92, 1.0],
      [0.5, 1.25],
      [0.46, 1.4],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xcdefff,
      transparent: true,
      opacity: 0.3,
      roughness: 0.05,
      clearcoat: 1,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    group.add(new THREE.Mesh(new THREE.LatheGeometry(bodyPts, 48), glassMat));

    // Water
    const waterPts = [
      [0, -1.3],
      [0.78, -1.3],
      [0.93, -1.2],
      [0.97, -1.0],
      [0.97, 0.3],
      [0, 0.3],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    group.add(
      new THREE.Mesh(
        new THREE.LatheGeometry(waterPts, 48),
        new THREE.MeshStandardMaterial({
          color: 0x2aa8ee,
          transparent: true,
          opacity: 0.85,
          roughness: 0.2,
        }),
      ),
    );

    // Water surface (ripples)
    const surface = new THREE.Mesh(
      new THREE.RingGeometry(0, 0.96, 48, 16),
      new THREE.MeshStandardMaterial({
        color: 0x7fdcff,
        roughness: 0.1,
        side: THREE.DoubleSide,
      }),
    );
    surface.rotation.x = -Math.PI / 2;
    surface.position.y = 0.301;
    group.add(surface);

    // Cap
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0x0756b8, roughness: 0.4 }),
    );
    cap.position.y = 1.55;
    group.add(cap);

    // Label
    const lc = document.createElement("canvas");
    lc.width = 512;
    lc.height = 128;
    const lctx = lc.getContext("2d")!;
    lctx.fillStyle = "#0756b8";
    lctx.fillRect(0, 0, 512, 128);
    lctx.fillStyle = "#fff";
    lctx.font = "800 64px Arial";
    lctx.textAlign = "center";
    lctx.fillText("ZINNUR", 256, 66);
    lctx.font = "700 24px Arial";
    lctx.fillText("20 L · DRINKING WATER", 256, 102);
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(1.012, 1.012, 0.8, 48, 1, true),
      new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(lc),
        side: THREE.DoubleSide,
      }),
    );
    label.position.y = -0.55;
    group.add(label);

    // Pouring droplets
    const dropGeo = new THREE.SphereGeometry(0.06, 8, 8);
    const dropMat = new THREE.MeshStandardMaterial({ color: 0x42c8f4 });
    const drops = Array.from({ length: 30 }, () => {
      const m = new THREE.Mesh(dropGeo, dropMat);
      m.visible = false;
      scene.add(m);
      return { m, v: new THREE.Vector3(), life: 0 };
    });

    // State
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
        ? { x: 0, y: -1.3, s: 0.7 }
        : { x: visW * 0.24, y: 0, s: 1 };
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
      group.rotation.y = sy * 0.006 + time * 0.25 + mouse.x * 0.3;
      group.rotation.z = pSmooth * 1.0 + mouse.y * 0.05;
      group.rotation.x = mouse.y * 0.1;

      const fade = 1 - Math.max(0, (pSmooth - 0.7) / 0.3);
      mount.style.opacity = String(fade);

      // ripples
      const pos = surface.geometry.attributes.position;
      const amp = 0.012 + energy * 0.07;
      for (let i = 0; i < pos.count; i++) {
        const r = Math.hypot(pos.getX(i), pos.getY(i));
        pos.setZ(i, Math.sin(r * 9 - time * 5) * amp * (1 - r * 0.6));
      }
      pos.needsUpdate = true;
      surface.geometry.computeVertexNormals();

      // pouring
      group.updateMatrixWorld();
      if (pSmooth > 0.25 && pSmooth < 0.9 && Math.random() < 0.6) {
        const d = drops.find((x) => x.life <= 0);
        if (d) {
          spout.set(0, 1.5, 0).applyMatrix4(group.matrixWorld);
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
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
      });
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="jug-layer" ref={mountRef} />;
}
