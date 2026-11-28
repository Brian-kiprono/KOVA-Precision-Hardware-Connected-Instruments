import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ProductFinish, ProductId } from '../../types/product';
import {
  applyGlassSweepShader,
  applySapphireCoatingShader,
  createBatteryTexture,
  createLaptopScreenTexture,
  createMainboardTexture,
  createPerforatedGrilleTexture,
  createPhoneScreenTexture,
  createPlanarDiaphragmTexture,
  createSiliconDieTexture,
  createWatchDialTexture,
} from './sceneUtils';

export interface ExplodedComponentMeta {
  id: string;
  order: number;
  name: string;
  role: string;
  summary: string;
  spec: string;
  isConceptual?: boolean;
  focusPoint: [number, number, number];
  cameraOffset: [number, number, number];
  object: THREE.Object3D;
}

export interface ProceduralProductModel {
  group: THREE.Group;
  components: ExplodedComponentMeta[];
  applyFinish: (finish: ProductFinish, immediate?: boolean) => void;
  stepTransition: (delta: number) => boolean;
  setExplode: (amount: number) => void;
  setHighlightedComponent: (componentId: string | null) => void;
}

function colorDistSq(a: THREE.Color, b: THREE.Color): number {
  const dr = a.r - b.r;
  const dg = a.g - b.g;
  const db = a.b - b.b;
  return dr * dr + dg * dg + db * db;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

function createHollowFrameGeometry(
  outerW: number,
  outerH: number,
  outerR: number,
  wall: number,
  depth: number
): THREE.ExtrudeGeometry {
  const outer = createRoundedRectShape(outerW, outerH, outerR);
  const inner = createRoundedRectShape(outerW - wall * 2, outerH - wall * 2, Math.max(0.02, outerR - wall));
  outer.holes.push(inner);

  const geo = new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.center();
  return geo;
}

export function buildProceduralProduct(
  productId: ProductId,
  initialFinish: ProductFinish,
  isSoftwareGl: boolean,
  maxAnisotropy: number
): ProceduralProductModel {
  switch (productId) {
    case 'kova-one':
      return buildSmartphone(initialFinish, isSoftwareGl, maxAnisotropy);
    case 'kova-studio-15':
      return buildLaptop(initialFinish, maxAnisotropy);
    case 'kova-chrono':
      return buildSmartwatch(initialFinish, isSoftwareGl, maxAnisotropy);
    case 'kova-acoustic-h1':
      return buildHeadphones(initialFinish, maxAnisotropy);
  }
}

function buildSmartphone(
  finish: ProductFinish,
  isSoftwareGl: boolean,
  maxAnisotropy: number
): ProceduralProductModel {
  const group = new THREE.Group();

  const frameMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.hex),
    metalness: finish.metalness,
    roughness: finish.roughness,
    clearcoat: finish.clearcoat,
    anisotropy: 0.78,
  });

  const backMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.secondaryHex),
    metalness: 0.14,
    roughness: 0.62,
    clearcoat: 0.2,
    clearcoatRoughness: 0.42,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x14161a,
    metalness: 0.45,
    roughness: 0.36,
  });

  const targetPrimary = new THREE.Color(finish.hex);
  const targetSecondary = new THREE.Color(finish.secondaryHex);
  let targetMetalness = finish.metalness;
  let targetRoughness = finish.roughness;
  let targetClearcoat = finish.clearcoat;

  // 1. Protective Sapphire / Ceramic Front Glass
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f7fb,
    metalness: 0.0,
    roughness: 0.04,
    ior: 1.54,
    clearcoat: 1.0,
    transmission: isSoftwareGl ? 0 : 0.88,
    transparent: true,
    opacity: isSoftwareGl ? 0.18 : 1.0,
    depthWrite: false,
  });
  applyGlassSweepShader(glassMat);

  const protectiveGlass = new THREE.Group();
  const glassMesh = new THREE.Mesh(new RoundedBoxGeometry(0.955, 2.045, 0.01, 4, 0.095), glassMat);
  glassMesh.renderOrder = 4;
  protectiveGlass.add(glassMesh);
  protectiveGlass.position.z = 0.066;
  group.add(protectiveGlass);

  // 2. Front LTPO Micro-OLED Display Assembly
  const displayAssembly = new THREE.Group();
  const bezelMesh = new THREE.Mesh(new RoundedBoxGeometry(0.94, 2.02, 0.018, 4, 0.088), darkTrimMat);
  displayAssembly.add(bezelMesh);

  const screenTex = createPhoneScreenTexture(maxAnisotropy);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: screenTex,
    emissiveIntensity: 0.46,
    roughness: 0.12,
    metalness: 0.08,
  });
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.94), screenMat);
  screenMesh.position.z = 0.011;
  displayAssembly.add(screenMesh);

  // Front selfie pinhole optic
  const frontCam = new THREE.Mesh(
    new THREE.CircleGeometry(0.018, 20),
    new THREE.MeshStandardMaterial({ color: 0x05070b, roughness: 0.05, metalness: 0.3 })
  );
  frontCam.position.set(0, 0.9, 0.012);
  displayAssembly.add(frontCam);
  displayAssembly.position.z = 0.046;
  group.add(displayAssembly);

  // 3. Internal Structural Frame (Hollowed Titanium Chassis + Buttons + Ports + Speaker Perforations)
  const internalFrame = new THREE.Group();
  const chassisWallGeo = createHollowFrameGeometry(1.02, 2.12, 0.115, 0.058, 0.088);
  const chassisWall = new THREE.Mesh(chassisWallGeo, frameMat);
  chassisWall.castShadow = true;
  chassisWall.receiveShadow = true;
  internalFrame.add(chassisWall);

  // Mid-plate structural spine inside the hollow chassis
  const midSpine = new THREE.Mesh(
    new RoundedBoxGeometry(0.9, 1.98, 0.012, 2, 0.04),
    new THREE.MeshStandardMaterial({ color: 0x3b3f47, metalness: 0.85, roughness: 0.32 })
  );
  internalFrame.add(midSpine);

  // Antenna inlay bands (4 discrete polymer breaks)
  const bandMat = new THREE.MeshStandardMaterial({ color: 0x202329, roughness: 0.6, metalness: 0.1 });
  for (const yPos of [0.84, -0.84]) {
    for (const xSide of [-0.502, 0.502]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.016, 0.085), bandMat);
      band.position.set(xSide, yPos, 0);
      internalFrame.add(band);
    }
  }

  // Side Tactile Buttons
  const btnPower = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.18, 0.032, 2, 0.006), frameMat);
  btnPower.position.set(0.522, 0.18, 0);
  internalFrame.add(btnPower);

  const btnVolUp = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.13, 0.03, 2, 0.006), frameMat);
  btnVolUp.position.set(-0.522, 0.34, 0);
  internalFrame.add(btnVolUp);

  const btnVolDown = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.13, 0.03, 2, 0.006), frameMat);
  btnVolDown.position.set(-0.522, 0.16, 0);
  internalFrame.add(btnVolDown);

  // Precision USB-C port recess + bottom speaker perforations (InstancedMesh)
  const usbcPort = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.022, 0.045, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: 0.4, metalness: 0.7 })
  );
  usbcPort.position.set(0, -1.055, 0);
  internalFrame.add(usbcPort);

  const speakerHoleGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.025, 10);
  const speakerHoleMat = new THREE.MeshStandardMaterial({ color: 0x090a0c, roughness: 0.5 });
  const speakerHoles = new THREE.InstancedMesh(speakerHoleGeo, speakerHoleMat, 8);
  const holeDummy = new THREE.Object3D();
  for (let i = 0; i < 4; i++) {
    holeDummy.position.set(-0.28 + i * 0.036, -1.055, 0);
    holeDummy.updateMatrix();
    speakerHoles.setMatrixAt(i, holeDummy.matrix);

    holeDummy.position.set(0.16 + i * 0.036, -1.055, 0);
    holeDummy.updateMatrix();
    speakerHoles.setMatrixAt(4 + i, holeDummy.matrix);
  }
  speakerHoles.computeBoundingSphere();
  internalFrame.add(speakerHoles);
  group.add(internalFrame);

  // 4. Lower Acoustic Speaker & Haptic Assembly
  const speakerAssembly = new THREE.Group();
  const speakerBox = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.24, 0.036, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: 0x1b1e24, metalness: 0.35, roughness: 0.48 })
  );
  speakerAssembly.add(speakerBox);
  const hapticCoil = new THREE.Mesh(
    new RoundedBoxGeometry(0.22, 0.12, 0.04, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: 0xc2714f, metalness: 0.75, roughness: 0.3 })
  );
  hapticCoil.position.set(-0.14, 0, 0);
  speakerAssembly.add(hapticCoil);
  speakerAssembly.position.set(0, -0.78, 0.016);
  group.add(speakerAssembly);

  // 5. 5,100 mAh Silicon-Anode Battery Pack
  const batteryGroup = new THREE.Group();
  const batteryTex = createBatteryTexture(maxAnisotropy);
  const batteryMesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.64, 0.96, 0.036, 3, 0.025),
    new THREE.MeshStandardMaterial({
      map: batteryTex,
      roughness: 0.42,
      metalness: 0.22,
    })
  );
  batteryGroup.add(batteryMesh);
  batteryGroup.position.set(-0.08, -0.18, 0.014);
  group.add(batteryGroup);

  // 6. Dual-Layer Mainboard PCB + Copper Vapor Spreader
  const mainboardGroup = new THREE.Group();
  const pcbTex = createMainboardTexture(maxAnisotropy);
  const pcbMesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.72, 0.026, 2, 0.02),
    new THREE.MeshStandardMaterial({
      map: pcbTex,
      roughness: 0.38,
      metalness: 0.45,
    })
  );
  mainboardGroup.add(pcbMesh);
  const vaporPlate = new THREE.Mesh(
    new RoundedBoxGeometry(0.54, 1.05, 0.008, 2, 0.015),
    new THREE.MeshStandardMaterial({ color: 0xb86b49, metalness: 0.88, roughness: 0.26 })
  );
  vaporPlate.position.set(-0.06, -0.25, -0.014);
  mainboardGroup.add(vaporPlate);
  mainboardGroup.position.set(0.2, 0.36, -0.018);
  group.add(mainboardGroup);

  // 7. Kova S1 3nm Neural Silicon Die
  const processorGroup = new THREE.Group();
  const dieTex = createSiliconDieTexture(maxAnisotropy);
  const dieMesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.19, 0.19, 0.018, 2, 0.008),
    new THREE.MeshPhysicalMaterial({
      map: dieTex,
      metalness: 0.65,
      roughness: 0.18,
      clearcoat: 0.8,
    })
  );
  processorGroup.add(dieMesh);
  processorGroup.position.set(0.2, 0.28, -0.036);
  group.add(processorGroup);

  // 8. Camera Assembly Housing & Periscope Prism Carrier
  const cameraAssembly = new THREE.Group();
  const housingRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.285, 0.3, 0.036, 56).rotateX(Math.PI / 2),
    frameMat
  );
  cameraAssembly.add(housingRing);
  const plateDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.258, 0.258, 0.038, 56).rotateX(Math.PI / 2),
    darkTrimMat
  );
  cameraAssembly.add(plateDisc);
  cameraAssembly.position.set(0, 0.56, -0.072);
  group.add(cameraAssembly);

  // 9. Triple Optical Sensors & Sapphire Lens Rings
  const cameraLenses = new THREE.Group();
  const lensGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a101b,
    metalness: 0.08,
    roughness: 0.03,
    ior: 1.76,
    clearcoat: 1.0,
    transmission: isSoftwareGl ? 0 : 0.5,
    transparent: true,
    opacity: isSoftwareGl ? 0.78 : 1.0,
  });
  applySapphireCoatingShader(lensGlassMat);

  const lensOffsets: [number, number][] = [
    [-0.098, 0.088],
    [0.098, 0.088],
    [0.0, -0.105],
  ];
  for (const [lx, ly] of lensOffsets) {
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.07, 0.074, 0.044, 36).rotateX(Math.PI / 2),
      frameMat
    );
    barrel.position.set(lx, ly, 0);
    cameraLenses.add(barrel);

    const innerRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.056, 0.006, 12, 32),
      new THREE.MeshStandardMaterial({ color: 0x2f343d, metalness: 0.85, roughness: 0.25 })
    );
    innerRim.position.set(lx, ly, -0.022);
    cameraLenses.add(innerRim);

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.053, 0.053, 0.046, 36).rotateX(Math.PI / 2),
      lensGlassMat
    );
    glass.position.set(lx, ly, -0.002);
    cameraLenses.add(glass);
  }

  const flashMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.042, 20).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0xe7decb, roughness: 0.22, metalness: 0.1 })
  );
  flashMesh.position.set(-0.148, -0.092, -0.002);
  cameraLenses.add(flashMesh);
  cameraLenses.position.set(0, 0.56, -0.082);
  group.add(cameraLenses);

  // 10. Micro-Blasted Zirconia Ceramic Rear Casing + Magnetic Qi2 Induction Coil
  const rearCasing = new THREE.Group();
  const backPlateMesh = new THREE.Mesh(new RoundedBoxGeometry(0.945, 2.035, 0.016, 4, 0.09), backMat);
  backPlateMesh.castShadow = true;
  rearCasing.add(backPlateMesh);

  const qiCoil = new THREE.Mesh(
    new THREE.RingGeometry(0.19, 0.27, 48),
    new THREE.MeshStandardMaterial({ color: 0xc2714f, metalness: 0.82, roughness: 0.28, side: THREE.DoubleSide })
  );
  qiCoil.position.set(0, -0.15, 0.01);
  rearCasing.add(qiCoil);
  rearCasing.position.z = -0.054;
  group.add(rearCasing);

  const components: ExplodedComponentMeta[] = [
    {
      id: 'protective-glass',
      order: 1,
      name: 'Protective Sapphire Glass',
      role: 'Optical Shield & Oleophobic Layer',
      summary:
        'Micro-beveled aluminosilicate glass bonded with an anti-reflective surface coating to minimize glare across bright outdoor studio environments.',
      spec: '0.6 mm Beveled Profile · AR Treated',
      focusPoint: [0, 0.1, 0.62],
      cameraOffset: [1.55, 0.35, 2.15],
      object: protectiveGlass,
    },
    {
      id: 'display-assembly',
      order: 2,
      name: 'LTPO Micro-OLED Display',
      role: '1–120 Hz Reference Panel',
      summary:
        'Flexible micro-lens OLED matrix laminated directly to a 1.15 mm uniform titanium bezel with factory D65 color calibration.',
      spec: '6.7" · 3120 × 1440 · 2,200 nits',
      focusPoint: [0, 0.05, 0.42],
      cameraOffset: [1.45, 0.25, 2.25],
      object: displayAssembly,
    },
    {
      id: 'internal-frame',
      order: 3,
      name: 'Grade-5 Titanium Frame',
      role: 'Structural Perimeter Monocoque',
      summary:
        'Hollow-milled Ti-6Al-4V billet housing precision antenna breaks, tactile side rockers, USB 3.2 Gen 2 port sleeve, and acoustic ports.',
      spec: 'Ti-6Al-4V · 0.02 mm CNC Tolerance',
      focusPoint: [0.35, 0, 0.1],
      cameraOffset: [2.25, 0.4, 1.55],
      object: internalFrame,
    },
    {
      id: 'speaker-assembly',
      order: 4,
      name: 'Speaker & Linear Haptic Pod',
      role: 'Acoustic Chamber & Tactile Engine',
      summary:
        'Conceptual lower enclosure pairing a damped acoustic transducer box with a precision x-axis linear resonant actuator.',
      spec: 'Dual-Chamber Acoustic + Haptic',
      isConceptual: true,
      focusPoint: [0, -0.78, 0.15],
      cameraOffset: [1.45, -0.45, 1.95],
      object: speakerAssembly,
    },
    {
      id: 'battery',
      order: 5,
      name: '5,100 mAh Silicon-Anode Cell',
      role: 'High-Density Energy Storage',
      summary:
        'Conceptual dual-cell silicon-anode battery layout designed for modular pull-tab removal and 1,200-cycle longevity.',
      spec: '5,100 mAh · 45W PD / 25W Qi2',
      isConceptual: true,
      focusPoint: [-0.08, -0.18, -0.05],
      cameraOffset: [-1.65, 0.15, 1.85],
      object: batteryGroup,
    },
    {
      id: 'mainboard',
      order: 6,
      name: 'Stacked Mainboard & Vapor Sink',
      role: 'Logic PCB & Thermal Spreader',
      summary:
        'Conceptual multi-layer logic board paired with a copper-graphene vapor plate to spread thermal load evenly across the chassis.',
      spec: '16 GB LPDDR5X · UFS 4.1',
      isConceptual: true,
      focusPoint: [0.2, 0.36, -0.2],
      cameraOffset: [1.75, 0.55, -1.75],
      object: mainboardGroup,
    },
    {
      id: 'processor',
      order: 7,
      name: 'Kova S1 Neural Silicon',
      role: '3nm Custom System-on-Chip',
      summary:
        'Unified 3nm compute package combining 8 CPU cores, 12 GPU cores, and a 42 TOPS neural inference engine.',
      spec: '3nm FinFET · 42 TOPS NPU',
      isConceptual: true,
      focusPoint: [0.2, 0.28, -0.34],
      cameraOffset: [1.55, 0.45, -1.85],
      object: processorGroup,
    },
    {
      id: 'camera-assembly',
      order: 8,
      name: 'Periscope Camera Housing',
      role: 'Machined Titanium Optical Bridge',
      summary:
        'Stepped aerospace titanium ring anchoring the 1-inch primary sensor and folded 120mm periscope prism assembly.',
      spec: '5-Axis Sensor-Shift OIS',
      focusPoint: [0, 0.56, -0.45],
      cameraOffset: [-1.55, 0.65, -2.05],
      object: cameraAssembly,
    },
    {
      id: 'camera-lenses',
      order: 9,
      name: 'Triple Sapphire Lens Array',
      role: '50MP Main · 48MP Wide · 50MP 5×',
      summary:
        'Three phase-matched glass optics seated behind anti-reflective sapphire covers alongside a calibrated dual-tone LED flash.',
      spec: 'f/1.6 – f/2.8 · 14-Bit DNG',
      focusPoint: [0, 0.56, -0.62],
      cameraOffset: [1.45, 0.65, -2.15],
      object: cameraLenses,
    },
    {
      id: 'rear-casing',
      order: 10,
      name: 'Zirconia Ceramic Rear Casing',
      role: 'Matte Backplate & Qi2 Induction Coil',
      summary:
        'Micro-blasted zirconia ceramic shell housing an internal copper magnetic induction coil for 25W wireless power.',
      spec: 'Micro-Blasted Ceramic · Qi2',
      focusPoint: [0, -0.1, -0.72],
      cameraOffset: [-1.65, 0.15, -2.35],
      object: rearCasing,
    },
  ];

  // Store baseline emissive values on all materials for clean component highlight
  const savedEmissives = new Map<THREE.Material, THREE.Color>();
  for (const comp of components) {
    comp.object.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        if (!savedEmissives.has(child.material)) {
          savedEmissives.set(child.material, child.material.emissive.clone());
        }
      }
    });
  }

  return {
    group,
    components,
    applyFinish: (nextFinish, immediate = false) => {
      targetPrimary.set(nextFinish.hex);
      targetSecondary.set(nextFinish.secondaryHex);
      targetMetalness = nextFinish.metalness;
      targetRoughness = nextFinish.roughness;
      targetClearcoat = nextFinish.clearcoat;
      if (immediate) {
        frameMat.color.copy(targetPrimary);
        backMat.color.copy(targetSecondary);
        frameMat.metalness = targetMetalness;
        frameMat.roughness = targetRoughness;
        frameMat.clearcoat = targetClearcoat;
      }
    },
    stepTransition: (delta) => {
      const alpha = 1 - Math.exp(-8 * delta);
      let moving = false;
      if (colorDistSq(frameMat.color, targetPrimary) > 0.00001) {
        frameMat.color.lerp(targetPrimary, alpha);
        moving = true;
      }
      if (colorDistSq(backMat.color, targetSecondary) > 0.00001) {
        backMat.color.lerp(targetSecondary, alpha);
        moving = true;
      }
      frameMat.metalness = THREE.MathUtils.damp(frameMat.metalness, targetMetalness, 8, delta);
      frameMat.roughness = THREE.MathUtils.damp(frameMat.roughness, targetRoughness, 8, delta);
      frameMat.clearcoat = THREE.MathUtils.damp(frameMat.clearcoat, targetClearcoat, 8, delta);
      return moving;
    },
    setExplode: (amount) => {
      protectiveGlass.position.z = 0.066 + amount * 0.62;
      displayAssembly.position.z = 0.046 + amount * 0.42;
      internalFrame.position.z = amount * 0.14;
      speakerAssembly.position.z = 0.016 + amount * 0.04;
      batteryGroup.position.z = 0.014 - amount * 0.06;
      mainboardGroup.position.z = -0.018 - amount * 0.22;
      processorGroup.position.z = -0.036 - amount * 0.34;
      cameraAssembly.position.z = -0.072 - amount * 0.48;
      cameraLenses.position.z = -0.082 - amount * 0.64;
      rearCasing.position.z = -0.054 - amount * 0.78;
    },
    setHighlightedComponent: (componentId) => {
      for (const comp of components) {
        const isTarget = componentId === comp.id;
        comp.object.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            const base = savedEmissives.get(child.material);
            if (!base) return;
            if (isTarget) {
              child.material.emissive.set(0xd45b35).multiplyScalar(0.35).add(base);
            } else {
              child.material.emissive.copy(base);
            }
          }
        });
      }
    },
  };
}

