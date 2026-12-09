import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/**
 * Hero 3D scene: dark emerald glass shards drift across the hero, fly together and
 * become a chrome DNA double helix (two ribbons + gold rungs) wound into a knot.
 * The sculpture turns for a while, breaks back into shards and reassembles - forever.
 *
 * Timeline of one loop (LOOP seconds), lt = time within the loop:
 *   0.0 → 1.2   shards drift in the scattered field
 *   1.2 → 3.0   shards fly to points along the knot; the ribbons draw themselves
 *               behind them, so each shard "becomes" part of the sculpture
 *   3.0 → 11.2  the finished sculpture turns, with a light pulse on completion
 *  11.2 → 12.6  the ribbons un-draw from the far end and shards burst back out
 *  12.6 → 14.0  shards drift back to where the loop began (seamless repeat)
 *
 * Loaded lazily from the hero component, so it never blocks first paint or SSR.
 */

export const LOOP = 14;

const c01 = (x: number) => Math.min(1, Math.max(0, x));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

export type SculptureOptions = { lowPower: boolean };

export type Sculpture = {
  /** Draw one frame at time `t` seconds since the scene started. */
  frame(t: number): void;
  /** Canvas size in CSS px. */
  resize(width: number, height: number): void;
  /** Where the sculpture sits: centre and diameter in CSS px, relative to the canvas. */
  setAnchor(cx: number, cy: number, size: number): void;
  /** Pointer position in -1..1 across the hero, for a gentle parallax. */
  setPointer(x: number, y: number): void;
  dispose(): void;
};

/** A (2,3) torus knot - the path the DNA is wound along. Radius ≈ 1.5. */
class KnotCurve extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }

  override getPoint(t: number, target = new THREE.Vector3()) {
    const phi = t * Math.PI * 2;
    const r = Math.cos(3 * phi) + 2.2;
    return target.set(
      r * Math.cos(2 * phi) * 0.5,
      r * Math.sin(2 * phi) * 0.5,
      -Math.sin(3 * phi) * 0.55,
    );
  }
}

