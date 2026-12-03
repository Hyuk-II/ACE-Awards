"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { recordEasterEgg } from "@/app/actions/easterEggActions";
import { armPoint, buildFireworks, buildSpiralTree, TREE_TOP } from "@/lib/spiralTreeParticles";
import {
  ACE_SEQUENCE,
  dailyEggStorageKey,
  hungLightsStorageKey,
  isDawnInSeoul,
  isLastDayInSeoul,
  LOGO_TAP_EVENT,
  LOGO_TAP_GAP_MS,
  LOGO_TAPS,
  nextAceProgress,
  requiredCelebratedStorageKey,
  STAR_COMBO_GAP_MS,
  STAR_COMBO_TAPS,
  tourDoneStorageKey,
  treeFillStorageKey,
  type EasterEggKind,
} from "@/lib/treeEasterEggs";
import { loadAceLogoPoints } from "./aceLogoPoints";
import { GIFT_FLOOR_Y, GIFT_STYLES, giftLayout, makeGiftBox } from "./giftBoxMeshes";
import { makeNightSky } from "./nightSkyEffects";
import { makeRadialTexture, makeStarGeometry } from "./sceneTextures";
import {
  FIREWORK_VERTEX,
  HUNG_LIGHT_VERTEX,
  POINT_FRAGMENT,
  TREE_VERTEX,
} from "./spiralTreeShaders";

// 메인 화면의 나선형 입자 트리 (three.js). 트리는 계속 천천히 돈다.
// 트리 아래 선물상자 하나가 국 하나, 맨 위 별이 군바리. 상자·별·이름표를 누르면
// onSelect(id, 튀어나올 자리). 빈 곳을 누르면 onSelect(null). 튀어나오는 이름표는 children으로 받아 위에 겹친다.
// 이스터에그 (DECISIONS.md 2026-12-03): 내가 쓴 만큼 밝아짐, 필수 완료 축하, 별 연타 불꽃,
// 국 순례, 내 빛 걸기, 새벽 접속, ACE 로고, 마지막 날. 터지면 recordEasterEgg로 기록한다 (/admin/eggs).
// 동작 줄이기 설정이면 움직이는 효과는 끄고 밝기·색·달만 반영한다. 보여주지 않은 것은 기록하지 않는다.

export type TreeItem = { id: number; label: string };
/** 이름표가 튀어나올 자리, 이름표 줄을 깔기 시작할 높이(선물상자 이름표 아래), 트리 화면 크기 (px, 트리 화면 왼쪽 위 기준) */
export type BurstOrigin = { x: number; y: number; rowsTop: number; width: number; height: number };

type Props = {
  gifts: TreeItem[];
  star: TreeItem | null;
  selectedId: number | null;
  onSelect: (id: number | null, origin: BurstOrigin | null) => void;
  /** 트리 위에 겹쳐 그릴 것 (튀어나온 이름표) */
  children?: React.ReactNode;
  /** 이름표 줄이 트리 화면 아래로 넘치는 만큼 아래 공간을 늘린다 (px) */
  extraBottom?: number;
  /** 트리 밝기 0~1 (treeFillForWrittenCount) */
  fill: number;
  /** 내가 쓴 문구 수 = 트리에 걸린 내 빛 수 */
  writtenCount: number;
  /** 필수 배정을 모두 썼으면 true. 보는 사람마다 한 번만 축하한다 */
  requiredDone: boolean;
  /** 모든 국을 한 번씩 열어봤으면 true. 보는 사람마다 한 번만 색 물결 */
  tourComplete: boolean;
  viewerId: number;
};

const ROTATE_SPEED = 0.22; // 초당 라디안 (한 바퀴 약 29초)
const STAR_Y = TREE_TOP + 0.32;
const CELEBRATE_SECONDS = 2.6;
const FIREWORK_SECONDS = 2.6;
const TOUR_SECONDS = 4.6;
const FLIGHT_SECONDS = 1.5;
const MORPH_IN = 1.1;
const MORPH_HOLD = 2.4;
const MORPH_OUT = 1.2;
const MAX_HUNG_LIGHTS = 64;

const easeOut = (x: number) => 1 - (1 - x) ** 3;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

