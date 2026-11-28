import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function applyStudioEnvironment(renderer: THREE.WebGLRenderer, scene: THREE.Scene): THREE.Texture {
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmremGenerator.dispose();
  return envTex;
}

/**
 * Enhances sapphire optical lenses with a subtle physical anti-reflective Fresnel sheen.
 */
export function applySapphireCoatingShader(material: THREE.MeshPhysicalMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 arViewDir = normalize(vViewPosition);
      float arFresnel = pow(1.0 - clamp(dot(normalize(normal), arViewDir), 0.0, 1.0), 3.2);
      vec3 arTint = mix(vec3(0.10, 0.22, 0.42), vec3(0.32, 0.18, 0.44), arFresnel);
      gl_FragColor.rgb += arTint * arFresnel * 0.22;
      #include <dithering_fragment>
      `
    );
  };
  material.customProgramCacheKey = () => 'kova-sapphire-ar-v1';
}

/**
 * Adds a restrained studio grazing-angle reflection contour on protective cover glass.
 */
export function applyGlassSweepShader(material: THREE.MeshPhysicalMaterial) {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      vec3 glassView = normalize(vViewPosition);
      float edgeFresnel = pow(1.0 - clamp(dot(normalize(normal), glassView), 0.0, 1.0), 4.0);
      gl_FragColor.rgb += vec3(0.85, 0.88, 0.94) * edgeFresnel * 0.14;
      #include <dithering_fragment>
      `
    );
  };
  material.customProgramCacheKey = () => 'kova-glass-edge-v1';
}

export function createPhoneScreenTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, '#0B0C10');
  grad.addColorStop(0.5, '#151820');
  grad.addColorStop(1, '#261A16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  const rad = ctx.createRadialGradient(256, 620, 18, 256, 620, 350);
  rad.addColorStop(0, 'rgba(212, 91, 53, 0.52)');
  rad.addColorStop(0.45, 'rgba(212, 91, 53, 0.14)');
  rad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 512, 1024);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(256, 620, 165, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(212, 91, 53, 0.25)';
  ctx.beginPath();
  ctx.arc(256, 620, 118, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#F4F4F2';
  ctx.font = '600 108px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('09:41', 256, 250);

  ctx.fillStyle = 'rgba(244, 244, 242, 0.65)';
  ctx.font = '500 22px "IBM Plex Mono", monospace';
  ctx.fillText('KOVA OS · 120 HZ', 256, 294);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.roundRect(186, 982, 140, 6, 3);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createMainboardTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#141A18';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle gold/copper micro-bus traces
  ctx.strokeStyle = 'rgba(202, 152, 92, 0.36)';
  ctx.lineWidth = 2;
  for (let i = 24; i < 488; i += 22) {
    ctx.beginPath();
    ctx.moveTo(28, i);
    ctx.lineTo(180, i);
    ctx.lineTo(220, i + 12);
    ctx.lineTo(480, i + 12);
    ctx.stroke();
  }

  // Shield cans and capacitors
  ctx.fillStyle = '#252930';
  ctx.fillRect(64, 64, 175, 165);
  ctx.fillRect(280, 74, 160, 120);
  ctx.fillRect(72, 275, 130, 165);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, 175, 165);
  ctx.strokeRect(280, 74, 160, 120);

  ctx.fillStyle = '#D4A36A';
  for (let i = 0; i < 18; i++) {
    ctx.fillRect(265 + (i % 6) * 26, 260 + Math.floor(i / 6) * 32, 14, 8);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSiliconDieTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#181B20';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(212, 91, 53, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 220, 220);

  ctx.fillStyle = '#262A32';
  ctx.fillRect(36, 36, 184, 184);

  ctx.fillStyle = '#E5E7EB';
  ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KOVA S1', 128, 122);

  ctx.fillStyle = '#D45B35';
  ctx.font = '500 14px "IBM Plex Mono", monospace';
  ctx.fillText('3NM NEURAL', 128, 152);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBatteryTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1D2026';
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 16, 480, 736);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.font = '600 34px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('5,100 mAh', 256, 330);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = '400 20px "IBM Plex Mono", monospace';
  ctx.fillText('SILICON-ANODE CELL', 256, 372);
  ctx.fillText('CONCEPTUAL LAYOUT', 256, 412);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createLaptopScreenTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 1024, 640);
  grad.addColorStop(0, '#0F1115');
  grad.addColorStop(0.55, '#191D24');
  grad.addColorStop(1, '#241814');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 640);

  ctx.strokeStyle = 'rgba(212, 91, 53, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(560, 360, 260 + i * 48, 120 + i * 24, -0.18, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(0, 0, 1024, 34);
  ctx.fillStyle = '#F4F4F2';
  ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('KOVA STUDIO OS', 28, 22);
  ctx.fillStyle = 'rgba(244, 244, 242, 0.65)';
  ctx.font = '400 13px "IBM Plex Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('D65 · DCI-P3 · 120Hz', 996, 22);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createWatchDialTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#090A0C';
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;

  for (let i = 0; i < 60; i++) {
    const angle = (i / 60) * Math.PI * 2;
    const isHour = i % 5 === 0;
    const rOuter = 232;
    const rInner = isHour ? 204 : 218;
    ctx.strokeStyle = isHour ? '#F4F4F2' : 'rgba(244, 244, 242, 0.35)';
    ctx.lineWidth = isHour ? 4 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * rInner, cy + Math.sin(angle) * rInner);
    ctx.lineTo(cx + Math.cos(angle) * rOuter, cy + Math.sin(angle) * rOuter);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(212, 91, 53, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 78, 54, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#F4F4F2';
  ctx.font = '600 44px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('72 HR', cx, cy - 42);

  ctx.fillStyle = '#D45B35';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  ctx.fillText('CHRONO · 64 BPM', cx, cy + 84);

  ctx.strokeStyle = '#F4F4F2';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx - 88, cy - 52);
  ctx.stroke();

  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + 115, cy - 95);
  ctx.stroke();

  ctx.strokeStyle = '#D45B35';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 30);
  ctx.lineTo(cx, cy - 165);
  ctx.stroke();

  ctx.fillStyle = '#D45B35';
  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPerforatedGrilleTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2A2D32';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#111214';
  const step = 16;
  for (let y = 16; y < 512; y += step) {
    for (let x = 16; x < 512; x += step) {
      const dx = x - 256;
      const dy = y - 256;
      if (dx * dx + dy * dy < 220 * 220) {
        ctx.beginPath();
        ctx.arc(x + ((y / step) % 2 ? 4 : -4), y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createPlanarDiaphragmTexture(maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#241812';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#D45B35';
  ctx.lineWidth = 4;
  for (let x = 64; x <= 448; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 452);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function disposeObject3D(root: THREE.Object3D) {
  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m) continue;
        for (const val of Object.values(m)) {
          if (val && typeof val === 'object' && 'isTexture' in val && typeof (val as THREE.Texture).dispose === 'function') {
            (val as THREE.Texture).dispose();
          }
        }
        m.dispose();
      }
    }
  });
}
