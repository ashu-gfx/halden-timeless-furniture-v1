import * as THREE from 'three';
import type { ModelType } from '../data/catalog';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

export function createWoodTexture(baseHex: string, maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const baseColor = new THREE.Color(baseHex);
  const darkColor = baseColor.clone().multiplyScalar(0.76).getStyle();
  const lightColor = baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.12).getStyle();

  for (let i = 0; i < 90; i++) {
    const y = (i / 90) * 256;
    ctx.strokeStyle = i % 3 === 0 ? lightColor : darkColor;
    ctx.globalAlpha = 0.08 + (i % 5) * 0.025;
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 256; x += 32) {
      const wave = Math.sin(x * 0.03 + i * 0.6) * 2.5;
      ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createBoucleTexture(baseHex: string, maxAnisotropy = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const base = new THREE.Color(baseHex);
  const darker = base.clone().multiplyScalar(0.84).getStyle();
  const lighter = base.clone().lerp(new THREE.Color('#ffffff'), 0.2).getStyle();

  // Deterministic weave dots so it looks tactile and organic
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 0.7 + rand() * 1.4;
    ctx.fillStyle = i % 2 === 0 ? darker : lighter;
    ctx.globalAlpha = 0.14 + rand() * 0.16;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createContactShadowPlane(radius = 1.15, opacity = 0.38): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, `rgba(20, 16, 12, ${opacity})`);
  grad.addColorStop(0.55, `rgba(20, 16, 12, ${opacity * 0.42})`);
  grad.addColorStop(1, 'rgba(20, 16, 12, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.004;
  return mesh;
}

export interface FurnitureBuildOptions {
  primaryHex?: string;
  frameHex?: string;
  maxAnisotropy?: number;
}

function registerExplode(obj: THREE.Object3D, x: number, y: number, z: number) {
  obj.userData.basePos = obj.position.clone();
  obj.userData.explodeOffset = new THREE.Vector3(x, y, z);
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

function createRoundedBox(w: number, h: number, d: number, r = 0.04): THREE.ExtrudeGeometry {
  const hw = w / 2 - r;
  const hd = d / 2 - r;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - r);
  shape.lineTo(hw, -hd - r);
  shape.quadraticCurveTo(hw + r, -hd - r, hw + r, -hd);
  shape.lineTo(hw + r, hd);
  shape.quadraticCurveTo(hw + r, hd + r, hw, hd + r);
  shape.lineTo(-hw, hd + r);
  shape.quadraticCurveTo(-hw - r, hd + r, -hw - r, hd);
  shape.lineTo(-hw - r, -hd);
  shape.quadraticCurveTo(-hw - r, -hd - r, -hw, -hd - r);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, h - r * 2),
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

export function buildFurnitureGroup(
  type: ModelType,
  opts: FurnitureBuildOptions = {}
): { group: THREE.Group; disposables: Array<{ dispose: () => void }> } {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const aniso = opts.maxAnisotropy ?? 4;

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const defaultColors: Record<ModelType, { p: string; f: string }> = {
    'lounge-chair': { p: '#EAE3D5', f: '#6D4B34' },
    'dining-table': { p: '#5A4332', f: '#423022' },
    sofa: { p: '#B30D17', f: '#5A3D29' },
    sideboard: { p: '#523B2B', f: '#C3A35B' },
    'dining-chair': { p: '#1F1D1B', f: '#171514' },
    'swivel-chair': { p: '#EDE7DB', f: '#473224' },
    'tubular-chair': { p: '#BA0A14', f: '#A30811' },
    'red-sculpt-chair': { p: '#C40A14', f: '#181615' },
    'tufted-armchair': { p: '#5B7C8D', f: '#4A3324' },
    'cognac-egg-chair': { p: '#B54E2A', f: '#B5B8BC' },
    'pendant-lamp': { p: '#EAE4D8', f: '#1D1B1A' },
    'table-lamp': { p: '#BD0D17', f: '#8D0A12' },
  };

  const pHex = opts.primaryHex ?? defaultColors[type].p;
  const fHex = opts.frameHex ?? defaultColors[type].f;

  const woodTex = track(createWoodTexture(fHex, aniso));
  const fabricTex = track(createBoucleTexture(pHex, aniso));

  const woodMat = track(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ffffff'),
      map: woodTex,
      roughness: 0.52,
      metalness: 0.04,
    })
  );

  const fabricMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: fabricTex,
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.45,
      sheenRoughness: 0.78,
      sheenColor: new THREE.Color(pHex).lerp(new THREE.Color('#ffffff'), 0.25),
    })
  );

  const brassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(fHex.startsWith('#C') || fHex.startsWith('#B5B') ? fHex : '#C5A45C'),
      roughness: 0.24,
      metalness: 0.92,
      anisotropy: 0.6,
    })
  );

  const lacquerMat = track(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(pHex),
      roughness: 0.16,
      metalness: 0.05,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    })
  );

  if (type === 'lounge-chair') {
    const legGeo = track(new THREE.CylinderGeometry(0.026, 0.018, 0.46, 16));
    const legOffsets: Array<[number, number, number, number]> = [
      [-0.33, 0.22, 0.28, -0.14],
      [0.33, 0.22, 0.28, -0.14],
      [-0.33, 0.21, -0.28, 0.22],
      [0.33, 0.21, -0.28, 0.22],
    ];
    legOffsets.forEach(([x, y, z, rx], i) => {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(x, y, z);
      leg.rotation.x = rx;
      registerExplode(leg, x * 0.35, -0.08, z * 0.35);
      leg.name = `leg-${i}`;
      group.add(leg);
    });

    const railGeo = track(new THREE.BoxGeometry(0.04, 0.045, 0.64));
    [-0.33, 0.33].forEach((x) => {
      const rail = new THREE.Mesh(railGeo, woodMat);
      rail.position.set(x, 0.34, 0);
      rail.rotation.x = 0.08;
      registerExplode(rail, x * 0.4, 0.02, 0);
      group.add(rail);
    });

    const armGeo = track(createRoundedBox(0.055, 0.032, 0.66, 0.012));
    [-0.33, 0.33].forEach((x) => {
      const arm = new THREE.Mesh(armGeo, woodMat);
      arm.position.set(x, 0.56, 0.01);
      registerExplode(arm, x * 0.5, 0.14, 0);
      group.add(arm);
    });

    const seatGeo = track(createRoundedBox(0.62, 0.15, 0.62, 0.045));
    const seat = new THREE.Mesh(seatGeo, fabricMat);
    seat.position.set(0, 0.41, 0.04);
    seat.rotation.x = -0.08;
    registerExplode(seat, 0, 0.24, 0.12);
    group.add(seat);

    const backGeo = track(createRoundedBox(0.61, 0.46, 0.14, 0.045));
    const back = new THREE.Mesh(backGeo, fabricMat);
    back.position.set(0, 0.66, -0.22);
    back.rotation.x = -0.24;
    registerExplode(back, 0, 0.3, -0.26);
    group.add(back);
  } else if (type === 'dining-table') {
    const topGeo = track(createRoundedBox(1.85, 0.055, 0.92, 0.024));
    const top = new THREE.Mesh(topGeo, woodMat);
    top.position.set(0, 0.72, 0);
    registerExplode(top, 0, 0.32, 0);
    group.add(top);

    const pillarGeo = track(new THREE.CylinderGeometry(0.15, 0.15, 0.69, 28));
    const fluteGeo = track(new THREE.BoxGeometry(0.02, 0.68, 0.02));
    [-0.56, 0.56].forEach((px) => {
      const pillarGroup = new THREE.Group();
      pillarGroup.position.set(px, 0.345, 0);
      const core = new THREE.Mesh(pillarGeo, woodMat);
      pillarGroup.add(core);
      for (let f = 0; f < 16; f++) {
        const ang = (f / 16) * Math.PI * 2;
        const slat = new THREE.Mesh(fluteGeo, woodMat);
        slat.position.set(Math.cos(ang) * 0.152, 0, Math.sin(ang) * 0.152);
        slat.rotation.y = -ang;
        pillarGroup.add(slat);
      }
      registerExplode(pillarGroup, px * 0.35, -0.08, 0);
      group.add(pillarGroup);
    });

    const bowlPoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.07, 0),
      new THREE.Vector2(0.11, 0.04),
      new THREE.Vector2(0.125, 0.085),
      new THREE.Vector2(0.112, 0.085),
      new THREE.Vector2(0.09, 0.045),
      new THREE.Vector2(0, 0.025),
    ];
    const bowlGeo = track(new THREE.LatheGeometry(bowlPoints, 28));
    const bowlMat = track(
      new THREE.MeshStandardMaterial({ color: '#1b1a19', roughness: 0.4, metalness: 0.08 })
    );
    const bowl = new THREE.Mesh(bowlGeo, bowlMat);
    bowl.position.set(0.28, 0.75, 0.05);
    registerExplode(bowl, 0, 0.52, 0);
    group.add(bowl);
  } else if (type === 'sofa') {
    const legGeo = track(new THREE.CylinderGeometry(0.028, 0.016, 0.21, 16));
    [
      [-0.78, 0.105, 0.34],
      [0.78, 0.105, 0.34],
      [-0.78, 0.105, -0.34],
      [0.78, 0.105, -0.34],
    ].forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(x, y, z);
      registerExplode(leg, x * 0.2, -0.1, z * 0.25);
      group.add(leg);
    });

    const deckGeo = track(createRoundedBox(1.72, 0.06, 0.82, 0.018));
    const deck = new THREE.Mesh(deckGeo, woodMat);
    deck.position.set(0, 0.23, 0);
    registerExplode(deck, 0, -0.02, 0);
    group.add(deck);

    const sideFrameGeo = track(createRoundedBox(0.05, 0.4, 0.8, 0.015));
    [-0.84, 0.84].forEach((x) => {
      const frame = new THREE.Mesh(sideFrameGeo, woodMat);
      frame.position.set(x, 0.42, 0);
      registerExplode(frame, x * 0.35, 0.1, 0);
      group.add(frame);
    });

    const cushionGeo = track(createRoundedBox(0.79, 0.15, 0.74, 0.045));
    [-0.41, 0.41].forEach((x) => {
      const c = new THREE.Mesh(cushionGeo, fabricMat);
      c.position.set(x, 0.33, 0.04);
      registerExplode(c, x * 0.18, 0.22, 0.14);
      group.add(c);
    });

    const backGeo = track(createRoundedBox(0.78, 0.42, 0.16, 0.045));
    [-0.41, 0.41].forEach((x) => {
      const b = new THREE.Mesh(backGeo, fabricMat);
      b.position.set(x, 0.56, -0.27);
      b.rotation.x = -0.16;
      registerExplode(b, x * 0.18, 0.28, -0.24);
      group.add(b);
    });
  } else if (type === 'sideboard') {
    const legGeo = track(new THREE.CylinderGeometry(0.014, 0.011, 0.22, 16));
    [
      [-0.82, 0.11, 0.17],
      [0.82, 0.11, 0.17],
      [-0.82, 0.11, -0.17],
      [0.82, 0.11, -0.17],
    ].forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(legGeo, brassMat);
      leg.position.set(x, y, z);
      registerExplode(leg, x * 0.2, -0.12, z * 0.3);
      group.add(leg);
    });

    const stretcherGeo = track(new THREE.BoxGeometry(1.66, 0.018, 0.018));
    [-0.17, 0.17].forEach((z) => {
      const s = new THREE.Mesh(stretcherGeo, brassMat);
      s.position.set(0, 0.21, z);
      registerExplode(s, 0, -0.06, z * 0.3);
      group.add(s);
    });

    const bodyGeo = track(createRoundedBox(1.82, 0.48, 0.44, 0.012));
    const body = new THREE.Mesh(bodyGeo, woodMat);
    body.position.set(0, 0.46, 0);
    registerExplode(body, 0, 0.12, 0);
    group.add(body);

    const slatGeo = track(new THREE.BoxGeometry(0.022, 0.44, 0.018));
    const slatGroup = new THREE.Group();
    for (let i = -18; i <= 18; i++) {
      const slat = new THREE.Mesh(slatGeo, woodMat);
      slat.position.set(i * 0.048, 0.46, 0.226);
      slatGroup.add(slat);
    }
    registerExplode(slatGroup, 0, 0.14, 0.25);
    group.add(slatGroup);

    const vasePoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.055, 0),
      new THREE.Vector2(0.09, 0.09),
      new THREE.Vector2(0.075, 0.17),
      new THREE.Vector2(0.032, 0.22),
      new THREE.Vector2(0.038, 0.25),
      new THREE.Vector2(0.026, 0.25),
    ];
    const vaseGeo = track(new THREE.LatheGeometry(vasePoints, 24));
    const vaseMat = track(new THREE.MeshStandardMaterial({ color: '#1b1a18', roughness: 0.55 }));
    const vase = new THREE.Mesh(vaseGeo, vaseMat);
    vase.position.set(0.45, 0.7, 0);
    registerExplode(vase, 0, 0.4, 0);
    group.add(vase);
  } else if (type === 'dining-chair') {
    const legGeo = track(new THREE.CylinderGeometry(0.018, 0.013, 0.45, 14));
    [
      [-0.2, 0.225, 0.2],
      [0.2, 0.225, 0.2],
      [-0.21, 0.225, -0.21],
      [0.21, 0.225, -0.21],
    ].forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(x, y, z);
      registerExplode(leg, x * 0.35, -0.1, z * 0.35);
      group.add(leg);
    });

    const seatGeo = track(createRoundedBox(0.46, 0.038, 0.44, 0.014));
    const seat = new THREE.Mesh(seatGeo, woodMat);
    seat.position.set(0, 0.45, 0);
    registerExplode(seat, 0, 0.12, 0);
    group.add(seat);

    const backCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.22, 0.46, -0.2),
      new THREE.Vector3(-0.23, 0.72, -0.22),
      new THREE.Vector3(0, 0.78, -0.25),
      new THREE.Vector3(0.23, 0.72, -0.22),
      new THREE.Vector3(0.22, 0.46, -0.2),
    ]);
    const backGeo = track(new THREE.TubeGeometry(backCurve, 28, 0.022, 12, false));
    const backRail = new THREE.Mesh(backGeo, woodMat);
    registerExplode(backRail, 0, 0.26, -0.18);
    group.add(backRail);

    const splatGeo = track(new THREE.BoxGeometry(0.045, 0.28, 0.014));
    [-0.08, 0.08].forEach((x) => {
      const splat = new THREE.Mesh(splatGeo, woodMat);
      splat.position.set(x, 0.61, -0.23);
      splat.rotation.x = -0.08;
      registerExplode(splat, x * 0.3, 0.2, -0.14);
      group.add(splat);
    });
  } else if (type === 'swivel-chair') {
    const plinthGeo = track(new THREE.CylinderGeometry(0.29, 0.31, 0.07, 36));
    const plinth = new THREE.Mesh(plinthGeo, woodMat);
    plinth.position.set(0, 0.035, 0);
    registerExplode(plinth, 0, -0.14, 0);
    group.add(plinth);

    const baseSeatGeo = track(new THREE.CylinderGeometry(0.35, 0.33, 0.34, 36));
    const baseSeat = new THREE.Mesh(baseSeatGeo, fabricMat);
    baseSeat.position.set(0, 0.24, 0);
    registerExplode(baseSeat, 0, 0.08, 0.05);
    group.add(baseSeat);

    const shellGeo = track(new THREE.CylinderGeometry(0.37, 0.36, 0.42, 36, 1, false, Math.PI * 0.65, Math.PI * 1.7));
    const shell = new THREE.Mesh(shellGeo, fabricMat);
    shell.position.set(0, 0.54, 0);
    shell.rotation.y = Math.PI;
    registerExplode(shell, 0, 0.28, -0.18);
    group.add(shell);

    const rimGeo = track(new THREE.TorusGeometry(0.365, 0.055, 16, 36, Math.PI * 1.45));
    const rim = new THREE.Mesh(rimGeo, fabricMat);
    rim.rotation.x = Math.PI / 2;
    rim.rotation.z = -Math.PI * 0.22;
    rim.position.set(0, 0.74, 0);
    registerExplode(rim, 0, 0.38, -0.18);
    group.add(rim);
  } else if (type === 'tubular-chair' || type === 'red-sculpt-chair') {
    const mat = type === 'tubular-chair' ? lacquerMat : fabricMat;
    const legMat = type === 'tubular-chair' ? lacquerMat : woodMat;

    if (type === 'tubular-chair') {
      const legGeo = track(new THREE.CylinderGeometry(0.042, 0.042, 0.7, 24));
      [
        [-0.22, 0.35, 0.2],
        [0.22, 0.35, 0.2],
        [-0.22, 0.35, -0.2],
        [0.22, 0.35, -0.2],
      ].forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(x, y, z);
        registerExplode(leg, x * 0.4, -0.1, z * 0.4);
        group.add(leg);
      });
      const seatGeo = track(createRoundedBox(0.46, 0.05, 0.44, 0.02));
      const seat = new THREE.Mesh(seatGeo, mat);
      seat.position.set(0, 0.44, 0);
      registerExplode(seat, 0, 0.14, 0.1);
      group.add(seat);

      const backArc = track(new THREE.TorusGeometry(0.24, 0.045, 16, 32, Math.PI * 1.12));
      const back = new THREE.Mesh(backArc, mat);
      back.rotation.x = Math.PI / 2;
      back.rotation.z = -Math.PI * 0.06;
      back.position.set(0, 0.68, -0.02);
      registerExplode(back, 0, 0.32, -0.16);
      group.add(back);
    } else {
      // Sculptural asymmetrical red lounge chair (Hero 2026)
      const legGeo = track(new THREE.CylinderGeometry(0.022, 0.014, 0.22, 16));
      [
        [-0.28, 0.11, 0.24],
        [0.28, 0.11, 0.24],
        [-0.28, 0.11, -0.24],
        [0.28, 0.11, -0.24],
      ].forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(legGeo, legMat);
        leg.position.set(x, y, z);
        registerExplode(leg, x * 0.3, -0.1, z * 0.3);
        group.add(leg);
      });

      const poufGeo = track(new THREE.SphereGeometry(0.36, 32, 24));
      const pouf = new THREE.Mesh(poufGeo, mat);
      pouf.scale.set(1.12, 0.56, 1.04);
      pouf.position.set(0, 0.32, 0.06);
      registerExplode(pouf, 0, 0.14, 0.1);
      group.add(pouf);

      const lobeGeo = track(new THREE.SphereGeometry(0.33, 32, 24));
      const lobe = new THREE.Mesh(lobeGeo, mat);
      lobe.scale.set(1.08, 1.18, 0.62);
      lobe.position.set(0.04, 0.62, -0.2);
      lobe.rotation.z = -0.14;
      lobe.rotation.x = -0.15;
      registerExplode(lobe, 0, 0.32, -0.2);
      group.add(lobe);
    }
  } else if (type === 'tufted-armchair') {
    const legGeo = track(new THREE.CylinderGeometry(0.022, 0.012, 0.22, 14));
    [
      [-0.28, 0.11, 0.25],
      [0.28, 0.11, 0.25],
      [-0.28, 0.11, -0.25],
      [0.28, 0.11, -0.25],
    ].forEach(([x, y, z]) => {
      const leg = new THREE.Mesh(legGeo, woodMat);
      leg.position.set(x, y, z);
      registerExplode(leg, x * 0.3, -0.1, z * 0.3);
      group.add(leg);
    });

    const baseGeo = track(createRoundedBox(0.68, 0.22, 0.66, 0.05));
    const base = new THREE.Mesh(baseGeo, fabricMat);
    base.position.set(0, 0.31, 0.02);
    registerExplode(base, 0, 0.1, 0.06);
    group.add(base);

    const armGeo = track(createRoundedBox(0.14, 0.36, 0.64, 0.055));
    [-0.3, 0.3].forEach((x) => {
      const arm = new THREE.Mesh(armGeo, fabricMat);
      arm.position.set(x, 0.49, 0);
      registerExplode(arm, x * 0.5, 0.15, 0);
      group.add(arm);
    });

    const backGeo = track(createRoundedBox(0.68, 0.52, 0.18, 0.06));
    const back = new THREE.Mesh(backGeo, fabricMat);
    back.position.set(0, 0.62, -0.24);
    back.rotation.x = -0.12;
    registerExplode(back, 0, 0.26, -0.22);
    group.add(back);
  } else if (type === 'cognac-egg-chair') {
    const leatherMat = track(
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(pHex),
        roughness: 0.36,
        metalness: 0.04,
        clearcoat: 0.25,
        clearcoatRoughness: 0.4,
      })
    );
    const footGeo = track(new THREE.CylinderGeometry(0.018, 0.012, 0.26, 12));
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const foot = new THREE.Mesh(footGeo, brassMat);
      foot.position.set(Math.cos(ang) * 0.16, 0.06, Math.sin(ang) * 0.16);
      foot.rotation.z = Math.cos(ang) * 1.15;
      foot.rotation.x = -Math.sin(ang) * 1.15;
      group.add(foot);
    }
    const stemGeo = track(new THREE.CylinderGeometry(0.028, 0.032, 0.28, 16));
    const stem = new THREE.Mesh(stemGeo, brassMat);
    stem.position.set(0, 0.2, 0);
    group.add(stem);

    const shellGeo = track(new THREE.SphereGeometry(0.38, 32, 24));
    const shell = new THREE.Mesh(shellGeo, leatherMat);
    shell.scale.set(1.05, 0.62, 1.0);
    shell.position.set(0, 0.42, 0.04);
    group.add(shell);

    const hoodGeo = track(new THREE.SphereGeometry(0.37, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.65));
    const hood = new THREE.Mesh(hoodGeo, leatherMat);
    hood.scale.set(1.02, 1.35, 0.68);
    hood.position.set(0, 0.68, -0.14);
    hood.rotation.x = -0.22;
    group.add(hood);
  } else if (type === 'pendant-lamp') {
    const cordGeo = track(new THREE.CylinderGeometry(0.008, 0.008, 0.45, 12));
    const cord = new THREE.Mesh(cordGeo, woodMat);
    cord.position.set(0, 0.72, 0);
    group.add(cord);

    const shadePoints = [
      new THREE.Vector2(0.05, 0.26),
      new THREE.Vector2(0.12, 0.18),
      new THREE.Vector2(0.42, 0.06),
      new THREE.Vector2(0.46, 0.02),
      new THREE.Vector2(0.05, 0.02),
    ];
    const shadeGeo = track(new THREE.LatheGeometry(shadePoints, 36));
    const shade = new THREE.Mesh(shadeGeo, lacquerMat);
    shade.position.set(0, 0.34, 0);
    group.add(shade);
  } else {
    // table-lamp
    const baseGeo = track(new THREE.CylinderGeometry(0.11, 0.13, 0.34, 28));
    const base = new THREE.Mesh(baseGeo, lacquerMat);
    base.position.set(0, 0.17, 0);
    group.add(base);

    const domeGeo = track(new THREE.SphereGeometry(0.28, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52));
    const dome = new THREE.Mesh(domeGeo, lacquerMat);
    dome.position.set(0, 0.32, 0);
    group.add(dome);
  }

  return { group, disposables };
}