/** 축하 흩어짐 곡선: 0.55초 동안 퍼지고, 0.25초 머문 뒤, 나머지 동안 모인다 */
function burstAt(t: number) {
  if (t < 0 || t > CELEBRATE_SECONDS) return 0;
  if (t < 0.55) return easeOut(t / 0.55);
  if (t < 0.8) return 1;
  return 1 - easeInOut((t - 0.8) / (CELEBRATE_SECONDS - 0.8));
}

/** 로고 변신 곡선: 모이고, 머물고, 돌아간다 */
function morphAt(t: number) {
  if (t < 0) return 0;
  if (t < MORPH_IN) return easeInOut(t / MORPH_IN);
  if (t < MORPH_IN + MORPH_HOLD) return 1;
  return Math.max(0, 1 - easeInOut((t - MORPH_IN - MORPH_HOLD) / MORPH_OUT));
}

/** 내 빛 i번째 자리 (트리 기준). 나선 3가닥에 고르게 흩는다 */
function hungLightPoint(i: number) {
  const t = 0.06 + ((i * 0.618034 + 0.13) % 1) * 0.82;
  return armPoint(t, ((i % 3) / 3) * Math.PI * 2 + 0.4, 0.1);
}

function readStoredNumber(key: string) {
  try {
    const v = Number(localStorage.getItem(key));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

/** 저장소에 표시가 없으면 표시하고 true (처음 한 번만) */
function markOnce(key: string) {
  try {
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, "1");
    return true;
  } catch {
    return false;
  }
}

/** 같은 색 문자열을 입자 색과 같은 방식(sRGB 값 그대로)으로 */
const rawColor = (hex: string) => new THREE.Color(hex).convertLinearToSRGB();

export function SpiralParticleTree({
  gifts,
  star,
  selectedId,
  onSelect,
  children,
  extraBottom = 0,
  fill,
  writtenCount,
  requiredDone,
  tourComplete,
  viewerId,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef(new Map<number, HTMLButtonElement>());
  const onSelectRef = useRef(onSelect);
  const hoverIdRef = useRef<number | null>(null);
  const selectedRef = useRef(selectedId);
  const fillTargetRef = useRef(fill);
  const writtenRef = useRef(writtenCount);
  /** 장면을 만드는 effect가 채우는 함수들 */
  const highlightRef = useRef<((id: number | null) => void) | null>(null);
  const starTapRef = useRef<(() => void) | null>(null);
  const celebrateRef = useRef<(() => void) | null>(null);
  const tourRef = useRef<(() => void) | null>(null);
  const originRef = useRef<((id: number) => BurstOrigin | null) | null>(null);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // 장면 만들기: 국 목록이 바뀔 때만 다시 만든다
  const itemsKey = [
    ...gifts.map((o) => `${o.id}:${o.label}`),
    star ? `star:${star.id}` : "",
    viewerId,
  ].join("|");
  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const now0 = new Date();
    const dawn = isDawnInSeoul(now0);
    const lastDay = isLastDayInSeoul(now0);
    const egg = (kind: EasterEggKind) => void recordEasterEgg(kind);
    /** 하루 한 번만 기록 */
    const eggDaily = (kind: EasterEggKind) => {
      if (markOnce(dailyEggStorageKey(kind, viewerId, now0))) egg(kind);
    };

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 2.75, 11.6);
    camera.lookAt(0, 2.3, 0);

    // 선물상자용 빛: 트리 쪽에서 오는 따뜻한 빛 + 위에서 오는 빛
    scene.add(new THREE.HemisphereLight("#fff4dc", "#0b201b", 1.1));
    const key = new THREE.DirectionalLight("#fff1d2", 1.6);
    key.position.set(3, 6, 7);
    scene.add(key);
    const treeLight = new THREE.PointLight("#ffd58a", 6, 6, 1.4);
    treeLight.position.set(0, 1.4, 0.6);
    scene.add(treeLight);

    // 트리 아래 쌓인 눈 빛
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(6.2, 6.2),
      new THREE.MeshBasicMaterial({
        map: makeRadialTexture(
          "rgba(255,236,190,0.42)",
          "rgba(240,245,242,0.14)",
          "rgba(240,245,242,0)",
        ),
        transparent: true,
        depthWrite: false,
      }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, GIFT_FLOOR_Y, 0.6);
    scene.add(ground);

    // 돌아가는 트리: 나선 입자
    const tree = new THREE.Group();
    scene.add(tree);
    const p = buildSpiralTree();
    const treeGeo = new THREE.BufferGeometry();
    treeGeo.setAttribute("position", new THREE.BufferAttribute(p.positions, 3));
    treeGeo.setAttribute("aColor", new THREE.BufferAttribute(p.colors, 3));
    treeGeo.setAttribute("aDir", new THREE.BufferAttribute(p.dirs, 3));
    treeGeo.setAttribute("aLogo", new THREE.BufferAttribute(new Float32Array(p.count * 3), 3));
    treeGeo.setAttribute("aSize", new THREE.BufferAttribute(p.sizes, 1));
    treeGeo.setAttribute("aPhase", new THREE.BufferAttribute(p.phases, 1));
    treeGeo.setAttribute("aRank", new THREE.BufferAttribute(p.ranks, 1));
    // 밝기: 지난번 본 밝기에서 시작해 지금 밝기로 차오른다
    const storedFillBefore = readStoredNumber(treeFillStorageKey(viewerId));
    const treeUniforms = {
      uTime: { value: 0 },
      uFill: {
        value: reduceMotion ? fillTargetRef.current : (storedFillBefore ?? fillTargetRef.current),
      },
      uBurst: { value: 0 },
      uScale: { value: 400 },
      uTourT: { value: -1 },
      uTourColors: {
        value: GIFT_STYLES.map((s) => {
          const c = rawColor(s.glow);
          return new THREE.Vector3(c.r, c.g, c.b);
        }),
      },
      uMorph: { value: 0 },
      uLogoRot: { value: 0 },
      uGold: { value: lastDay ? 1 : 0 },
    };
    const treePoints = new THREE.Points(
      treeGeo,
      new THREE.ShaderMaterial({
        uniforms: treeUniforms,
        vertexShader: TREE_VERTEX,
        fragmentShader: POINT_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    treePoints.frustumCulled = false;
    tree.add(treePoints);

    const glowTex = makeRadialTexture(
      "rgba(255,255,255,1)",
      "rgba(255,255,255,0.35)",
      "rgba(255,255,255,0)",
    );

    // 내 빛: 내가 쓴 문구 하나당 하나. 새로 쓴 것이 있으면 마지막 하나가 날아와 걸린다
    const hungPositions = new Float32Array(MAX_HUNG_LIGHTS * 3);
    const hungPhases = new Float32Array(MAX_HUNG_LIGHTS);
    for (let i = 0; i < MAX_HUNG_LIGHTS; i++) {
      hungPositions.set(hungLightPoint(i), i * 3);
      hungPhases[i] = (i * 0.37) % 1;
    }
    const hungGeo = new THREE.BufferGeometry();
    hungGeo.setAttribute("position", new THREE.BufferAttribute(hungPositions, 3));
    hungGeo.setAttribute("aPhase", new THREE.BufferAttribute(hungPhases, 1));
    const hungLights = new THREE.Points(
      hungGeo,
      new THREE.ShaderMaterial({
        uniforms: { uTime: treeUniforms.uTime, uScale: treeUniforms.uScale },
        vertexShader: HUNG_LIGHT_VERTEX,
        fragmentShader: POINT_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    hungLights.frustumCulled = false;
    tree.add(hungLights);
    // 이 브라우저에서 처음 보는 트리면 이미 쓴 빛은 그냥 걸어 둔다 (새로 쓴 것만 날아온다)
    const hungNow = Math.min(writtenRef.current, MAX_HUNG_LIGHTS);
    let hungBefore = hungNow;
    try {
      const raw = localStorage.getItem(hungLightsStorageKey(viewerId));
      if (raw !== null) hungBefore = Number(raw) || 0;
    } catch {}
    const flying = !reduceMotion && hungNow > hungBefore;
    hungGeo.setDrawRange(0, flying ? hungNow - 1 : hungNow);
    try {
      localStorage.setItem(hungLightsStorageKey(viewerId), String(hungNow));
    } catch {}
    const flyer = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: "#fff1cf",
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        transparent: true,
      }),
    );
    flyer.visible = false;
    scene.add(flyer);
    let flightAt = flying ? 0.6 : -1; // 화면이 뜨고 잠깐 뒤 출발
    const flightFrom = new THREE.Vector3(0, -0.6, 6.5);
    const flightTo = new THREE.Vector3();
    const flightMid = new THREE.Vector3();

    // 선물상자 (돌지 않는다)
    /** 이름표 자리(labelOffset px 아래)와 이름이 튀어나올 자리(burstY: 물체 기준 높이, burstPx: px 보정) */
    const anchors = new Map<
      number,
      { obj: THREE.Object3D; labelOffset: number; burstY: number; burstPx: number }
    >();
    const giftParts = new Map<
      number,
      { group: THREE.Group; lid: THREE.Group; baseY: number; lift: number }
    >();
    const pickables: THREE.Object3D[] = [];
    const layout = giftLayout(gifts.length);
    gifts.forEach((g, i) => {
      const spot = layout[i];
      const box = makeGiftBox(GIFT_STYLES[i % GIFT_STYLES.length], spot.size);
      box.group.position.set(spot.x, GIFT_FLOOR_Y, spot.z);
      box.group.rotation.y = spot.turn;
      box.group.traverse((o) => (o.userData.id = g.id));
      scene.add(box.group);
      pickables.push(box.group);
      anchors.set(g.id, { obj: box.group, labelOffset: 8, burstY: box.height, burstPx: 0 });
      giftParts.set(g.id, { group: box.group, lid: box.lid, baseY: box.lid.position.y, lift: 0 });
    });

    // 별 (돌지 않고 앞을 본다)
    const starGroup = new THREE.Group();
    starGroup.position.set(0, STAR_Y, 0);
    scene.add(starGroup);
    let starMesh: THREE.Mesh | null = null;
    let starGlow: THREE.Sprite | null = null;
    const starGlowBase = lastDay ? 2.4 : 1.6;
    if (star) {
      starMesh = new THREE.Mesh(
        makeStarGeometry(),
        new THREE.MeshBasicMaterial({ color: lastDay ? "#ffe6a0" : "#ffd98a" }),
      );
      starMesh.userData.id = star.id;
      starGroup.add(starMesh);
      anchors.set(star.id, { obj: starMesh, labelOffset: 34, burstY: 0, burstPx: 30 });
      pickables.push(starMesh);
      starGlow = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: glowTex,
          color: "#ffcf6a",
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          transparent: true,
        }),
      );
      starGlow.scale.setScalar(starGlowBase);
      starGroup.add(starGlow);
    }

    // 별 연타 불꽃
    const fw = buildFireworks();
    const fwGeo = new THREE.BufferGeometry();
    fwGeo.setAttribute("position", new THREE.BufferAttribute(fw.origins, 3));
    fwGeo.setAttribute("aOrigin", new THREE.BufferAttribute(fw.origins, 3));
    fwGeo.setAttribute("aVel", new THREE.BufferAttribute(fw.velocities, 3));
    fwGeo.setAttribute("aColor", new THREE.BufferAttribute(fw.colors, 3));
    fwGeo.setAttribute("aDelay", new THREE.BufferAttribute(fw.delays, 1));
    const fwUniforms = { uT: { value: -1 }, uScale: treeUniforms.uScale };
    const fireworks = new THREE.Points(
      fwGeo,
      new THREE.ShaderMaterial({
        uniforms: fwUniforms,
        vertexShader: FIREWORK_VERTEX,
        fragmentShader: POINT_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    fireworks.frustumCulled = false;
    fireworks.visible = false;
    fireworks.position.set(0, STAR_Y, 0);
    scene.add(fireworks);

    // 새벽 접속: 달과 별똥별
    const sky = dawn ? makeNightSky(!reduceMotion) : null;
    if (sky) {
      scene.add(sky.group);
      eggDaily("dawn_visit");
    }
    if (lastDay) eggDaily("last_day");

    // 크기 맞추기: 점 크기는 캔버스 높이에 비례
    function resize() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const fov = THREE.MathUtils.degToRad(camera.fov);
      treeUniforms.uScale.value = (h * renderer.getPixelRatio()) / (2 * Math.tan(fov / 2));
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // 화면 밖이면 그리지 않는다
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    // 이스터에그 시각 (초, 시작 전이면 -1)
    let clock = 0;
    let celebrateAt = -1;
    let fireworkAt = -1;
    let tourAt = -1;
    let morphAt0 = -1;
    let starPop = 0;

    // 별 누르기: 한 번이면 잠깐 기다렸다 군바리 명단을 열고, 연달아 7번이면 불꽃
    let taps = 0;
    let lastTap = 0;
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    function starTap() {
      if (!star) return;
      if (reduceMotion) {
        onSelectRef.current(star.id, burstOrigin(star.id));
        return;
      }
      const now = performance.now();
      taps = now - lastTap < STAR_COMBO_GAP_MS ? taps + 1 : 1;
      lastTap = now;
      starPop = 1;
      clearTimeout(openTimer);
      if (taps >= STAR_COMBO_TAPS) {
        taps = 0;
        fireworkAt = clock;
        fireworks.visible = true;
        egg("star_fireworks");
        return;
      }
      if (taps === 1)
        openTimer = setTimeout(
          () => onSelectRef.current(star.id, burstOrigin(star.id)),
          STAR_COMBO_GAP_MS,
        );
    }
    starTapRef.current = starTap;

    // 필수 완료 축하
    celebrateRef.current = () => {
      if (reduceMotion) return;
      celebrateAt = clock + 0.8;
      egg("required_celebration");
    };

    // 국 순례: 다섯 국 색이 아래에서 위로 번진다
    tourRef.current = () => {
      if (reduceMotion) return;
      tourAt = clock + 0.5;
      egg("group_tour");
    };

    // ACE 로고: 키보드 A·C·E 또는 헤더 로고 연타. 로고 점은 처음 쓸 때 이미지에서 뽑는다
    let logoReady: Promise<void> | null = null;
    function morphToLogo() {
      if (reduceMotion || morphAt0 >= 0) return;
      logoReady ??= loadAceLogoPoints(p.count).then((pts) => {
        const attr = treeGeo.getAttribute("aLogo") as THREE.BufferAttribute;
        attr.copyArray(pts);
        attr.needsUpdate = true;
      });
      void logoReady.then(() => {
        morphAt0 = clock;
        egg("ace_logo");
      });
    }
    let aceProgress = 0;
    const onKey = (ev: KeyboardEvent) => {
      const t = ev.target as HTMLElement | null;
      if (ev.metaKey || ev.ctrlKey || ev.altKey || t?.closest("input, textarea, [contenteditable]"))
        return;
      aceProgress = nextAceProgress(aceProgress, ev.key);
      if (aceProgress === ACE_SEQUENCE.length) {
        aceProgress = 0;
        morphToLogo();
      }
    };
    let logoTaps = 0;
    let lastLogoTap = 0;
    const onLogoTap = () => {
      const now = performance.now();
      logoTaps = now - lastLogoTap < LOGO_TAP_GAP_MS ? logoTaps + 1 : 1;
      lastLogoTap = now;
      if (logoTaps >= LOGO_TAPS) {
        logoTaps = 0;
        morphToLogo();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(LOGO_TAP_EVENT, onLogoTap);

    // 상자·별 누르기와 마우스 올리기
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let downAt: { x: number; y: number } | null = null;
    function pick(ev: PointerEvent) {
      const rect = canvas.getBoundingClientRect();
      ndc.set(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(pickables, true)[0];
      return hit ? (hit.object.userData.id as number) : null;
    }
    const onMove = (ev: PointerEvent) => {
      const id = pick(ev);
      canvas.style.cursor = id !== null ? "pointer" : "default";
      hoverIdRef.current = id;
    };
    const onDown = (ev: PointerEvent) => (downAt = { x: ev.clientX, y: ev.clientY });
    const onUp = (ev: PointerEvent) => {
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 8) return;
      const id = pick(ev);
      if (id === null) onSelectRef.current(null, null);
      else if (id === star?.id) starTap();
      else onSelectRef.current(id, burstOrigin(id));
    };
    const onLeave = () => (hoverIdRef.current = null);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);

    // 이름표: 상자 아래, 별 아래
    const world = new THREE.Vector3();
    /** 상자 뚜껑 위(별은 별 아래)를 트리 화면 px로 */
    function burstOrigin(id: number): BurstOrigin | null {
      const a = anchors.get(id);
      if (!a) return null;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      a.obj.getWorldPosition(world);
      world.y += a.burstY;
      const sp = world.project(camera);
      // 이름표 줄은 가장 아래 선물상자 이름표보다 아래부터
      let rowsTop = 0;
      for (const [gid, g] of anchors) {
        if (gid === star?.id) continue;
        const el = labelRefs.current.get(gid);
        g.obj.getWorldPosition(world);
        const gy = (-world.project(camera).y * 0.5 + 0.5) * h + g.labelOffset;
        rowsTop = Math.max(rowsTop, gy + (el?.offsetHeight ?? 24) + 12);
      }
      return {
        x: (sp.x * 0.5 + 0.5) * w,
        y: (-sp.y * 0.5 + 0.5) * h + a.burstPx,
        rowsTop,
        width: w,
        height: h,
      };
    }
    originRef.current = burstOrigin;
    function placeLabels() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      for (const [id, { obj, labelOffset }] of anchors) {
        const el = labelRefs.current.get(id);
        if (!el) continue;
        obj.getWorldPosition(world);
        const sp = world.project(camera);
        const x = (sp.x * 0.5 + 0.5) * w;
        const y = (-sp.y * 0.5 + 0.5) * h + labelOffset;
        el.style.transform = `translate(${x}px, ${y}px) translate(-50%, 0)`;
        el.style.opacity = "1";
      }
    }

    // 고른 상자는 뚜껑이 들리고, 별은 커진다
    let highlighted: number | null = null;
    function highlight(id: number | null) {
      highlighted = id;
      if (starMesh && star) starMesh.scale.setScalar(id === star.id ? 1.15 : 1);
    }
    highlightRef.current = highlight;
    highlight(selectedRef.current);

    let frame = 0;
    let last = performance.now();
    let motionT = 0; // 마우스를 올린 동안 멈추는 움직임용 시간
    let storedFill = storedFillBefore;
    function tick(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (visible) {
        clock += dt;
        // 밝기를 목표까지 천천히 채우고, 다 찼으면 저장. 처음으로 꽉 찼으면 기록
        const target = fillTargetRef.current;
        const u = treeUniforms.uFill;
        u.value = reduceMotion ? target : u.value + (target - u.value) * Math.min(1, dt * 1.6);
        if (Math.abs(u.value - target) < 0.002 && storedFill !== target) {
          if (target >= 1 && (storedFill ?? 0) < 1) egg("tree_full");
          storedFill = target;
          try {
            localStorage.setItem(treeFillStorageKey(viewerId), String(target));
          } catch {}
        }
        // 상자: 올리거나 고르면 뚜껑이 들린다
        for (const [id, g] of giftParts) {
          const want = id === highlighted ? 0.16 : id === hoverIdRef.current ? 0.08 : 0;
          g.lift += (want - g.lift) * Math.min(1, dt * (reduceMotion ? 60 : 10));
          g.lid.position.y = g.baseY + g.lift;
          g.lid.rotation.z = g.lift * 0.8;
        }
        if (!reduceMotion) {
          // 상자·별·이름표에 마우스를 올린 동안 트리와 별을 멈춰 누르기 쉽게 한다
          if (hoverIdRef.current === null) {
            motionT += dt;
            tree.rotation.y += ROTATE_SPEED * dt;
            starGroup.rotation.y = Math.sin(motionT * 0.7) * 0.35;
            starGroup.position.y = STAR_Y + Math.sin(motionT * 1.3) * 0.04;
          }
          treeUniforms.uTime.value = clock;
          treeUniforms.uLogoRot.value = -tree.rotation.y;
          const b = celebrateAt >= 0 ? burstAt(clock - celebrateAt) : 0;
          treeUniforms.uBurst.value = b;
          if (celebrateAt >= 0 && clock - celebrateAt > CELEBRATE_SECONDS) celebrateAt = -1;
          if (fireworkAt >= 0) {
            fwUniforms.uT.value = clock - fireworkAt;
            if (clock - fireworkAt > FIREWORK_SECONDS) {
              fireworkAt = -1;
              fireworks.visible = false;
            }
          }
          if (tourAt >= 0) {
            treeUniforms.uTourT.value = clock - tourAt;
            if (clock - tourAt > TOUR_SECONDS) {
              tourAt = -1;
              treeUniforms.uTourT.value = -1;
            }
          }
          if (morphAt0 >= 0) {
            const t = clock - morphAt0;
            treeUniforms.uMorph.value = morphAt(t);
            if (t > MORPH_IN + MORPH_HOLD + MORPH_OUT) {
              morphAt0 = -1;
              treeUniforms.uMorph.value = 0;
            }
          }
          // 내 빛: 아래 앞쪽에서 곡선을 그리며 날아와 트리에 걸린다
          if (flightAt >= 0 && clock >= flightAt) {
            const k = Math.min(1, (clock - flightAt) / FLIGHT_SECONDS);
            flightTo.fromArray(hungPositions, (hungNow - 1) * 3);
            tree.localToWorld(flightTo);
            flightMid.lerpVectors(flightFrom, flightTo, 0.5);
            flightMid.x += 1.6;
            flightMid.y += 1.2;
            const e = easeInOut(k);
            // 2차 베지어
            flyer.position
              .copy(flightFrom)
              .multiplyScalar((1 - e) ** 2)
              .addScaledVector(flightMid, 2 * (1 - e) * e)
              .addScaledVector(flightTo, e * e);
            flyer.scale.setScalar(0.9 - 0.5 * e);
            flyer.visible = true;
            if (k >= 1) {
              flyer.visible = false;
              flightAt = -1;
              hungGeo.setDrawRange(0, hungNow);
              starPop = 0.6;
              egg("light_hung");
            }
          }
          sky?.update(dt);
          starPop = Math.max(0, starPop - dt * 4);
          if (starMesh) starMesh.scale.setScalar(1 + starPop * 0.3 + b * 0.4);
          if (starGlow) starGlow.scale.setScalar(starGlowBase + Math.sin(clock * 2) * 0.18 + b * 3);
        }
        renderer.render(scene, camera);
        placeLabels();
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(openTimer);
      highlightRef.current = null;
      starTapRef.current = null;
      celebrateRef.current = null;
      tourRef.current = null;
      originRef.current = null;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(LOGO_TAP_EVENT, onLogoTap);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
          (x as THREE.MeshBasicMaterial).map?.dispose();
          x.dispose();
        });
      });
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey]);

  useEffect(() => {
    selectedRef.current = selectedId;
    highlightRef.current?.(selectedId);
  }, [selectedId]);

  useEffect(() => {
    fillTargetRef.current = fill;
  }, [fill]);

  // 필수를 다 쓴 뒤 처음 보는 트리에서 한 번만
  useEffect(() => {
    if (requiredDone && markOnce(requiredCelebratedStorageKey(viewerId))) celebrateRef.current?.();
  }, [requiredDone, viewerId]);

  // 국 순례: 보는 사람마다 한 번만
  useEffect(() => {
    if (tourComplete && markOnce(tourDoneStorageKey(viewerId))) tourRef.current?.();
  }, [tourComplete, viewerId]);

  const all = star ? [star, ...gifts] : gifts;
  return (
    <div
      ref={wrapRef}
      className="relative mx-auto aspect-[4/5] w-full max-w-[460px] select-none transition-[margin] duration-300 motion-reduce:transition-none lg:max-w-[540px]"
      style={{ marginBottom: extraBottom }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden />
      {/* 이름표: 상자·별과 같은 동작. 키보드로도 누를 수 있다 */}
      {all.map((item) => (
        <button
          key={item.id}
          ref={(el) => {
            if (el) labelRefs.current.set(item.id, el);
            else labelRefs.current.delete(item.id);
          }}
          type="button"
          aria-label={`${item.label} 명단`}
          aria-expanded={item.id === selectedId}
          onClick={() => {
            if (item.id === star?.id && starTapRef.current) starTapRef.current();
            else onSelect(item.id, originRef.current?.(item.id) ?? null);
          }}
          onPointerEnter={() => (hoverIdRef.current = item.id)}
          onPointerLeave={() => (hoverIdRef.current = null)}
          className={`absolute left-0 top-0 z-[2] whitespace-nowrap rounded-full px-2 py-0.5 before:absolute before:-inset-x-1 before:-inset-y-2.5 before:content-[""] text-[11px] font-semibold shadow-[0_4px_12px_-4px_rgb(0_0_0/0.8)] transition-[background-color,opacity] duration-200 min-[400px]:px-2.5 min-[400px]:py-1 min-[400px]:text-xs ${
            item.id === selectedId
              ? "bg-gilt text-pine"
              : item.id === star?.id
                ? "bg-pine/80 text-gilt-soft ring-1 ring-gilt/60"
                : "bg-pine/80 text-snow ring-1 ring-fir-line"
          }`}
          style={{ opacity: 0 }}
        >
          {item.label}
        </button>
      ))}
      {children}
    </div>
  );
}
