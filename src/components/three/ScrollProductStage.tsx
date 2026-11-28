import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { PRODUCTS } from '../../data/products';
import { buildProceduralProduct } from './modelsBuilder';
import {
  applyStudioEnvironment,
  createContactShadowTexture,
  detectSoftwareGl,
  disposeObject3D,
} from './sceneUtils';

interface ScrollProductStageProps {
  progressRef: React.MutableRefObject<number>;
}

interface StageKeyframe {
  t: number;
  rotX: number;
  rotY: number;
  camPos: [number, number, number];
  lookAt: [number, number, number];
  explode: number;
  keyIntensity: number;
  rimIntensity: number;
}

// 8-Stage Choreographed Sequence synchronized with CinematicStorytelling chapters
const STAGE_KEYFRAMES: StageKeyframe[] = [
  // 01: Device Introduction — sculptural 3/4 silhouette
  {
    t: 0.0,
    rotX: 0.08,
    rotY: -0.45,
    camPos: [0.55, 0.25, 3.65],
    lookAt: [0, 0, 0],
    explode: 0.0,
    keyIntensity: 2.1,
    rimIntensity: 1.35,
  },
  // 02: Front Display Presentation — LTPO Micro-OLED plane
  {
    t: 0.143,
    rotX: 0.02,
    rotY: 0.04,
    camPos: [0.0, 0.08, 2.95],
    lookAt: [0, 0.04, 0],
    explode: 0.0,
    keyIntensity: 1.95,
    rimIntensity: 1.2,
  },
  // 03: Side-Profile & Port Reveal — Ti-6Al-4V frame & USB-C port
  {
    t: 0.286,
    rotX: 0.14,
    rotY: 1.48,
    camPos: [0.3, 0.06, 2.88],
    lookAt: [0, -0.05, 0],
    explode: 0.0,
    keyIntensity: 2.35,
    rimIntensity: 1.7,
  },
  // 04: Rear Ceramic Design — matte zirconia & induction back
  {
    t: 0.429,
    rotX: 0.06,
    rotY: 2.88,
    camPos: [-0.28, 0.12, 3.2],
    lookAt: [0, 0.04, 0],
    explode: 0.0,
    keyIntensity: 2.05,
    rimIntensity: 1.5,
  },
  // 05: Triple Periscope Camera System — angled close-up on sapphire ring
  {
    t: 0.571,
    rotX: -0.16,
    rotY: 3.45,
    camPos: [0.22, 0.48, 2.28],
    lookAt: [0.02, 0.48, 0],
    explode: 0.08,
    keyIntensity: 2.45,
    rimIntensity: 1.85,
  },
  // 06: Internal Engineering Reveal — 10-part exploded stack
  {
    t: 0.714,
    rotX: 0.16,
    rotY: 0.88,
    camPos: [0.95, 0.28, 3.55],
    lookAt: [0, 0, 0],
    explode: 0.92,
    keyIntensity: 2.3,
    rimIntensity: 1.65,
  },
  // 07: Materials & Thermal Construction — copper vapor plate & S1 silicon focus
  {
    t: 0.857,
    rotX: 0.12,
    rotY: -0.95,
    camPos: [-0.82, 0.18, 2.9],
    lookAt: [0, -0.08, 0],
    explode: 1.0,
    keyIntensity: 2.4,
    rimIntensity: 1.8,
  },
  // 08: Final Complete-Device Presentation — seamless reassembly
  {
    t: 1.0,
    rotX: 0.06,
    rotY: -0.32,
    camPos: [0.42, 0.18, 3.35],
    lookAt: [0, 0, 0],
    explode: 0.0,
    keyIntensity: 2.2,
    rimIntensity: 1.5,
  },
];

