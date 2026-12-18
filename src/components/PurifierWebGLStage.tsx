import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface PurifierWebGLStageProps {
  progressRef: React.MutableRefObject<number>;
  reducedMotion: boolean;
}

const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

function createRoundedRectShape(width: number, height: number, radius: number) {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  const r = Math.min(radius, width / 2, height / 2);

  shape.moveTo(x + r, y);
  shape.lineTo(x + width - r, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + r);
  shape.lineTo(x + width, y + height - r);
  shape.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  shape.lineTo(x + r, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);
  return shape;
}

function createRadialGlowTexture(colorInner: string, colorMid: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
    grad.addColorStop(0, colorInner);
    grad.addColorStop(0.4, colorMid);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createOledDisplayTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const draw = (pulse: number) => {
    if (!ctx) return;
    // Deep OLED screen background
    ctx.fillStyle = '#071426';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle inner bevel glow
    const bgGrad = ctx.createRadialGradient(256, 210, 20, 256, 256, 260);
    bgGrad.addColorStop(0, 'rgba(3, 105, 161, 0.28)');
    bgGrad.addColorStop(1, 'rgba(7, 20, 38, 0)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Center glowing water droplet icon
    ctx.save();
    ctx.translate(256, 178);
    const glowScale = 1 + Math.sin(pulse * 2.2) * 0.03;
    ctx.scale(glowScale, glowScale);
    ctx.beginPath();
    ctx.moveTo(0, -78);
    ctx.bezierCurveTo(54, -8, 66, 36, 0, 74);
    ctx.bezierCurveTo(-66, 36, -54, -8, 0, -78);
    ctx.closePath();
    ctx.strokeStyle = '#60d5ff';
    ctx.lineWidth = 10;
    ctx.shadowColor = '#00b7ff';
    ctx.shadowBlur = 24;
    ctx.stroke();

    // Inner highlight wave inside droplet
    ctx.beginPath();
    ctx.arc(-12, 26, 18, Math.PI * 0.9, Math.PI * 1.65);
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();

    // 7 animated LED purity indicator bars
    const barCount = 7;
    const totalW = 240;
    const startX = 256 - totalW / 2;
    const litBars = Math.round(5 + (Math.sin(pulse * 1.8) * 0.5 + 0.5) * 2);
    for (let i = 0; i < barCount; i++) {
      const bx = startX + i * (totalW / (barCount - 1));
      const isLit = i < litBars;
      ctx.fillStyle = isLit ? (i === barCount - 1 ? '#00d964' : '#38bdf8') : 'rgba(148,163,184,0.22)';
      ctx.beginPath();
      ctx.roundRect(bx - 7, 296, 14, 34, 7);
      ctx.fill();
    }

    // Bottom dual touch icons (power + drop)
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 5;
    // Power symbol left
    ctx.beginPath();
    ctx.arc(176, 405, 19, -Math.PI * 0.3, Math.PI * 1.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(176, 381);
    ctx.lineTo(176, 404);
    ctx.stroke();

    // Small drop right
    ctx.beginPath();
    ctx.moveTo(336, 385);
    ctx.bezierCurveTo(351, 404, 353, 418, 336, 427);
    ctx.bezierCurveTo(319, 418, 321, 404, 336, 385);
    ctx.strokeStyle = '#60d5ff';
    ctx.stroke();
  };

  draw(0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { texture, update: draw };
}

export function PurifierWebGLStage({ progressRef, reducedMotion }: PurifierWebGLStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    targetYaw: 0,
    targetPitch: 0,
    hoverX: 0,
    hoverY: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 360);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(0, 0.55, 6.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Studio Lighting (Dark obsidian cyan/royal rim-lighting)
    const ambient = new THREE.AmbientLight(0xcbe8ff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(3.2, 4.5, 4.5);
    scene.add(keyLight);

    const cyanRimLeft = new THREE.SpotLight(0x38bdf8, 18, 14, Math.PI / 3.2, 0.55, 1.2);
    cyanRimLeft.position.set(-3.4, 2.6, 1.2);
    scene.add(cyanRimLeft);

    const aquaRimRight = new THREE.SpotLight(0x00a6ff, 14, 14, Math.PI / 3, 0.5, 1.2);
    aquaRimRight.position.set(3.8, 1.6, -2.5);
    scene.add(aquaRimRight);

    const greenUnderGlow = new THREE.PointLight(0x00c853, 3.2, 7);
    greenUnderGlow.position.set(0.9, -1.2, 1.4);
    scene.add(greenUnderGlow);

    // Root Purifier Assembly (offset slightly right on desktop for clean HUD readability)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const updateLayoutOffset = (w: number) => {
      const isDesktop = w >= 900;
      rootGroup.position.x = isDesktop ? 1.15 : 0;
      rootGroup.position.y = isDesktop ? -0.15 : -0.3;
      const scale = isDesktop ? 1.0 : 0.78;
      rootGroup.scale.setScalar(scale);
    };
    updateLayoutOffset(width);

    // Materials
    const matteWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xeff5fb,
      roughness: 0.24,
      metalness: 0.06,
      clearcoat: 0.68,
      clearcoatRoughness: 0.16,
    });

    const innerBayMat = new THREE.MeshStandardMaterial({
      color: 0x0b1d33,
      roughness: 0.45,
      metalness: 0.6,
    });

    const brushedSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0xd5e1ee,
      metalness: 0.86,
      roughness: 0.24,
      clearcoat: 0.4,
    });

    const shroudGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.72,
      roughness: 0.2,
      transparent: true,
      opacity: 1,
      clearcoat: 0.9,
    });

    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.95,
      roughness: 0.1,
    });

    const crystalGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0xdff5ff,
      roughness: 0.06,
      metalness: 0.05,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1,
      ior: 1.48,
      side: THREE.DoubleSide,
    });

    // 1. Main Purifier Outer Body (Back + Side Shell with rounded bevels)
    const bodyGroup = new THREE.Group();
    rootGroup.add(bodyGroup);

    const upperBackShape = createRoundedRectShape(1.56, 2.02, 0.16);
    const upperBackGeo = new THREE.ExtrudeGeometry(upperBackShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 5,
    });
    upperBackGeo.center();
    const upperBackMesh = new THREE.Mesh(upperBackGeo, matteWhiteMat);
    upperBackMesh.position.set(0, 0.18, -0.34);
    bodyGroup.add(upperBackMesh);

    // Lower Dispense Alcove Back Wall (curved bright backdrop inside alcove)
    const alcoveMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.3,
      clearcoat: 0.4,
    });
    const alcoveBack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.98, 0.12), alcoveMat);
    alcoveBack.position.set(0, -0.34, 0.04);
    bodyGroup.add(alcoveBack);

    // Alcove Side Walls
    const sideWallGeo = new THREE.BoxGeometry(0.12, 1.0, 0.62);
    const leftWall = new THREE.Mesh(sideWallGeo, matteWhiteMat);
    leftWall.position.set(-0.74, -0.34, 0.32);
    const rightWall = new THREE.Mesh(sideWallGeo, matteWhiteMat);
    rightWall.position.set(0.74, -0.34, 0.32);
    bodyGroup.add(leftWall, rightWall);

    // Upper Internal Filtration Chamber Bay (recessed behind front shroud)
    const bayBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.88, 0.5), innerBayMat);
    bayBack.position.set(0, 0.66, 0.08);
    bodyGroup.add(bayBack);

    // Brushed Stainless Drip Tray Base
    const trayShape = createRoundedRectShape(1.58, 0.76, 0.14);
    const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.12,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 4,
    });
    trayGeo.rotateX(Math.PI / 2);
    trayGeo.center();
    const trayMesh = new THREE.Mesh(trayGeo, brushedSteelMat);
    trayMesh.position.set(0, -0.92, 0.28);
    bodyGroup.add(trayMesh);

    // Chrome Spout Nozzle
    const nozzleGroup = new THREE.Group();
    nozzleGroup.position.set(0, 0.16, 0.34);
    const nozzleTop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.16, 28), chromeMat);
    const nozzleTip = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.048, 0.08, 24), chromeMat);
    nozzleTip.position.y = -0.1;
    nozzleGroup.add(nozzleTop, nozzleTip);
    bodyGroup.add(nozzleGroup);

    // Side Cooling/Vent Slots on Right Side Panel
    const ventMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.5 });
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 5; col++) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.045, 0.02), ventMat);
        slot.position.set(0.84, 0.62 - row * 0.08, -0.12 - col * 0.055);
        bodyGroup.add(slot);
      }
    }

    // 2. Removable Front Brushed Shroud + Glowing OLED Screen
    const shroudGroup = new THREE.Group();
    shroudGroup.position.set(0, 0.66, 0.42);
    rootGroup.add(shroudGroup);

    const shroudShape = createRoundedRectShape(1.56, 0.94, 0.14);
    const shroudGeo = new THREE.ExtrudeGeometry(shroudShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 5,
    });
    shroudGeo.center();
    const shroudMesh = new THREE.Mesh(shroudGeo, shroudGlassMat);
    shroudGroup.add(shroudMesh);

    const oled = createOledDisplayTexture();
    const oledScreenMat = new THREE.MeshBasicMaterial({
      map: oled.texture,
      transparent: true,
      opacity: 1,
    });
    const oledBezel = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.62, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x050c17, roughness: 0.2, metalness: 0.7, transparent: true, opacity: 1 })
    );
    oledBezel.position.set(0, 0, 0.17);
    const oledFace = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.56), oledScreenMat);
    oledFace.position.set(0, 0, 0.188);
    shroudGroup.add(oledBezel, oledFace);

    // 3. Four Precision Internal Filtration Cartridges (Explode cleanly forward in 3D arc!)
    interface CartridgeEntry {
      group: THREE.Group;
      basePos: THREE.Vector3;
      explodePos: THREE.Vector3;
    }

    const cartridges: CartridgeEntry[] = [];
    const cartridgeSpecs = [
      {
        // 01 Sediment PP (White pleated ribs)
        bx: -0.45,
        ex: -0.95,
        ez: 0.85,
        ey: 0.62,
        color: 0xf1f5f9,
        collar: 0x38bdf8,
        emissive: 0x0284c7,
        fluted: true,
      },
      {
        // 02 CTO Carbon Block (Matte Charcoal + Royal Collar)
        bx: -0.15,
        ex: -0.34,
        ez: 1.05,
        ey: 0.76,
        color: 0x1e293b,
        collar: 0x0061fe,
        emissive: 0x002d75,
        fluted: false,
      },
      {
        // 03 80 GPD RO Membrane (Glossy Royal Blue)
        bx: 0.15,
        ex: 0.3,
        ez: 1.05,
        ey: 0.76,
        color: 0x0061fe,
        collar: 0x60a5fa,
        emissive: 0x0041b3,
        fluted: false,
      },
      {
        // 04 UV + Mineral Guard (Glowing Emerald/Aqua Core)
        bx: 0.45,
        ex: 0.92,
        ez: 0.85,
        ey: 0.62,
        color: 0x009b1c,
        collar: 0xffd101,
        emissive: 0x00a859,
        fluted: false,
      },
    ];

    cartridgeSpecs.forEach((spec, idx) => {
      const cg = new THREE.Group();
      const mat = new THREE.MeshPhysicalMaterial({
        color: spec.color,
        roughness: spec.fluted ? 0.35 : 0.18,
        metalness: idx === 1 ? 0.25 : 0.15,
        clearcoat: 0.85,
        emissive: spec.emissive,
        emissiveIntensity: idx === 3 ? 0.45 : 0.16,
      });

      const bodyCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.64, 28), mat);
      cg.add(bodyCyl);

      if (spec.fluted) {
        for (let r = -2; r <= 2; r++) {
          const rib = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.01, 10, 28), mat);
          rib.rotation.x = Math.PI / 2;
          rib.position.y = r * 0.11;
          cg.add(rib);
        }
      }

      // Metallic top & bottom caps + colored stage collar
      const capGeo = new THREE.CylinderGeometry(0.114, 0.114, 0.055, 28);
      const topCap = new THREE.Mesh(capGeo, chromeMat);
      topCap.position.y = 0.31;
      const botCap = new THREE.Mesh(capGeo, chromeMat);
      botCap.position.y = -0.31;

      const collarMat = new THREE.MeshStandardMaterial({
        color: spec.collar,
        emissive: spec.collar,
        emissiveIntensity: 0.35,
        roughness: 0.2,
      });
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.112, 0.014, 12, 28), collarMat);
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = 0.22;

      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.09, 16), chromeMat);
      stem.position.y = 0.36;

      cg.add(topCap, botCap, collarRing, stem);

      const basePos = new THREE.Vector3(spec.bx, 0.66, 0.22);
      const explodePos = new THREE.Vector3(spec.ex, spec.ey, spec.ez);
      cg.position.copy(basePos);
      rootGroup.add(cg);

      cartridges.push({ group: cg, basePos, explodePos });
    });

    // Dynamic Aqua Flow Tube + Animated Water Flow Spheres Connecting Exploded Stages
    const flowOrbMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
    const flowOrbs: THREE.Mesh[] = [];
    for (let i = 0; i < 14; i++) {
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 12), flowOrbMat);
      orb.visible = false;
      rootGroup.add(orb);
      flowOrbs.push(orb);
    }

    let tubeMesh: THREE.Mesh | null = null;
    const tubeMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.52,
      roughness: 0.1,
    });

    // 4. Crystal Glass Tumbler + Live Animated Water Volume + Pour Stream + Bubbles
    const glassGroup = new THREE.Group();
    glassGroup.position.set(0, -0.58, 0.34);
    rootGroup.add(glassGroup);

    const glassOuter = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.175, 0.52, 36, 1, true),
      crystalGlassMat
    );
    const glassRim = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.01, 12, 36),
      crystalGlassMat
    );
    glassRim.rotation.x = Math.PI / 2;
    glassRim.position.y = 0.26;

    const glassBottom = new THREE.Mesh(
      new THREE.CylinderGeometry(0.175, 0.17, 0.04, 32),
      crystalGlassMat
    );
    glassBottom.position.y = -0.24;

    const innerWaterMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0054df,
      emissiveIntensity: 0.25,
      transparent: true,
      opacity: 0.72,
      roughness: 0.08,
      clearcoat: 1,
    });
    const innerWater = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.32, 32), innerWaterMat);
    innerWater.position.y = -0.06;

    const innerSurface = new THREE.Mesh(
      new THREE.CircleGeometry(0.19, 32),
      new THREE.MeshBasicMaterial({ color: 0xbaf0ff, transparent: true, opacity: 0.75, side: THREE.DoubleSide })
    );
    innerSurface.rotation.x = -Math.PI / 2;
    innerSurface.position.y = 0.102;

    glassGroup.add(glassOuter, glassRim, glassBottom, innerWater, innerSurface);

    // Bubbles inside the glass tumbler
    const glassBubbles = Array.from({ length: 12 }, (_, i) => {
      const b = new THREE.Mesh(
        new THREE.SphereGeometry(0.01 + (i % 3) * 0.005, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xe0f7ff, transparent: true, opacity: 0.8 })
      );
      b.position.set(Math.sin(i * 2.1) * 0.08, -0.18 + (i % 4) * 0.06, Math.cos(i * 1.7) * 0.08);
      glassGroup.add(b);
      return { mesh: b, speed: 0.18 + (i % 4) * 0.06, phase: i * 0.6 };
    });

    // Live Pouring Water Stream from Nozzle into Tumbler
    const streamMat = new THREE.MeshPhysicalMaterial({
      color: 0xa5f3fc,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.6,
      transparent: true,
      opacity: 0.78,
      roughness: 0.05,
    });
    const streamMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.016, 0.56, 16), streamMat);
    streamMesh.position.set(0, -0.22, 0.34);
    rootGroup.add(streamMesh);

    // 5. Concentric Animated Cyan Floor Halo Rings
    const haloRings: THREE.Mesh[] = [];
    for (let r = 0; r < 3; r++) {
      const ringGeo = new THREE.RingGeometry(1.18 + r * 0.42, 1.2 + r * 0.42, 72);
      const ringMat = new THREE.MeshBasicMaterial({
        color: r === 0 ? 0x38bdf8 : 0x0088ff,
        transparent: true,
        opacity: 0.42 - r * 0.1,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, -1.03, 0.22);
      rootGroup.add(ring);
      haloRings.push(ring);
    }

    // 6. Floating 3D Water Mist Particles in Studio Space
    const particleCount = 80;
    const pPositions = new Float32Array(particleCount * 3);
    const pSeeds = Array.from({ length: particleCount }, (_, i) => ({
      bx: ((i * 73) % 100) / 10 - 5,
      by: ((i * 41) % 100) / 18 - 2.6,
      bz: ((i * 89) % 100) / 22 - 2.2,
      speed: 0.14 + (i % 5) * 0.05,
    }));
    pSeeds.forEach((s, i) => {
      pPositions[i * 3] = s.bx;
      pPositions[i * 3 + 1] = s.by;
      pPositions[i * 3 + 2] = s.bz;
    });
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    const bokehSprite = createRadialGlowTexture('rgba(224,242,254,0.95)', 'rgba(56,189,248,0.3)');
    const pMat = new THREE.PointsMaterial({
      size: 0.095,
      map: bokehSprite,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mistPoints = new THREE.Points(pGeo, pMat);
    scene.add(mistPoints);

    // Resize Observer
    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 360);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateLayoutOffset(w);
    };
    window.addEventListener('resize', handleResize);

    // Render Loop
    let rafId = 0;
    let time = 0;
    let lastTubeExplode = -1;

    const animate = () => {
      time += reducedMotion ? 0 : 0.016;
      const p = clamp01(progressRef.current);

      // Smooth OLED screen animation
      if (!reducedMotion) {
        oled.update(time);
        oled.texture.needsUpdate = true;
      }

      // Compute mechanical animation weights smoothly from continuous progress [0..1]
      const openWeight = smoothstep(0.16, 0.4, p) * (1 - smoothstep(0.8, 0.94, p));
      const explodeWeight = smoothstep(0.42, 0.68, p) * (1 - smoothstep(0.78, 0.92, p));
      const pourWeight = 1 - smoothstep(0.32, 0.48, p) * (1 - smoothstep(0.78, 0.9, p));

      // Gentle camera & chassis breath + pointer/drag orbit
      const baseYaw = -0.34 + Math.sin(time * 0.45) * 0.08 + explodeWeight * 0.16;
      const targetRotY = baseYaw + dragRef.current.targetYaw + dragRef.current.hoverX * 0.25;
      const targetRotX = 0.06 + explodeWeight * 0.05 + dragRef.current.targetPitch + dragRef.current.hoverY * 0.14;
      rootGroup.rotation.y = lerp(rootGroup.rotation.y, targetRotY, 0.08);
      rootGroup.rotation.x = lerp(rootGroup.rotation.x, targetRotX, 0.08);
      rootGroup.position.y =
        (container.clientWidth >= 900 ? -0.15 : -0.3) + (reducedMotion ? 0 : Math.sin(time * 1.1) * 0.035);

      // 1. Animate Front Shroud Opening Forward & Dissolving cleanly
      shroudGroup.position.z = lerp(0.42, 1.32, openWeight);
      shroudGroup.position.y = lerp(0.66, 0.88, openWeight);
      shroudGroup.rotation.x = lerp(0, -0.14, openWeight);
      const shroudOpacity = 1 - openWeight * 0.82;
      shroudGlassMat.opacity = shroudOpacity;
      oledScreenMat.opacity = shroudOpacity;
      (oledBezel.material as THREE.MeshStandardMaterial).opacity = shroudOpacity;

      // 2. Animate 4 Cartridges Sliding Outward in 3D Arc
      const curvePts: THREE.Vector3[] = [];
      cartridges.forEach((c, idx) => {
        const hoverFloat = reducedMotion ? 0 : Math.sin(time * 1.9 + idx * 0.85) * 0.035 * explodeWeight;
        c.group.position.lerpVectors(c.basePos, c.explodePos, explodeWeight);
        c.group.position.y += hoverFloat;
        c.group.rotation.y = (reducedMotion ? 0 : time * 0.7 + idx) * explodeWeight * 0.55;
        curvePts.push(c.group.position.clone().add(new THREE.Vector3(0, idx % 2 === 0 ? 0.36 : -0.36, 0)));
      });

      // Update Glowing Connecting Water Tubes & Moving Droplets
      if (explodeWeight > 0.06) {
        if (Math.abs(explodeWeight - lastTubeExplode) > 0.015 || !tubeMesh) {
          lastTubeExplode = explodeWeight;
          if (tubeMesh) {
            rootGroup.remove(tubeMesh);
            tubeMesh.geometry.dispose();
          }
          const curve = new THREE.CatmullRomCurve3(curvePts);
          const geo = new THREE.TubeGeometry(curve, 36, 0.018, 10, false);
          tubeMesh = new THREE.Mesh(geo, tubeMat);
          rootGroup.add(tubeMesh);
        }
        tubeMat.opacity = explodeWeight * 0.65;
        const activeCurve = new THREE.CatmullRomCurve3(curvePts);
        flowOrbs.forEach((orb, idx) => {
          orb.visible = true;
          const u = ((time * 0.38 + idx / flowOrbs.length) % 1 + 1) % 1;
          orb.position.copy(activeCurve.getPointAt(u));
          orb.scale.setScalar(explodeWeight * (0.85 + Math.sin(time * 6 + idx) * 0.25));
        });
      } else {
        if (tubeMesh) {
          rootGroup.remove(tubeMesh);
          tubeMesh.geometry.dispose();
          tubeMesh = null;
        }
        flowOrbs.forEach((orb) => {
          orb.visible = false;
        });
      }

      // 3. Animate Continuous Pouring Water Stream & Bubbling Glass
      streamMesh.visible = pourWeight > 0.05;
      streamMat.opacity = pourWeight * (0.68 + Math.sin(time * 12) * 0.12);
      streamMesh.scale.x = 0.85 + Math.sin(time * 14) * 0.16;
      streamMesh.scale.z = 0.85 + Math.cos(time * 14) * 0.16;

      const waterFill = 0.62 + Math.sin(time * 0.8) * 0.05;
      innerWater.scale.y = waterFill / 0.62;
      innerSurface.position.y = 0.102 + Math.sin(time * 6) * 0.006;

      glassBubbles.forEach((b) => {
        const cy = (((time * b.speed + b.phase) % 0.3) - 0.2);
        b.mesh.position.y = cy;
        b.mesh.position.x += Math.sin(time * 4 + b.phase) * 0.0005;
      });

      // 4. Pulse Floor Concentric Cyan Halo Rings
      haloRings.forEach((ring, r) => {
        const wave = ((time * 0.35 + r * 0.33) % 1);
        const s = 0.88 + wave * 0.28;
        ring.scale.setScalar(s);
        (ring.material as THREE.MeshBasicMaterial).opacity = (1 - wave) * 0.45;
      });

      // 5. Drift Floating 3D Water Mist Particles
      if (!reducedMotion) {
        const posAttr = pGeo.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < particleCount; i++) {
          const seed = pSeeds[i];
          const ny = ((seed.by + time * seed.speed + 2.6) % 5.2) - 2.6;
          posAttr.setY(i, ny);
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (tubeMesh) {
        tubeMesh.geometry.dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [progressRef, reducedMotion]);

  return (
    <div
      ref={containerRef}
      onPointerDown={(e) => {
        dragRef.current.dragging = true;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        dragRef.current.hoverX = (e.clientX - r.left) / Math.max(r.width, 1) - 0.5;
        dragRef.current.hoverY = (e.clientY - r.top) / Math.max(r.height, 1) - 0.5;
        if (!dragRef.current.dragging) return;
        const dx = e.clientX - dragRef.current.lastX;
        const dy = e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
        dragRef.current.targetYaw += dx * 0.008;
        dragRef.current.targetPitch = Math.min(Math.max(dragRef.current.targetPitch + dy * 0.005, -0.35), 0.35);
      }}
      onPointerUp={() => {
        dragRef.current.dragging = false;
      }}
      onPointerLeave={() => {
        dragRef.current.dragging = false;
        dragRef.current.hoverX = 0;
        dragRef.current.hoverY = 0;
      }}
      className="h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      aria-label="Interactive 3D water purifier model — drag to rotate"
    />
  );
}