function buildLaptop(finish: ProductFinish, maxAnisotropy: number): ProceduralProductModel {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.hex),
    metalness: finish.metalness,
    roughness: finish.roughness,
    clearcoat: finish.clearcoat,
    anisotropy: 0.68,
  });

  const accentDeckMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.secondaryHex),
    metalness: 0.22,
    roughness: 0.62,
  });

  const glassTrackpadMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.secondaryHex),
    metalness: 0.12,
    roughness: 0.16,
    clearcoat: 0.72,
  });

  const targetPrimary = new THREE.Color(finish.hex);
  const targetSecondary = new THREE.Color(finish.secondaryHex);

  const baseMesh = new THREE.Mesh(new RoundedBoxGeometry(2.15, 0.068, 1.48, 4, 0.022), bodyMat);
  baseMesh.position.set(0, -0.35, 0.18);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Side Thunderbolt 5 port recesses
  const portMat = new THREE.MeshStandardMaterial({ color: 0x090a0d, roughness: 0.45 });
  for (let i = 0; i < 3; i++) {
    const tbPort = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.018, 0.068, 2, 0.005), portMat);
    tbPort.position.set(-1.075, -0.35, -0.22 + i * 0.14);
    group.add(tbPort);
  }

  // Conceptual internal dual-vapor thermal board & twin impellers
  const thermalGroup = new THREE.Group();
  const boardMesh = new THREE.Mesh(
    new RoundedBoxGeometry(1.75, 0.022, 0.95, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: 0x1d2126, metalness: 0.4, roughness: 0.48 })
  );
  thermalGroup.add(boardMesh);

  const heatpipe = new THREE.Mesh(
    new RoundedBoxGeometry(1.1, 0.016, 0.09, 2, 0.006),
    new THREE.MeshStandardMaterial({ color: 0xc2714f, metalness: 0.85, roughness: 0.24 })
  );
  heatpipe.position.set(0, 0.014, -0.2);
  thermalGroup.add(heatpipe);

  for (const fx of [-0.52, 0.52]) {
    const fanRing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 0.024, 28),
      new THREE.MeshStandardMaterial({ color: 0x323741, metalness: 0.7, roughness: 0.3 })
    );
    fanRing.position.set(fx, 0.012, -0.22);
    thermalGroup.add(fanRing);
  }
  thermalGroup.position.set(0, -0.35, 0.18);
  group.add(thermalGroup);

  const keyGeo = new RoundedBoxGeometry(0.115, 0.015, 0.105, 2, 0.004);
  const keyInstanced = new THREE.InstancedMesh(keyGeo, accentDeckMat, 60);
  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 12; col++) {
      dummy.position.set(-0.78 + col * 0.142, -0.312, -0.32 + row * 0.13);
      dummy.updateMatrix();
      keyInstanced.setMatrixAt(idx++, dummy.matrix);
    }
  }
  keyInstanced.computeBoundingSphere();
  group.add(keyInstanced);

  const trackpad = new THREE.Mesh(new RoundedBoxGeometry(0.78, 0.008, 0.48, 2, 0.004), glassTrackpadMat);
  trackpad.position.set(0, -0.315, 0.62);
  group.add(trackpad);

  const hingeGeo = new THREE.CylinderGeometry(0.028, 0.028, 1.65, 24);
  hingeGeo.rotateZ(Math.PI / 2);
  const hingeMesh = new THREE.Mesh(hingeGeo, accentDeckMat);
  hingeMesh.position.set(0, -0.315, -0.53);
  group.add(hingeMesh);

  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, -0.315, -0.53);
  lidGroup.rotation.x = -0.26;

  const lidShell = new THREE.Mesh(new RoundedBoxGeometry(2.14, 1.38, 0.036, 4, 0.015), bodyMat);
  lidShell.position.set(0, 0.7, 0);
  lidShell.castShadow = true;
  lidGroup.add(lidShell);

  const bezel = new THREE.Mesh(
    new RoundedBoxGeometry(2.08, 1.32, 0.01, 2, 0.008),
    new THREE.MeshStandardMaterial({ color: 0x0b0c0e, roughness: 0.25, metalness: 0.1 })
  );
  bezel.position.set(0, 0.7, 0.018);
  lidGroup.add(bezel);

  const screenTex = createLaptopScreenTexture(maxAnisotropy);
  const screenMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.01, 1.24),
    new THREE.MeshStandardMaterial({
      map: screenTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: screenTex,
      emissiveIntensity: 0.5,
      roughness: 0.1,
    })
  );
  screenMesh.position.set(0, 0.7, 0.025);
  lidGroup.add(screenMesh);

  group.add(lidGroup);

  return {
    group,
    components: [],
    applyFinish: (nextFinish, immediate = false) => {
      targetPrimary.set(nextFinish.hex);
      targetSecondary.set(nextFinish.secondaryHex);
      if (immediate) {
        bodyMat.color.copy(targetPrimary);
        accentDeckMat.color.copy(targetSecondary);
        glassTrackpadMat.color.copy(targetSecondary);
      }
    },
    stepTransition: (delta) => {
      const alpha = 1 - Math.exp(-8 * delta);
      let moving = false;
      if (colorDistSq(bodyMat.color, targetPrimary) > 0.00001) {
        bodyMat.color.lerp(targetPrimary, alpha);
        moving = true;
      }
      if (colorDistSq(accentDeckMat.color, targetSecondary) > 0.00001) {
        accentDeckMat.color.lerp(targetSecondary, alpha);
        glassTrackpadMat.color.lerp(targetSecondary, alpha);
        moving = true;
      }
      return moving;
    },
    setExplode: (amount) => {
      baseMesh.position.y = -0.35 - amount * 0.28;
      thermalGroup.position.y = -0.35 + amount * 0.02;
      keyInstanced.position.y = amount * 0.26;
      trackpad.position.y = -0.315 + amount * 0.26;
      lidGroup.position.y = -0.315 + amount * 0.48;
    },
    setHighlightedComponent: () => undefined,
  };
}

