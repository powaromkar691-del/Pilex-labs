"use client";

import { useEffect, useRef } from "react";
import type * as ThreeTypes from "three";

type Strand = {
  core: ThreeTypes.Mesh<ThreeTypes.TubeGeometry, ThreeTypes.MeshStandardMaterial>;
  glow: ThreeTypes.Mesh<ThreeTypes.TubeGeometry, ThreeTypes.MeshBasicMaterial>;
};

const palettes = [
  { tubes: ["#ff4fd8", "#765bff", "#42d9ff", "#ff8a65", "#b28cff"], lights: ["#8c75ff", "#ff65c8"] },
  { tubes: ["#5e7bff", "#ed5bff", "#4ee6ff", "#ff9b70", "#9e8aff"], lights: ["#5d91ff", "#e75dff"] },
  { tubes: ["#f45bbd", "#8b6bff", "#55cfff", "#ffad72", "#c0a0ff"], lights: ["#a77aff", "#ff7fba"] },
];

export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let three: typeof import("three") | undefined;
    let renderer: ThreeTypes.WebGLRenderer | undefined;
    let scene: ThreeTypes.Scene | undefined;
    let camera: ThreeTypes.PerspectiveCamera | undefined;
    let group: ThreeTypes.Group | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let intersectionObserver: IntersectionObserver | undefined;
    let animationFrame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let inView = true;
    let paletteIndex = 0;
    let renderFrame: (() => void) | undefined;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frameInterval = window.innerWidth < 680 ? 50 : 34;
    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };
    const strands: Strand[] = [];
    const pointLights: ThreeTypes.PointLight[] = [];

    const updatePalette = () => {
      const palette = palettes[paletteIndex];
      strands.forEach((strand, index) => {
        const color = palette.tubes[index];
        strand.core.material.color.set(color);
        strand.core.material.emissive.set(color);
        strand.glow.material.color.set(color);
      });
      pointLights.forEach((light, index) => light.color.set(palette.lights[index]));
      renderFrame?.();
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = canvas.getBoundingClientRect();
      targetPointer.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
      targetPointer.y = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1);
    };

    const onPointerLeave = () => {
      targetPointer.x = 0;
      targetPointer.y = 0;
    };

    const onActivate = () => {
      paletteIndex = (paletteIndex + 1) % palettes.length;
      updatePalette();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        onActivate();
      }
    };

    const stop = () => {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      animationFrame = 0;
    };

    const start = () => {
      if (disposed || reduceMotion || !inView || document.hidden || animationFrame) return;
      const animate = (time: number) => {
        if (disposed || !inView || document.hidden) {
          animationFrame = 0;
          return;
        }
        if (time - lastFrame >= frameInterval) {
          lastFrame = time;
          currentPointer.x += (targetPointer.x - currentPointer.x) * 0.075;
          currentPointer.y += (targetPointer.y - currentPointer.y) * 0.075;
          elapsed = time * 0.00032;

          strands.forEach((strand, index) => {
            const points: ThreeTypes.Vector3[] = [];
            const phase = index * 2.05;
            const pointerU = (currentPointer.x + 1) * 0.5;

            for (let step = 0; step <= 40; step += 1) {
              const u = step / 40;
              const bend = Math.exp(-Math.pow((u - pointerU) / 0.15, 2));
              const x = (u - 0.5) * 9.1 + currentPointer.x * 0.18 * bend;
              const wave = Math.sin(u * Math.PI * 2.25 + phase + elapsed) * 0.34;
              const detail = Math.sin(u * Math.PI * 4.2 - elapsed * 0.7 + phase) * 0.12;
              const y = (index - 2) * 0.38 + wave + detail + currentPointer.y * 0.68 * bend;
              const z = Math.cos(u * Math.PI * 2.1 + phase + elapsed * 0.72) * 0.48 + bend * 0.8;
              points.push(new (three!.Vector3)(x, y, z));
            }

            const curve = new (three!.CatmullRomCurve3)(points);
            const coreGeometry = new (three!.TubeGeometry)(curve, 88, 0.026 + index * 0.004, 8, false);
            const glowGeometry = new (three!.TubeGeometry)(curve, 88, 0.085 + index * 0.006, 8, false);
            strand.core.geometry.dispose();
            strand.glow.geometry.dispose();
            strand.core.geometry = coreGeometry;
            strand.glow.geometry = glowGeometry;
          });

          if (group) {
            group.rotation.y = currentPointer.x * 0.055 + Math.sin(elapsed * 0.45) * 0.035;
            group.rotation.x = currentPointer.y * -0.035 + Math.cos(elapsed * 0.35) * 0.025;
          }
          renderer?.render(scene!, camera!);
        }
        animationFrame = requestAnimationFrame(animate);
      };
      animationFrame = requestAnimationFrame(animate);
    };

    const onVisibilityChange = () => {
      if (document.hidden) stop();
      else start();
    };

    const init = async () => {
      try {
        three = await import("three");
        if (disposed) return;
        const THREE = three;

        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: window.innerWidth > 680,
          powerPreference: "low-power",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.4));
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
        camera.position.z = 10;
        group = new THREE.Group();
        scene.add(group);

        scene.add(new THREE.HemisphereLight(0xcbd8ff, 0x17233d, 2.1));
        const blueLight = new THREE.PointLight(0x819bff, 22, 18);
        blueLight.position.set(-3.5, 2.5, 4);
        const coralLight = new THREE.PointLight(0xe18a69, 16, 16);
        coralLight.position.set(3.5, -1.5, 3);
        scene.add(blueLight, coralLight);
        pointLights.push(blueLight, coralLight);

        const initialPalette = palettes[paletteIndex];
        initialPalette.tubes.forEach((color, index) => {
          const coreMaterial = new THREE.MeshStandardMaterial({
            color,
            emissive: color,
            emissiveIntensity: 1.1,
            metalness: 0.28,
            roughness: 0.3,
          });
          const glowMaterial = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity: 0.13,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          });
          const initialCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-4.5, (index - 2) * 0.38, 0),
            new THREE.Vector3(0, (index - 2) * 0.38, 0),
            new THREE.Vector3(4.5, (index - 2) * 0.38, 0),
          ]);
          const core = new THREE.Mesh(
            new THREE.TubeGeometry(initialCurve, 88, 0.026 + index * 0.004, 8, false),
            coreMaterial,
          );
          const glow = new THREE.Mesh(
            new THREE.TubeGeometry(initialCurve, 88, 0.085 + index * 0.006, 8, false),
            glowMaterial,
          );
          group!.add(glow, core);
          strands.push({ core, glow });
        });

        const resize = () => {
          if (!renderer || !camera) return;
          const width = Math.max(canvas.clientWidth, 1);
          const height = Math.max(canvas.clientHeight, 1);
          renderer.setSize(width, height, false);
          camera.aspect = width / height;
          camera.updateProjectionMatrix();
          if (reduceMotion) renderer.render(scene!, camera);
        };
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(canvas);
        resize();

        renderFrame = () => renderer?.render(scene!, camera!);
        canvas.addEventListener("pointermove", onPointerMove, { passive: true });
        canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
        canvas.addEventListener("click", onActivate);
        canvas.addEventListener("keydown", onKeyDown);

        intersectionObserver = new IntersectionObserver(([entry]) => {
          inView = entry.isIntersecting;
          if (inView) start();
          else stop();
        });
        intersectionObserver.observe(canvas);
        document.addEventListener("visibilitychange", onVisibilityChange);

        if (reduceMotion) renderer.render(scene, camera);
        else start();
      } catch (error) {
        console.warn("Interactive tube background unavailable; using the static hero background.", error);
      }
    };

    void init();

    return () => {
      disposed = true;
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("click", onActivate);
      canvas.removeEventListener("keydown", onKeyDown);
      strands.forEach(({ core, glow }) => {
        core.geometry.dispose();
        core.material.dispose();
        glow.geometry.dispose();
        glow.material.dispose();
      });
      renderer?.dispose();
      renderer?.forceContextLoss();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="hero-canvas"
      aria-label="Interactive 3D tubes. Move the pointer to bend the tubes and click to change their colours."
      role="img"
      tabIndex={0}
    />
  );
}