function sampleKeyframes(progress: number): StageKeyframe {
  const clamped = THREE.MathUtils.clamp(progress, 0, 1);
  for (let i = 0; i < STAGE_KEYFRAMES.length - 1; i++) {
    const a = STAGE_KEYFRAMES[i];
    const b = STAGE_KEYFRAMES[i + 1];
    if (clamped >= a.t && clamped <= b.t) {
      const span = b.t - a.t || 1;
      const raw = (clamped - a.t) / span;
      // Smoothstep easing between chapter anchors
      const u = raw * raw * (3 - 2 * raw);
      return {
        t: clamped,
        rotX: THREE.MathUtils.lerp(a.rotX, b.rotX, u),
        rotY: THREE.MathUtils.lerp(a.rotY, b.rotY, u),
        camPos: [
          THREE.MathUtils.lerp(a.camPos[0], b.camPos[0], u),
          THREE.MathUtils.lerp(a.camPos[1], b.camPos[1], u),
          THREE.MathUtils.lerp(a.camPos[2], b.camPos[2], u),
        ],
        lookAt: [
          THREE.MathUtils.lerp(a.lookAt[0], b.lookAt[0], u),
          THREE.MathUtils.lerp(a.lookAt[1], b.lookAt[1], u),
          THREE.MathUtils.lerp(a.lookAt[2], b.lookAt[2], u),
        ],
        explode: THREE.MathUtils.lerp(a.explode, b.explode, u),
        keyIntensity: THREE.MathUtils.lerp(a.keyIntensity, b.keyIntensity, u),
        rimIntensity: THREE.MathUtils.lerp(a.rimIntensity, b.rimIntensity, u),
      };
    }
  }
  return STAGE_KEYFRAMES[STAGE_KEYFRAMES.length - 1];
}

export const ScrollProductStage: React.FC<ScrollProductStageProps> = ({ progressRef }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 520;
    let mobileScale = width < 480 ? 1.18 : 1;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30);
    camera.position.set(0.55 * mobileScale, 0.25, 3.65 * mobileScale);

    const envTex = applyStudioEnvironment(renderer, scene);

    const hemi = new THREE.HemisphereLight(0xdce6f2, 0x26211d, 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1e2, 2.2);
    key.position.set(4, 5, 4);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc2d5ec, 1.5);
    rim.position.set(-4, 2, -4);
    scene.add(rim);

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, 2.7),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.24 })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.25;
    scene.add(shadowPlane);

    const flagship = PRODUCTS[0];
    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const model = buildProceduralProduct(flagship.id, flagship.finishes[0], isSoftwareGl, maxAnisotropy);
    scene.add(model.group);

    let frameId = 0;
    let disposed = false;
    let smoothedProgress = progressRef.current;
    let lastDrawnProgress = -1;
    let lastTime = performance.now();
    const lookVec = new THREE.Vector3();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const target = progressRef.current;
      smoothedProgress = THREE.MathUtils.damp(smoothedProgress, target, 8.5, delta);

      const transitioning = model.stepTransition(delta);
      if (Math.abs(smoothedProgress - lastDrawnProgress) > 0.0005 || lastDrawnProgress < 0 || transitioning) {
        lastDrawnProgress = smoothedProgress;
        const kf = sampleKeyframes(smoothedProgress);

        model.group.rotation.x = kf.rotX;
        model.group.rotation.y = kf.rotY;
        model.setExplode(kf.explode);

        camera.position.set(kf.camPos[0] * mobileScale, kf.camPos[1], kf.camPos[2] * mobileScale);
        lookVec.set(kf.lookAt[0], kf.lookAt[1], kf.lookAt[2]);
        camera.lookAt(lookVec);

        key.intensity = kf.keyIntensity;
        rim.intensity = kf.rimIntensity;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (!nw || !nh) return;
      mobileScale = nw < 480 ? 1.18 : 1;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      lastDrawnProgress = -1;
    });
    resizeObserver.observe(container);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      disposeObject3D(scene);
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
    };
  }, [progressRef]);

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[380px]"
      aria-label="8-stage scroll-synchronized 3D hardware sequence"
    />
  );
};
