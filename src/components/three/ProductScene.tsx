import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Layers,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { gsap, prefersReducedMotion } from '../../animations/gsap';
import { Product, ProductFinish, ProductHotspot } from '../../types/product';
import {
  buildProceduralProduct,
  ExplodedComponentMeta,
  ProceduralProductModel,
} from './modelsBuilder';
import {
  applyStudioEnvironment,
  createContactShadowTexture,
  detectSoftwareGl,
  disposeObject3D,
} from './sceneUtils';

type CameraPreset = 'angle' | 'front' | 'side' | 'rear' | 'detail';

interface ProductSceneProps {
  product: Product;
  selectedFinish: ProductFinish;
  onSelectFinish?: (finish: ProductFinish) => void;
  onClose3D?: () => void;
  showHotspots?: boolean;
  compact?: boolean;
  className?: string;
}

const PRESET_VECTORS: Record<CameraPreset, [number, number, number]> = {
  angle: [2.1, 0.92, 2.78],
  front: [0.0, 0.14, 3.25],
  side: [3.18, 0.24, 0.35],
  rear: [0.35, 0.24, -3.22],
  detail: [-1.45, -0.32, 2.25],
};

const _projVec = new THREE.Vector3();

export const ProductScene: React.FC<ProductSceneProps> = ({
  product,
  selectedFinish,
  onSelectFinish,
  onClose3D,
  showHotspots = true,
  compact = false,
  className = '',
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const hotspotRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const [preset, setPreset] = useState<CameraPreset>('angle');
  const [explode, setExplode] = useState(0);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [activeHotspot, setActiveHotspot] = useState<ProductHotspot | null>(null);
  const [componentsMeta, setComponentsMeta] = useState<ExplodedComponentMeta[]>([]);
  const [selectedComponent, setSelectedComponent] = useState<ExplodedComponentMeta | null>(null);
  const [layersOpen, setLayersOpen] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const explodeTargetRef = useRef(0);
  const explodeTweenRef = useRef<gsap.core.Tween | null>(null);
  const presetCamRef = useRef<THREE.Vector3 | null>(new THREE.Vector3(...PRESET_VECTORS.angle));
  const presetLookRef = useRef<THREE.Vector3 | null>(new THREE.Vector3(0, 0, 0));
  const zoomDeltaRef = useRef(0);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const modelRef = useRef<ProceduralProductModel | null>(null);
  const hotspotsRef = useRef<ProductHotspot[]>(product.hotspots);
  const componentsRef = useRef<ExplodedComponentMeta[]>([]);
  const selectedCompIdRef = useRef<string | null>(null);
  const viewportScaleRef = useRef(1);

  useEffect(() => {
    hotspotsRef.current = product.hotspots;
  }, [product.hotspots]);

  useEffect(() => {
    explodeTargetRef.current = explode;
    requestRenderRef.current?.();
  }, [explode]);

  useEffect(() => {
    if (modelRef.current) {
      modelRef.current.applyFinish(selectedFinish);
      requestRenderRef.current?.();
    }
  }, [selectedFinish]);

  const animateExplodeTo = useCallback((targetValue: number) => {
    const clamped = THREE.MathUtils.clamp(targetValue, 0, 1);
    if (explodeTweenRef.current) {
      explodeTweenRef.current.kill();
    }
    if (prefersReducedMotion()) {
      explodeTargetRef.current = clamped;
      setExplode(clamped);
      requestRenderRef.current?.();
      return;
    }
    const proxy = { value: explodeTargetRef.current };
    explodeTweenRef.current = gsap.to(proxy, {
      value: clamped,
      duration: 0.78,
      ease: 'power3.out',
      onUpdate: () => {
        explodeTargetRef.current = proxy.value;
        setExplode(Number(proxy.value.toFixed(3)));
        requestRenderRef.current?.();
      },
    });
  }, []);

  const focusComponent = useCallback(
    (comp: ExplodedComponentMeta | null) => {
      selectedCompIdRef.current = comp?.id ?? null;
      setSelectedComponent(comp);
      modelRef.current?.setHighlightedComponent(comp?.id ?? null);

      if (!comp) {
        presetLookRef.current = new THREE.Vector3(0, 0, 0);
        requestRenderRef.current?.();
        return;
      }

      setActiveHotspot(null);
      if (explodeTargetRef.current < 0.85) {
        animateExplodeTo(1);
      }

      const scale = viewportScaleRef.current;
      presetLookRef.current = new THREE.Vector3(...comp.focusPoint);
      presetCamRef.current = new THREE.Vector3(
        comp.cameraOffset[0] * scale,
        comp.cameraOffset[1] * scale,
        comp.cameraOffset[2] * scale
      );
      requestRenderRef.current?.();
    },
    [animateExplodeTo]
  );

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    setSelectedComponent(null);
    selectedCompIdRef.current = null;
    setActiveHotspot(null);
    setExplode(0);
    explodeTargetRef.current = 0;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;
    const mobileScale = width < 520 ? 1.24 : width < 768 ? 1.1 : 1;
    viewportScaleRef.current = mobileScale;

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf3f1ec);
    scene.fog = new THREE.FogExp2(0xf3f1ec, 0.032);

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 45);
    camera.position.set(
      PRESET_VECTORS.angle[0] * mobileScale,
      PRESET_VECTORS.angle[1] * mobileScale,
      PRESET_VECTORS.angle[2] * mobileScale
    );
    presetCamRef.current = camera.position.clone();
    presetLookRef.current = new THREE.Vector3(0, 0, 0);

    const envTex = applyStudioEnvironment(renderer, scene);

    const hemi = new THREE.HemisphereLight(0xdce6f2, 0x26211d, 0.68);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e8, 2.15);
    keyLight.position.set(3.8, 5.2, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xcbd9eb, 1.4);
    rimLight.position.set(-4.2, 2.4, -3.5);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.4, 3.2, 1.8);
      softbox.position.set(-2.5, 2.2, 3.5);
      softbox.lookAt(0, 0, 0);
      scene.add(softbox);
    }

    const shadowTex = createContactShadowTexture();
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(3.3, 3.3),
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.24,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.32;
    scene.add(shadowPlane);

    const maxAnisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const model = buildProceduralProduct(product.id, selectedFinish, isSoftwareGl, maxAnisotropy);
    modelRef.current = model;
    componentsRef.current = model.components;
    setComponentsMeta(model.components);
    setLayersOpen(false);
    scene.add(model.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.minDistance = 1.65;
    controls.maxDistance = 6.2;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI - 0.22;

    const handleControlStart = () => {
      presetCamRef.current = null;
      presetLookRef.current = null;
    };
    controls.addEventListener('start', handleControlStart);

    // Pointer click raycasting for 10-part exploded inspection
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      if (componentsRef.current.length === 0) return;
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 5) return; // Ignore orbit drags

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const hits = raycaster.intersectObjects(model.group.children, true);
      if (hits.length === 0) return;

      for (const hit of hits) {
        let cursor: THREE.Object3D | null = hit.object;
        while (cursor && cursor !== model.group) {
          const matched = componentsRef.current.find((c) => c.object === cursor);
          if (matched) {
            const isSame = selectedCompIdRef.current === matched.id;
            focusComponent(isSame ? null : matched);
            return;
          }
          cursor = cursor.parent;
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let currentExplode = 0;
    let lastTime = performance.now();
    let disposed = false;

    const projectHotspots = () => {
      const cw = container.clientWidth || width;
      const ch = container.clientHeight || height;
      const hideForInspect = Boolean(selectedCompIdRef.current) || currentExplode > 0.35;
      for (const spot of hotspotsRef.current) {
        const el = hotspotRefs.current[spot.id];
        if (!el) continue;
        if (hideForInspect) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }
        _projVec.set(spot.position[0], spot.position[1], spot.position[2]);
        _projVec.z += currentExplode * 0.22;
        _projVec.project(camera);
        const visible = _projVec.z < 1 && _projVec.z > -1;
        const x = (_projVec.x * 0.5 + 0.5) * cw;
        const y = (-_projVec.y * 0.5 + 0.5) * ch;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = visible ? '1' : '0';
        el.style.pointerEvents = visible ? 'auto' : 'none';
      }
    };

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

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        let needsMore = false;

        if (model.stepTransition(delta)) {
          needsMore = true;
        }

        if (Math.abs(currentExplode - explodeTargetRef.current) > 0.002) {
          currentExplode = THREE.MathUtils.damp(currentExplode, explodeTargetRef.current, 9, delta);
          model.setExplode(currentExplode);
          needsMore = true;
        } else if (currentExplode !== explodeTargetRef.current) {
          currentExplode = explodeTargetRef.current;
          model.setExplode(currentExplode);
        }

        if (presetCamRef.current) {
          const target = presetCamRef.current;
          if (camera.position.distanceTo(target) > 0.015) {
            camera.position.x = THREE.MathUtils.damp(camera.position.x, target.x, 7.5, delta);
            camera.position.y = THREE.MathUtils.damp(camera.position.y, target.y, 7.5, delta);
            camera.position.z = THREE.MathUtils.damp(camera.position.z, target.z, 7.5, delta);
            needsMore = true;
          } else {
            camera.position.copy(target);
            presetCamRef.current = null;
          }
        }

        if (presetLookRef.current) {
          const look = presetLookRef.current;
          if (controls.target.distanceTo(look) > 0.01) {
            controls.target.x = THREE.MathUtils.damp(controls.target.x, look.x, 7.5, delta);
            controls.target.y = THREE.MathUtils.damp(controls.target.y, look.y, 7.5, delta);
            controls.target.z = THREE.MathUtils.damp(controls.target.z, look.z, 7.5, delta);
            needsMore = true;
          } else {
            controls.target.copy(look);
            presetLookRef.current = null;
          }
        }

        if (Math.abs(zoomDeltaRef.current) > 0.001) {
          const offset = camera.position.clone().sub(controls.target);
          const nextLen = THREE.MathUtils.clamp(
            offset.length() + zoomDeltaRef.current,
            controls.minDistance,
            controls.maxDistance
          );
          offset.setLength(nextLen);
          camera.position.copy(controls.target).add(offset);
          zoomDeltaRef.current = 0;
        }

        controls.update();
        renderer.render(scene, camera);
        projectHotspots();

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMore) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const resizeObserver = new ResizeObserver(() => {
      if (!container || disposed) return;
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw === 0 || nh === 0) return;
      viewportScaleRef.current = nw < 520 ? 1.24 : nw < 768 ? 1.1 : 1;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      if (explodeTweenRef.current) explodeTweenRef.current.kill();
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', requestRender);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      disposeObject3D(scene);
      envTex.dispose();
      shadowTex.dispose();
      renderer.dispose();
      modelRef.current = null;
      componentsRef.current = [];
      requestRenderRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const applyCameraPreset = (next: CameraPreset) => {
    setPreset(next);
    const vec = PRESET_VECTORS[next];
    const scale = viewportScaleRef.current;
    presetLookRef.current = new THREE.Vector3(0, 0, 0);
    presetCamRef.current = new THREE.Vector3(vec[0] * scale, vec[1] * scale, vec[2] * scale);
    requestRenderRef.current?.();
  };

  const handleZoom = (delta: number) => {
    presetCamRef.current = null;
    zoomDeltaRef.current += delta;
    requestRenderRef.current?.();
  };

  const handleReset = () => {
    animateExplodeTo(0);
    focusComponent(null);
    setActiveHotspot(null);
    setLayersOpen(false);
    applyCameraPreset('angle');
  };

  const handleToggleExplode = () => {
    if (explode > 0.4) {
      animateExplodeTo(0);
      focusComponent(null);
      applyCameraPreset('angle');
    } else {
      animateExplodeTo(1);
      applyCameraPreset('angle');
    }
  };

  const stepComponent = (dir: -1 | 1) => {
    if (componentsMeta.length === 0) return;
    if (!selectedComponent) {
      focusComponent(dir === 1 ? componentsMeta[0] : componentsMeta[componentsMeta.length - 1]);
      return;
    }
    const currentIdx = componentsMeta.findIndex((c) => c.id === selectedComponent.id);
    const nextIdx = (currentIdx + dir + componentsMeta.length) % componentsMeta.length;
    focusComponent(componentsMeta[nextIdx]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
    if (e.key === 'r' || e.key === 'R') {
      e.preventDefault();
      handleReset();
    } else if (e.key === 'e' || e.key === 'E') {
      e.preventDefault();
      handleToggleExplode();
    } else if (e.key === 'Escape') {
      focusComponent(null);
      setActiveHotspot(null);
      setLayersOpen(false);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      if (componentsMeta.length > 0 && (selectedComponent || explode > 0.35)) {
        stepComponent(1);
      } else {
        const order: CameraPreset[] = ['angle', 'front', 'side', 'rear'];
        const next = order[(order.indexOf(preset) + 1) % order.length];
        applyCameraPreset(next);
      }
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      if (componentsMeta.length > 0 && (selectedComponent || explode > 0.35)) {
        stepComponent(-1);
      } else {
        const order: CameraPreset[] = ['angle', 'front', 'side', 'rear'];
        const next = order[(order.indexOf(preset) - 1 + order.length) % order.length];
        applyCameraPreset(next);
      }
    }
  };

  const hasExplodableComponents = componentsMeta.length > 0;

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`${product.name} interactive 3D viewport. Drag to orbit, press E to toggle exploded view, R to reset.`}
      className={`relative overflow-hidden rounded-xl border border-black/10 bg-[#F3F1EC] text-[#111214] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D45B35] ${
        compact ? 'h-[430px] sm:h-[500px]' : 'h-[520px] sm:h-[600px] lg:h-[660px]'
      } ${className}`}
    >
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
      />

      {/* Top-Left Minimal Instrument Label */}
      <div className="pointer-events-none absolute top-4 left-4 z-10 flex items-center gap-3">
        <span className="text-xs font-mono-tech tracking-wider text-[#5A5E66]">
          {product.name} · {selectedFinish.name}
        </span>
      </div>

      {/* Top-Right Controls: Exploded Layers Drawer Toggle + Zoom + Reset */}
      <div className="absolute top-4 right-4 z-20 flex items-center gap-1.5">
        {hasExplodableComponents && (
          <button
            type="button"
            onClick={() => setLayersOpen((v) => !v)}
            aria-expanded={layersOpen}
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer shadow-xs ${
              layersOpen || selectedComponent
                ? 'bg-[#D45B35] border-[#D45B35] text-white'
                : 'bg-white/95 border-black/12 text-[#111214] hover:border-black/30'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Layers ({componentsMeta.length})</span>
            <span className="sm:hidden">{componentsMeta.length}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => handleZoom(-0.45)}
          aria-label="Zoom in 3D view"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-[#111214] hover:text-[#D45B35] border border-black/12 shadow-xs transition-colors cursor-pointer"
        >
          <ZoomIn className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(0.45)}
          aria-label="Zoom out 3D view"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-[#111214] hover:text-[#D45B35] border border-black/12 shadow-xs transition-colors cursor-pointer"
        >
          <ZoomOut className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={handleReset}
          aria-label="Reset 3D camera and layers"
          title="Reset view (R)"
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-[#111214] hover:text-[#D45B35] border border-black/12 shadow-xs transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
        </button>
        {onClose3D && (
          <button
            type="button"
            onClick={onClose3D}
            aria-label="Exit 3D view"
            title="Exit 3D view"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/95 text-[#111214] hover:text-[#D45B35] border border-black/12 shadow-xs transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Interactive Surface Hotspots (Hidden while inspecting exploded layers) */}
      {showHotspots && !webglError && (
        <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
          {product.hotspots.map((spot, idx) => {
            const isSelected = activeHotspot?.id === spot.id;
            return (
              <button
                key={spot.id}
                ref={(el) => {
                  hotspotRefs.current[spot.id] = el;
                }}
                type="button"
                aria-label={`Inspect ${spot.title}`}
                onClick={() => {
                  focusComponent(null);
                  setActiveHotspot(isSelected ? null : spot);
                  applyCameraPreset(spot.cameraPreset);
                }}
                className={`absolute top-0 left-0 flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-mono-tech transition-colors cursor-pointer shadow-sm ${
                  isSelected
                    ? 'bg-[#D45B35] border-white text-white'
                    : 'bg-white/95 border-black/25 text-[#111214] hover:border-[#D45B35]'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      )}

      {/* Selected Hotspot Info Card (Top-Left, non-blocking) */}
      {activeHotspot && !selectedComponent && (
        <div className="absolute top-14 left-4 z-20 w-[min(300px,calc(100%-2rem))] rounded-lg bg-white/96 p-4 border border-black/12 shadow-xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-mono-tech text-[#D45B35]">{activeHotspot.subtitle}</p>
              <h4 className="mt-0.5 text-sm font-semibold text-[#111214]">{activeHotspot.title}</h4>
            </div>
            <button
              type="button"
              onClick={() => setActiveHotspot(null)}
              aria-label="Close component note"
              className="text-xs text-[#5A5E66] hover:text-[#111214] p-1 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#5A5E66]">{activeHotspot.description}</p>
          <p className="mt-2.5 pt-2 border-t border-black/10 text-xs font-mono-tech text-[#111214]">
            {activeHotspot.metric}
          </p>
        </div>
      )}

      {/* Selected Exploded Component Engineering Inspector Card (Top-Left) */}
      {selectedComponent && (
        <div className="absolute top-14 left-4 z-20 w-[min(320px,calc(100%-2rem))] rounded-xl bg-white/96 p-4 border border-black/12 shadow-xl">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono-tech text-[#D45B35]">
                Layer {String(selectedComponent.order).padStart(2, '0')} / {componentsMeta.length} ·{' '}
                {selectedComponent.role}
              </span>
              <h4 className="mt-0.5 text-sm font-semibold text-[#111214]">
                {selectedComponent.name}
              </h4>
            </div>
            <button
              type="button"
              onClick={() => focusComponent(null)}
              aria-label="Close layer inspection"
              className="rounded p-1 text-[#5A5E66] hover:text-[#111214] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-[#5A5E66]">
            {selectedComponent.summary}
          </p>

          <div className="mt-2.5 flex items-center justify-between border-t border-black/10 pt-2.5">
            <span className="font-mono-tech text-[11px] text-[#111214]">
              {selectedComponent.spec}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepComponent(-1)}
                aria-label="Previous internal layer"
                className="flex h-6 w-6 items-center justify-center rounded border border-black/15 text-[#111214] hover:border-[#D45B35] cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => stepComponent(1)}
                aria-label="Next internal layer"
                className="flex h-6 w-6 items-center justify-center rounded border border-black/15 text-[#111214] hover:border-[#D45B35] cursor-pointer"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {selectedComponent.isConceptual && (
            <p className="mt-2 text-[10px] font-mono-tech text-[#5A5E66]">
              Conceptual internal architecture representation
            </p>
          )}
        </div>
      )}

      {/* 10-Part Exploded Component Selector Drawer (Right Edge, Never Blocks Center) */}
      {layersOpen && hasExplodableComponents && (
        <div
          className="absolute top-16 right-4 z-20 w-[min(256px,calc(100%-2rem))] max-h-[calc(100%-9.5rem)] overflow-y-auto rounded-xl bg-white/96 border border-black/12 p-2 shadow-xl"
          role="region"
          aria-label="10-part internal architecture layers"
        >
          <div className="flex items-center justify-between px-2 py-1.5 border-b border-black/10">
            <span className="text-[11px] font-mono-tech text-[#5A5E66]">Internal Assembly (10)</span>
            <button
              type="button"
              onClick={() => setLayersOpen(false)}
              aria-label="Close assembly list"
              className="text-[#5A5E66] hover:text-[#111214] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="mt-1.5 space-y-1">
            {componentsMeta.map((comp) => {
              const isSelected = selectedComponent?.id === comp.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  onClick={() => focusComponent(isSelected ? null : comp)}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#D45B35] text-white'
                      : 'text-[#111214] hover:bg-black/5'
                  }`}
                >
                  <span
                    className={`font-mono-tech text-[10px] ${
                      isSelected ? 'text-white' : 'text-[#D45B35]'
                    }`}
                  >
                    {String(comp.order).padStart(2, '0')}
                  </span>
                  <span className="truncate font-medium">{comp.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Graceful WebGL Fallback */}
      {webglError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#F3F1EC] p-8 text-center">
          <p className="text-sm font-semibold text-[#111214]">Interactive 3D Viewport Unavailable</p>
          <p className="mt-2 max-w-sm text-xs text-[#5A5E66]">
            Your browser graphics context is currently restricted. Full hardware specifications and studio galleries remain accessible below.
          </p>
        </div>
      )}

      {/* Collapsible Bottom Control Dock (No backdrop-filter over WebGL) */}
      <div className="absolute bottom-3 left-1/2 z-20 w-[min(820px,calc(100%-1.5rem))] -translate-x-1/2 flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockExpanded((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-md bg-white/95 px-3 py-1 text-[11px] font-medium text-[#5A5E66] hover:text-[#111214] border border-black/12 shadow-xs cursor-pointer"
        >
          {dockExpanded ? (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls</span>
            </>
          ) : (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show 3D Controls</span>
            </>
          )}
        </button>

        {dockExpanded && (
          <div className="w-full rounded-xl bg-white/96 border border-black/12 px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-wrap items-center justify-between gap-2.5 shadow-lg">
            {/* Camera View Presets */}
            <div className="flex items-center gap-1" role="group" aria-label="Camera angle presets">
              {(['angle', 'front', 'side', 'rear'] as CameraPreset[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => applyCameraPreset(p)}
                  className={`px-2.5 py-1.5 rounded-md text-xs font-medium capitalize whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    preset === p && !selectedComponent
                      ? 'bg-[#111214] text-white'
                      : 'text-[#5A5E66] hover:text-[#111214] hover:bg-black/5'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Finish Swatches */}
            {onSelectFinish && (
              <div className="flex items-center gap-2" role="group" aria-label="Finish swatches">
                {product.finishes.map((f) => {
                  const active = f.id === selectedFinish.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => onSelectFinish(f)}
                      title={f.name}
                      aria-label={`Select ${f.name} finish`}
                      className={`h-6 w-6 rounded-full border-2 transition-transform cursor-pointer ${
                        active ? 'border-[#D45B35] scale-110' : 'border-black/20 hover:border-black/50'
                      }`}
                      style={{ backgroundColor: f.hex }}
                    />
                  );
                })}
              </div>
            )}

            {/* Exploded Architecture Controls */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleToggleExplode}
                className={`rounded-md px-2.5 py-1.5 text-[11px] font-mono-tech transition-colors whitespace-nowrap cursor-pointer ${
                  explode > 0.4
                    ? 'bg-[#D45B35] text-white'
                    : 'bg-[#F3F1EC] text-[#111214] hover:bg-[#E7E4DC]'
                }`}
              >
                {explode > 0.4 ? 'Assemble' : 'Explode'}
              </button>

              <label className="flex items-center gap-2 text-xs text-[#5A5E66] whitespace-nowrap">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explode}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    setExplode(v);
                    if (v < 0.2 && selectedComponent) focusComponent(null);
                  }}
                  className="w-20 sm:w-24 accent-[#D45B35] cursor-pointer"
                  aria-label="Exploded internal layers"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