function buildSmartwatch(
  finish: ProductFinish,
  isSoftwareGl: boolean,
  maxAnisotropy: number
): ProceduralProductModel {
  const group = new THREE.Group();

  const caseMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.hex),
    metalness: finish.metalness,
    roughness: finish.roughness,
    clearcoat: finish.clearcoat,
    anisotropy: 0.82,
  });

  const strapMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.secondaryHex),
    roughness: 0.84,
    metalness: 0.04,
  });

  const targetPrimary = new THREE.Color(finish.hex);
  const targetSecondary = new THREE.Color(finish.secondaryHex);

  const sapphireMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.03,
    ior: 1.77,
    clearcoat: 1.0,
    transmission: isSoftwareGl ? 0 : 0.86,
    transparent: true,
    opacity: isSoftwareGl ? 0.24 : 1.0,
    depthWrite: false,
  });
  applyGlassSweepShader(sapphireMat);

  const points = [
    new THREE.Vector2(0.01, -0.14),
    new THREE.Vector2(0.46, -0.14),
    new THREE.Vector2(0.56, -0.07),
    new THREE.Vector2(0.58, 0.04),
    new THREE.Vector2(0.54, 0.12),
    new THREE.Vector2(0.48, 0.14),
  ];
  const caseGeo = new THREE.LatheGeometry(points, 56);
  caseGeo.rotateX(Math.PI / 2);
  const caseMesh = new THREE.Mesh(caseGeo, caseMat);
  caseMesh.castShadow = true;
  group.add(caseMesh);

  const dialTex = createWatchDialTexture(maxAnisotropy);
  const dialMesh = new THREE.Mesh(
    new THREE.CircleGeometry(0.47, 48),
    new THREE.MeshStandardMaterial({
      map: dialTex,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: dialTex,
      emissiveIntensity: 0.56,
      roughness: 0.2,
    })
  );
  dialMesh.position.z = 0.115;
  group.add(dialMesh);

  const crystalGeo = new THREE.SphereGeometry(0.485, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.22);
  crystalGeo.rotateX(Math.PI / 2);
  const crystalMesh = new THREE.Mesh(crystalGeo, sapphireMat);
  crystalMesh.position.z = -0.255;
  crystalMesh.renderOrder = 3;
  group.add(crystalMesh);

  // Knurled Crown Assembly + 20 Instanced Ridges
  const crownGroup = new THREE.Group();
  const crownGeo = new THREE.CylinderGeometry(0.084, 0.084, 0.09, 24);
  crownGeo.rotateZ(Math.PI / 2);
  crownGroup.add(new THREE.Mesh(crownGeo, caseMat));

  const ridgeGeo = new THREE.BoxGeometry(0.08, 0.012, 0.012);
  const ridges = new THREE.InstancedMesh(ridgeGeo, caseMat, 20);
  const ridgeDummy = new THREE.Object3D();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    ridgeDummy.position.set(0, Math.cos(a) * 0.084, Math.sin(a) * 0.084);
    ridgeDummy.rotation.x = a;
    ridgeDummy.updateMatrix();
    ridges.setMatrixAt(i, ridgeDummy.matrix);
  }
  ridges.computeBoundingSphere();
  crownGroup.add(ridges);
  crownGroup.position.set(0.6, 0, 0);
  group.add(crownGroup);

  const pusherMesh = new THREE.Mesh(new RoundedBoxGeometry(0.055, 0.16, 0.06, 2, 0.015), caseMat);
  pusherMesh.position.set(0.57, -0.22, 0.0);
  pusherMesh.rotation.z = -0.35;
  group.add(pusherMesh);

  // Rear Sensor Pod + Optical Emitter Ring
  const podGroup = new THREE.Group();
  const podMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.28, 0.05, 36).rotateX(Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.2, metalness: 0.25 })
  );
  podGroup.add(podMesh);

  const sensorRing = new THREE.Mesh(
    new THREE.RingGeometry(0.11, 0.15, 32),
    new THREE.MeshStandardMaterial({ color: 0x2f9b63, emissive: 0x195b38, emissiveIntensity: 0.6, side: THREE.DoubleSide })
  );
  sensorRing.position.z = -0.027;
  podGroup.add(sensorRing);
  podGroup.position.z = -0.155;
  group.add(podGroup);

  const lugTop = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.22, 0.12, 3, 0.03), caseMat);
  lugTop.position.set(0, 0.58, -0.02);
  group.add(lugTop);

  const lugBot = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.22, 0.12, 3, 0.03), caseMat);
  lugBot.position.set(0, -0.58, -0.02);
  group.add(lugBot);

  const strapTop = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.68, 0.07, 3, 0.02), strapMat);
  strapTop.position.set(0, 0.94, -0.05);
  strapTop.rotation.x = 0.14;
  group.add(strapTop);

  const strapBot = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.68, 0.07, 3, 0.02), strapMat);
  strapBot.position.set(0, -0.94, -0.05);
  strapBot.rotation.x = -0.14;
  group.add(strapBot);

  return {
    group,
    components: [],
    applyFinish: (nextFinish, immediate = false) => {
      targetPrimary.set(nextFinish.hex);
      targetSecondary.set(nextFinish.secondaryHex);
      if (immediate) {
        caseMat.color.copy(targetPrimary);
        strapMat.color.copy(targetSecondary);
      }
    },
    stepTransition: (delta) => {
      const alpha = 1 - Math.exp(-8 * delta);
      let moving = false;
      if (colorDistSq(caseMat.color, targetPrimary) > 0.00001) {
        caseMat.color.lerp(targetPrimary, alpha);
        moving = true;
      }
      if (colorDistSq(strapMat.color, targetSecondary) > 0.00001) {
        strapMat.color.lerp(targetSecondary, alpha);
        moving = true;
      }
      return moving;
    },
    setExplode: (amount) => {
      crystalMesh.position.z = -0.255 + amount * 0.48;
      dialMesh.position.z = 0.115 + amount * 0.22;
      podGroup.position.z = -0.155 - amount * 0.38;
      crownGroup.position.x = 0.6 + amount * 0.3;
    },
    setHighlightedComponent: () => undefined,
  };
}