export function createSculpture(canvas: HTMLCanvasElement, opts: SculptureOptions): Sculpture {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: !opts.lowPower,
    powerPreference: "high-performance",
  });
  // Resolution is the main cost: the canvas covers the whole hero. Start modest and
  // step down further if the device can't hold ~50fps (see adaptQuality).
  const MIN_RATIO = opts.lowPower ? 0.75 : 1;
  let ratio = Math.min(window.devicePixelRatio || 1, opts.lowPower ? 1 : 1.5);
  renderer.setPixelRatio(ratio);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Brand-tinted lights for coloured highlights on the chrome.
  const gold = new THREE.PointLight(0xd8bd83, 40, 30);
  gold.position.set(4, 3, 4);
  const emerald = new THREE.PointLight(0x34d399, 30, 30);
  emerald.position.set(-4, -2, 3);
  scene.add(gold, emerald, new THREE.AmbientLight(0xffffff, 0.15));

  // ---------------------------------------------------------------- sculpture
  const rig = new THREE.Group();
  scene.add(rig);
  const spinner = new THREE.Group();
  rig.add(spinner);

  const curve = new KnotCurve();
  const SEG = opts.lowPower ? 300 : 480;
  const frames = curve.computeFrenetFrames(SEG, true);
  const pts = curve.getSpacedPoints(SEG);
  const HELIX_R = 0.26;
  const TURNS = 14;
  const WIDTH = 0.11;

  /** Point on DNA strand `phase` at index i, plus its outward direction. */
  const strandAt = (i: number, phase: number) => {
    const n = frames.normals[i]!;
    const b = frames.binormals[i]!;
    const a = (i / SEG) * Math.PI * 2 * TURNS + phase;
    const radial = n
      .clone()
      .multiplyScalar(Math.cos(a))
      .add(b.clone().multiplyScalar(Math.sin(a)));
    const side = n
      .clone()
      .multiplyScalar(-Math.sin(a))
      .add(b.clone().multiplyScalar(Math.cos(a)));
    const center = pts[i]!.clone().add(radial.clone().multiplyScalar(HELIX_R));
    return { center, radial, side };
  };

  const chrome = new THREE.MeshStandardMaterial({
    color: 0xeae6dc,
    metalness: 1,
    roughness: 0.09,
    envMapIntensity: 1.5,
    side: THREE.DoubleSide,
  });
  const goldChrome = new THREE.MeshStandardMaterial({
    color: 0xd8bd83,
    metalness: 1,
    roughness: 0.18,
    envMapIntensity: 1.3,
  });

  // Two flat ribbons (the DNA backbones), each a triangle strip along the knot.
  const ribbons: THREE.Mesh[] = [];
  for (const phase of [0, Math.PI]) {
    const pos: number[] = [];
    const nor: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= SEG; i++) {
      const { center, radial, side } = strandAt(i, phase);
      const half = side.multiplyScalar(WIDTH / 2);
      const p0 = center.clone().add(half);
      const p1 = center.clone().sub(half);
      pos.push(p0.x, p0.y, p0.z, p1.x, p1.y, p1.z);
      nor.push(radial.x, radial.y, radial.z, radial.x, radial.y, radial.z);
      if (i < SEG) {
        const k = i * 2;
        idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    g.setIndex(idx);
    const m = new THREE.Mesh(g, chrome);
    spinner.add(m);
    ribbons.push(m);
  }
  const RIBBON_INDEX_COUNT = SEG * 6;

  // Gold rungs (base pairs) between the two backbones.
  const RUNGS = opts.lowPower ? 60 : 100;
  const rungGeo = new THREE.CylinderGeometry(0.018, 0.018, 1, 6, 1);
  const rungs = new THREE.InstancedMesh(rungGeo, goldChrome, RUNGS);
  const rungData: { m: THREE.Matrix4; u: number }[] = [];
  {
    const up = new THREE.Vector3(0, 1, 0);
    for (let r = 0; r < RUNGS; r++) {
      const i = Math.round(((r + 0.5) / RUNGS) * SEG);
      const a = strandAt(i, 0).center;
      const b = strandAt(i, Math.PI).center;
      const mid = a.clone().add(b).multiplyScalar(0.5);
      const dir = b.clone().sub(a);
      const len = dir.length();
      const q = new THREE.Quaternion().setFromUnitVectors(up, dir.normalize());
      const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, len, 1));
      rungData.push({ m, u: i / SEG });
    }
  }
  spinner.add(rungs);

  // Soft glow behind the sculpture (additive sprite).
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, "rgba(255,248,230,0.55)");
    grad.addColorStop(0.35, "rgba(52,211,153,0.18)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      transparent: true,
    }),
  );
  glow.scale.setScalar(6);
  glow.position.z = -1.2;
  rig.add(glow);

  // ------------------------------------------------------------------- shards
  const SHARDS = opts.lowPower ? 90 : 190;
  const shardGeo = (() => {
    const s = new THREE.Shape();
    s.moveTo(0, 0.5);
    s.lineTo(0.42, -0.36);
    s.lineTo(-0.3, -0.5);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
    g.center();
    return g;
  })();
  const glass = new THREE.MeshStandardMaterial({
    color: 0xffffff, // tinted per shard via instance colours
    metalness: 0.9,
    roughness: 0.12,
    envMapIntensity: 1.6,
    emissive: 0x062a20,
    emissiveIntensity: 0.25,
  });
  const shards = new THREE.InstancedMesh(shardGeo, glass, SHARDS);
  shards.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(shards);

  let seed = 5;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  type Shard = {
    u: number; // where along the knot it lands (0..1)
    target: THREE.Vector3; // landing point, sculpture-local
    home: THREE.Vector3; // scattered position, normalised -1..1 across the view
    axis: THREE.Vector3;
    spin: number;
    rot0: number;
    size: number;
    drift: number;
  };
  const shardData: Shard[] = Array.from({ length: SHARDS }, () => {
    const u = rnd();
    const i = Math.min(SEG, Math.round(u * SEG));
    const target = strandAt(i, rnd() < 0.5 ? 0 : Math.PI).center;
    return {
      u,
      target,
      home: new THREE.Vector3(rnd() * 2.2 - 1.1, rnd() * 2.2 - 1.1, rnd() * 6 - 4),
      axis: new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(),
      spin: 0.3 + rnd() * 1.2,
      rot0: rnd() * Math.PI * 2,
      size: 0.08 + rnd() * rnd() * 0.42,
      drift: rnd() * Math.PI * 2,
    };
  });
  // Most shards are dark emerald glass; a few catch the light in gold or ivory.
  {
    const dark = new THREE.Color(0x0f2a22);
    const goldC = new THREE.Color(0xd8bd83);
    const ivory = new THREE.Color(0xf2ede0);
    for (let i = 0; i < SHARDS; i++) {
      const r = rnd();
      shards.setColorAt(i, r < 0.14 ? goldC : r < 0.22 ? ivory : dark);
    }
    if (shards.instanceColor) shards.instanceColor.needsUpdate = true;
  }

  // ------------------------------------------------------------------ layout
  let width = 1;
  let height = 1;
  let viewW = 1; // world-units visible across, at z = 0
  let viewH = 1;
  let pointerX = 0;
  let pointerY = 0;
  let px = 0;
  let py = 0;

  const resize = (w: number, h: number) => {
    width = Math.max(1, w);
    height = Math.max(1, h);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    viewH = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    viewW = viewH * camera.aspect;
  };

  const setAnchor = (cx: number, cy: number, size: number) => {
    rig.position.set((cx / width - 0.5) * viewW, -(cy / height - 0.5) * viewH, 0);
    // The knot (with its helix) spans ≈ 3.6 units; leave a little margin.
    rig.scale.setScalar(((size / height) * viewH) / 4.1);
  };

  // ------------------------------------------------------------------- frame
  const tmpM = new THREE.Matrix4();
  const tmpQ = new THREE.Quaternion();
  const tmpS = new THREE.Vector3();
  const tmpP = new THREE.Vector3();
  const tmpH = new THREE.Vector3();
  const tmpT = new THREE.Vector3();
  const zero = new THREE.Matrix4().makeScale(0, 0, 0);

  // Adaptive quality: average the real frame interval; if it stays above ~20ms,
  // (under ~40fps), drop the resolution a step (never below MIN_RATIO).
  let lastNow = 0;
  let frameCount = 0;
  let acc = 0;
  let samples = 0;
  const adaptQuality = () => {
    const now = performance.now();
    const dt = lastNow ? now - lastNow : 0;
    lastNow = now;
    frameCount++;
    if (frameCount < 40 || dt <= 0 || dt > 120) return; // skip warm-up and paused gaps
    acc += dt;
    samples++;
    if (samples < 45) return;
    const avg = acc / samples;
    acc = 0;
    samples = 0;
    if (avg > 24 && ratio > MIN_RATIO) {
      ratio = Math.max(MIN_RATIO, ratio - 0.25);
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
    }
  };

  const frame = (t: number) => {
    adaptQuality();
    const lt = t % LOOP;

    // Build / un-build front along the knot.
    const build = c01((lt - 1.2) / 1.8);
    const unbuild = c01((lt - 11.2) / 1.4);
    const front = build * (1 - unbuild);

    // Gentle parallax toward the pointer and a slow turn.
    px += (pointerX - px) * 0.05;
    py += (pointerY - py) * 0.05;
    spinner.rotation.set(0.35 + py * 0.25 + Math.sin(t * 0.4) * 0.08, t * 0.32 + px * 0.4, 0);

    // Light pulse when the sculpture completes.
    const pulse = Math.max(0, 1 - Math.abs(lt - 3.1) / 0.6);
    chrome.envMapIntensity = 1.5 + pulse * 1.6;
    glow.material.opacity = (0.55 + pulse * 0.6) * (0.25 + front * 0.75);
    glow.scale.setScalar(6 + pulse * 1.5);

    const drawn = Math.floor((front * RIBBON_INDEX_COUNT) / 6) * 6;
    for (const r of ribbons) r.geometry.setDrawRange(0, drawn);
    for (let r = 0; r < RUNGS; r++) {
      const d = rungData[r]!;
      rungs.setMatrixAt(r, d.u < front - 0.01 ? d.m : zero);
    }
    rungs.instanceMatrix.needsUpdate = true;

    spinner.updateMatrixWorld(true);
    for (let i = 0; i < SHARDS; i++) {
      const s = shardData[i]!;
      // Arrive just as the build front reaches this shard's spot; leave as it un-builds.
      const arrive = ease(c01((lt - 0.9 - s.u * 1.8) / 1.1));
      const leave = ease(c01((lt - 11.2 - (1 - s.u) * 1.4) / 1.3));
      const k = arrive * (1 - leave);

      tmpH.set(
        s.home.x * viewW * 0.55 + Math.sin(t * 0.3 + s.drift) * 0.25,
        s.home.y * viewH * 0.55 + Math.cos(t * 0.27 + s.drift) * 0.25,
        s.home.z,
      );
      tmpT.copy(s.target).applyMatrix4(spinner.matrixWorld);
      tmpP.lerpVectors(tmpH, tmpT, k);

      // Shrink into the ribbon on arrival.
      const vis = 1 - c01((k - 0.82) / 0.18);
      if (vis <= 0.001) {
        shards.setMatrixAt(i, zero);
        continue;
      }
      tmpQ.setFromAxisAngle(s.axis, s.rot0 + t * s.spin);
      tmpS.setScalar(s.size * vis * (1 - k * 0.5));
      tmpM.compose(tmpP, tmpQ, tmpS);
      shards.setMatrixAt(i, tmpM);
    }
    shards.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  };

  return {
    frame,
    resize,
    setAnchor,
    setPointer(x, y) {
      pointerX = x;
      pointerY = y;
    },
    dispose() {
      for (const r of ribbons) r.geometry.dispose();
      rungGeo.dispose();
      shardGeo.dispose();
      chrome.dispose();
      goldChrome.dispose();
      glass.dispose();
      glow.material.dispose();
      glowTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