function buildHeadphones(finish: ProductFinish, maxAnisotropy: number): ProceduralProductModel {
  const group = new THREE.Group();

  const metalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.hex),
    metalness: finish.metalness,
    roughness: finish.roughness,
    clearcoat: finish.clearcoat,
    anisotropy: 0.72,
  });

  const leatherMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.secondaryHex),
    roughness: 0.72,
    metalness: 0.04,
  });

  const targetPrimary = new THREE.Color(finish.hex);
  const targetSecondary = new THREE.Color(finish.secondaryHex);

  const grilleTex = createPerforatedGrilleTexture(maxAnisotropy);
  const grilleMat = new THREE.MeshStandardMaterial({
    map: grilleTex,
    metalness: 0.65,
    roughness: 0.38,
  });

  const planarTex = createPlanarDiaphragmTexture(maxAnisotropy);
  const planarMat = new THREE.MeshStandardMaterial({
    map: planarTex,
    metalness: 0.6,
    roughness: 0.28,
  });

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.62, 0.08, 0),
    new THREE.Vector3(-0.56, 0.64, 0),
    new THREE.Vector3(0, 0.92, 0),
    new THREE.Vector3(0.56, 0.64, 0),
    new THREE.Vector3(0.62, 0.08, 0),
  ]);
  const bandMesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.08, 16, false), leatherMat);
  bandMesh.castShadow = true;
  group.add(bandMesh);

  const steelBandMesh = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 48, 0.032, 12, false),
    new THREE.MeshStandardMaterial({ color: 0xc0c4ca, metalness: 0.95, roughness: 0.2 })
  );
  group.add(steelBandMesh);

  const createCupAssembly = (side: -1 | 1) => {
    const cupGroup = new THREE.Group();
    cupGroup.position.set(side * 0.58, -0.18, 0);
    cupGroup.rotation.z = side * 0.1;

    const yoke = new THREE.Mesh(new RoundedBoxGeometry(0.07, 0.36, 0.08, 2, 0.015), metalMat);
    yoke.position.set(side * 0.04, 0.22, 0);
    cupGroup.add(yoke);

    const shell = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.34, 0.14, 48).rotateZ(Math.PI / 2),
      metalMat
    );
    shell.castShadow = true;
    cupGroup.add(shell);

    const grilleGeo = new THREE.CircleGeometry(0.32, 48);
    grilleGeo.rotateY((side * Math.PI) / 2);
    const grille = new THREE.Mesh(grilleGeo, grilleMat);
    grille.position.x = side * 0.072;
    cupGroup.add(grille);

    const driver = new THREE.Mesh(
      new THREE.CylinderGeometry(0.27, 0.27, 0.025, 36).rotateZ(Math.PI / 2),
      planarMat
    );
    driver.position.x = -side * 0.03;
    cupGroup.add(driver);

    const cushionGeo = new THREE.TorusGeometry(0.28, 0.105, 20, 48);
    cushionGeo.rotateY(Math.PI / 2);
    const cushion = new THREE.Mesh(cushionGeo, leatherMat);
    cushion.position.x = -side * 0.11;
    cupGroup.add(cushion);

    if (side === -1) {
      const dial = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.04, 24).rotateX(Math.PI / 2),
        metalMat
      );
      dial.position.set(-0.02, -0.22, 0.24);
      cupGroup.add(dial);
    }

    return { cupGroup, cushion, driver, shell, grille };
  };

  const left = createCupAssembly(-1);
  const right = createCupAssembly(1);
  group.add(left.cupGroup, right.cupGroup);

  return {
    group,
    components: [],
    applyFinish: (nextFinish, immediate = false) => {
      targetPrimary.set(nextFinish.hex);
      targetSecondary.set(nextFinish.secondaryHex);
      if (immediate) {
        metalMat.color.copy(targetPrimary);
        leatherMat.color.copy(targetSecondary);
      }
    },
    stepTransition: (delta) => {
      const alpha = 1 - Math.exp(-8 * delta);
      let moving = false;
      if (colorDistSq(metalMat.color, targetPrimary) > 0.00001) {
        metalMat.color.lerp(targetPrimary, alpha);
        moving = true;
      }
      if (colorDistSq(leatherMat.color, targetSecondary) > 0.00001) {
        leatherMat.color.lerp(targetSecondary, alpha);
        moving = true;
      }
      return moving;
    },
    setExplode: (amount) => {
      steelBandMesh.position.y = amount * 0.34;
      left.cushion.position.x = 0.11 + amount * 0.28;
      right.cushion.position.x = -0.11 - amount * 0.28;
      left.driver.position.x = 0.03 + amount * 0.05;
      right.driver.position.x = -0.03 - amount * 0.05;
      left.shell.position.x = -amount * 0.26;
      left.grille.position.x = -0.072 - amount * 0.26;
      right.shell.position.x = amount * 0.26;
      right.grille.position.x = 0.072 + amount * 0.26;
    },
    setHighlightedComponent: () => undefined,
  };
}
