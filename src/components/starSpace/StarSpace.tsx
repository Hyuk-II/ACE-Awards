"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { recordEasterEgg } from "@/app/actions/easterEggActions";
import { COMPACT_TAG_BELOW_PX, fitConstellation } from "@/lib/constellationLayout";
import { groupConstellation } from "@/lib/groupConstellation";
import type { RosterGroup } from "@/lib/participantQueries";
import { RING_LAYOUT_MIN_W, ringSkyAnchors } from "@/lib/skyAnchorRing";
import { scatterSkyAnchors } from "@/lib/skyAnchorScatter";
import { BESIDE_BELT_LABEL, skyGroupLabel } from "@/lib/skyGroupLabel";
import { LOGO_TAP_EVENT } from "@/lib/starSpaceEasterEggs";
import { buildStarSpace, SPACE_DEPTH } from "@/lib/starSpaceParticles";
import { seededRandom } from "@/lib/seededRandom";
import { loadAceLogoPoints } from "./aceLogoPoints";
import { makeConstellationLayer } from "./constellationLayer";
import { makeMilitaryPlane, planePath } from "./militaryPlane";
import { ANCHOR_VERTEX, ORBIT_VERTEX, SPACE_VERTEX, STAR_FRAGMENT } from "./starSpaceShaders";

// 메인 화면: 검은 3차원 별 공간. 화면 전체(헤더 뒤까지)에 색 없는 별이 퍼져 있고 천천히 카메라 쪽으로 흘러온다.
// 마우스(폰은 손가락)를 움직이면 카메라가 따라 움직여 가까운 별은 많이, 먼 별은 조금 움직인다.
// 국은 십자 빛 별 + 천문도 주석("기획"), 국방부(군바리)는 초록 별. 컴퓨터 화면은 초록 별을 가운데 두고 국 별을 원 위에,
// 폰·태블릿은 무작위 자리에 둔다.
// 국 별 둘레에는 국원 수만큼 작은 별이 돈다. 국방부 초록 별 아래에는 "???".
// 국 별을 누르면 카메라가 그 별로 날아가 국 별이 국장 별이 되고, 둘레를 돌던 작은 별이 그 자리에서 날아가
// 별자리가 되며 별 자리에 이름표가 뜬다: onSelect(id, 이름표 자리). 빈 곳을 누르면 onSelect(null).
// 이스터에그 (DECISIONS.md): 초록 별을 누르면 수송기가 이름표를 떨어뜨리고, 헤더 ACE 로고를 누르면 별 전부가 로고로 모인다.
// 동작 줄이기 설정이면 별이 흐르거나 돌지 않고, 카메라가 날아가지 않으며, 수송기·로고는 나오지 않는다.
// 성능: 별 움직임은 모두 셰이더에서 계산하고(그리기 호출 1번), 별 수는 화면 폭에 따라 5,000~14,000개.
// groups·belt의 사람 순서는 groupConstellation 순서(국장이 허브 자리)여야 한다 (RosterSky가 맞춰 넘긴다).

/** 이름표 자리: 별자리가 다 퍼졌을 때 사람 별 자리 (화면 왼쪽 위 기준 px) */
export type BurstOrigin = {
  width: number;
  height: number;
  spots: { x: number; y: number }[];
  /** 별이 다 퍼질 때까지 기다리는 시간 (ms) */
  delayMs: number;
  /** 국방부: 수송기가 이름표를 떨어뜨리는 자리와 시각 (이름표 순서대로) */
  drops?: { x: number; y: number; delayMs: number }[];
};

type Props = {
  groups: RosterGroup[];
  /** 군바리 그룹 (화면에는 국방부 초록 별) */
  belt: RosterGroup | null;
  selectedId: number | null;
  onSelect: (id: number | null, origin: BurstOrigin | null) => void;
  /** 위에 겹쳐 그릴 것 (이름표) */
  children?: React.ReactNode;
  viewerId: number;
  /** true면 별 전부가 ACE 로고로 모여 머문다 (시상식 첫 화면). false로 바뀌면 흩어져 별 공간이 된다 */
  logoHold?: boolean;
};

const BELT_INDEX = 5;
const FOV = 60;
const DRIFT_SPEED = 0.5; // 별이 흘러오는 속도 (초당 월드 단위)
// 포인터 끝까지 갔을 때 카메라 이동 (가로는 화면 비율을 곱한다: 폰에서 국 별이 화면 밖으로 밀리지 않게)
const PARALLAX_MOVE = { x: 0.3, y: 0.18 };
const PARALLAX_TURN = { x: 0.015, y: 0.02 }; // 포인터 끝까지 갔을 때 카메라 회전 (라디안)
/** 마우스가 국 별에서 이 거리(px) 안이면 카메라를 멈춘다: 누르려는 별이 움직이지 않게 */
const HOVER_HOLD_RADIUS = 90;
/** 넓은 화면에서 국 별을 흩는 영역의 가로 (화면 높이 × 2, 600px 이상 1000px 이하) */
const SCATTER_MAX_W = 1000;
/** 국 별을 흩는 영역의 최대 세로 (px) */
const SCATTER_MAX_H = 720;
/** 국 별에 날아갔을 때 남기는 거리 */
const FLY_DIST = 3;
const FLY_SECONDS = 1.0;
const FORM_DELAY = 0.7;
const FORM_SECONDS = 0.9;
const SCATTER_SECONDS = 0.5;
const TAGS_DELAY_MS = 1550;
/** 별 + 아래 이름이 차지하는 세로 (별 위 16px ~ 이름 아래 32px, 위아래 같게 잡는다. NameTagBurst의 HIT_H) */
const NAME_BLOCK_H = 64;
/** 별자리 위에 남길 자리 (닫기 버튼) */
const CLOSE_BTN_SPACE = 52;
const LOGO_DEPTH = 9;
/** 로고 이미지의 세로 ÷ 가로 (public/ace-logo-mark.png 480×372) */
const LOGO_ASPECT = 372 / 480;
/** 로고에 머무는 동안 화면 아래에 남기는 자리 (시상식 보기 버튼) */
const LOGO_HOLD_BOTTOM_PX = 140;
const MORPH_IN = 1.6;
const MORPH_HOLD = 5;
const MORPH_OUT = 1.6;
/** 누른 것으로 보는 손가락 이동 한계 (px) */
const TAP_SLOP = 10;
const PICK_RADIUS = 44;

const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);

/** 로고 곡선: 모이고, 머물고, 흩어진다 */
function morphAt(t: number) {
  if (t < 0) return 0;
  if (t < MORPH_IN) return easeInOut(t / MORPH_IN);
  if (t < MORPH_IN + MORPH_HOLD) return 1;
  return Math.max(0, 1 - easeInOut((t - MORPH_IN - MORPH_HOLD) / MORPH_OUT));
}

/** 헤더·안내문 아래 경계 (members 페이지의 data-sky-top 표시) */
function readTopInset() {
  const el = document.querySelector("[data-sky-top]");
  return el ? Math.max(0, el.getBoundingClientRect().bottom) : 72;
}

/** 화면 폭에 따른 별 수 */
function starCountFor(width: number) {
  if (width < 768) return 5000;
  if (width < 1280) return 9000;
  return 14000;
}

/** 국 별 둘레를 도는 작은 별: 국원 수만큼, 별마다 기울어진 궤도·반지름·속도 */
function buildOrbiters(counts: { gi: number; n: number }[]) {
  const rnd = seededRandom(4049);
  const total = counts.reduce((s, c) => s + c.n, 0);
  const group = new Float32Array(total);
  const u = new Float32Array(total * 3);
  const v = new Float32Array(total * 3);
  const radius = new Float32Array(total);
  const speed = new Float32Array(total);
  const phase = new Float32Array(total);
  const axis = new THREE.Vector3();
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  let k = 0;
  for (const { gi, n } of counts) {
    for (let i = 0; i < n; i++, k++) {
      // 궤도면의 법선: 대체로 위쪽(y)이 되 별마다 기운다
      axis.set(rnd() * 1.6 - 0.8, 1, rnd() * 1.6 - 0.8).normalize();
      a.set(1, 0, 0).cross(axis).normalize();
      b.crossVectors(axis, a).normalize();
      group[k] = gi;
      u.set([a.x, a.y, a.z], k * 3);
      v.set([b.x, b.y, b.z], k * 3);
      radius[k] = 0.4 + rnd() * 0.5;
      speed[k] = (0.35 + rnd() * 0.55) * (rnd() < 0.5 ? -1 : 1);
      phase[k] = rnd();
    }
  }
  return { total, group, u, v, radius, speed, phase };
}

export function StarSpace({
  groups,
  belt,
  selectedId,
  onSelect,
  children,
  viewerId,
  logoHold = false,
}: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRefs = useRef(new Map<number, HTMLButtonElement>());
  const closeRef = useRef<HTMLButtonElement>(null);
  const onSelectRef = useRef(onSelect);
  const hoverIdRef = useRef<number | null>(null);
  const selectedRef = useRef(selectedId);
  /** 장면을 만드는 effect가 채우는 함수들 */
  const highlightRef = useRef<((id: number | null) => void) | null>(null);
  const beltTapRef = useRef<(() => void) | null>(null);
  const originRef = useRef<((id: number) => BurstOrigin | null) | null>(null);
  const logoHoldRef = useRef(logoHold);
  const setLogoHoldRef = useRef<((on: boolean) => void) | null>(null);
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  // 장면 만들기: 명단이나 작성 상태가 바뀔 때 다시 만든다
  const all = belt ? [...groups, belt] : groups;
  const sceneKey = [
    ...all.map(
      (g) =>
        `${g.id}:${g.members.map((m) => `${m.id}${m.required ? "r" : ""}${m.written ? "w" : ""}${m.isLeader ? "L" : ""}`).join(",")}`,
    ),
    belt ? `belt:${belt.id}` : "",
    viewerId,
  ].join("|");
  useEffect(() => {
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const phone = window.innerWidth < 768;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2));
    renderer.setClearColor("#000000");
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;
    const pix = renderer.getPixelRatio();

    // 별 공간 (원근) + 별자리·수송기 층 (화면 px, 정사영)
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    const halfTan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const overlay = new THREE.Scene();
    const overlayCamera = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
    overlay.add(new THREE.HemisphereLight("#ffffff", "#20242c", 1.4));
    const key = new THREE.DirectionalLight("#ffffff", 1.6);
    key.position.set(2, 4, 6);
    overlay.add(key);

    const indexOfId = new Map<number, number>();
    groups.forEach((g, i) => indexOfId.set(g.id, i));
    if (belt) indexOfId.set(belt.id, BELT_INDEX);
    const groupOf = (gi: number) => (gi === BELT_INDEX ? belt! : groups[gi]);
    const shapeOf = (gi: number) => groupConstellation(groupOf(gi), gi === BELT_INDEX);
    /** 국 별을 둔 순서: 국들, 그다음 국방부 */
    const anchorGi = groups.map((_, i) => i).concat(belt ? [BELT_INDEX] : []);
    const slotOf = (gi: number) => anchorGi.indexOf(gi);

    // 공간의 별
    const stars = buildStarSpace({
      count: starCountFor(window.innerWidth),
      aspect: window.innerWidth / Math.max(window.innerHeight, 1),
    });
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(stars.positions, 3));
    starGeo.setAttribute("aLogo", new THREE.BufferAttribute(new Float32Array(stars.count * 3), 3));
    starGeo.setAttribute("aSize", new THREE.BufferAttribute(stars.sizes, 1));
    starGeo.setAttribute("aBright", new THREE.BufferAttribute(stars.brightness, 1));
    starGeo.setAttribute("aPhase", new THREE.BufferAttribute(stars.phases, 1));
    starGeo.setAttribute("aFlare", new THREE.BufferAttribute(stars.flares, 1));
    const starUniforms = {
      uTime: { value: 0 },
      uSpeed: { value: reduceMotion ? 0 : DRIFT_SPEED },
      uDepth: { value: SPACE_DEPTH },
      uScale: { value: 400 },
      uMaxSize: { value: 48 * pix },
      uMorph: { value: 0 },
      uDim: { value: 1 },
    };
    const material = (uniforms: Record<string, THREE.IUniform>, vertexShader: string) =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader: STAR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
      });
    const starPoints = new THREE.Points(starGeo, material(starUniforms, SPACE_VERTEX));
    starPoints.frustumCulled = false;
    scene.add(starPoints);

    // 국 별 (공간에 고정, 국방부는 초록). 자리는 화면 크기에 맞춰 resize에서 정한다
    const anchorPos = new Float32Array(anchorGi.length * 3);
    const anchorGeo = new THREE.BufferGeometry();
    anchorGeo.setAttribute("position", new THREE.BufferAttribute(anchorPos, 3));
    anchorGeo.setAttribute("aGroup", new THREE.BufferAttribute(Float32Array.from(anchorGi), 1));
    anchorGeo.setAttribute(
      "aTodo",
      new THREE.BufferAttribute(
        Float32Array.from(anchorGi, (gi) =>
          groupOf(gi).members.some((m) => m.required && !m.written) ? 1 : 0,
        ),
        1,
      ),
    );
    anchorGeo.setAttribute(
      "aPhase",
      new THREE.BufferAttribute(
        Float32Array.from(anchorGi, (_, i) => (i * 0.37) % 1),
        1,
      ),
    );
    const anchorUniforms = {
      uTime: starUniforms.uTime,
      uPix: { value: pix },
      uHover: { value: -1 },
      uSel: { value: -1 },
      uOpen: { value: 0 },
      uMorph: starUniforms.uMorph,
    };
    const anchorPoints = new THREE.Points(anchorGeo, material(anchorUniforms, ANCHOR_VERTEX));
    anchorPoints.frustumCulled = false;
    scene.add(anchorPoints);

    // 국 별 둘레를 도는 국원 수만큼의 작은 별
    const orb = buildOrbiters(anchorGi.map((gi) => ({ gi, n: groupOf(gi).members.length })));
    const orbitGeo = new THREE.BufferGeometry();
    orbitGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(orb.total * 3), 3),
    );
    orbitGeo.setAttribute("aGroup", new THREE.BufferAttribute(orb.group, 1));
    orbitGeo.setAttribute("aU", new THREE.BufferAttribute(orb.u, 3));
    orbitGeo.setAttribute("aV", new THREE.BufferAttribute(orb.v, 3));
    orbitGeo.setAttribute("aRadius", new THREE.BufferAttribute(orb.radius, 1));
    orbitGeo.setAttribute("aSpeed", new THREE.BufferAttribute(orb.speed, 1));
    orbitGeo.setAttribute("aPhase", new THREE.BufferAttribute(orb.phase, 1));
    const centers = Array.from({ length: 6 }, () => new THREE.Vector3(0, 0, -50));
    const orbitUniforms = {
      uTime: starUniforms.uTime,
      uPix: anchorUniforms.uPix,
      uCenters: { value: centers },
      uSel: anchorUniforms.uSel,
      uOpen: anchorUniforms.uOpen,
      uMorph: starUniforms.uMorph,
    };
    /** 국마다 작은 별이 시작하는 번호 */
    const orbitStart = new Map<number, number>();
    anchorGi.reduce((k, gi) => (orbitStart.set(gi, k), k + groupOf(gi).members.length), 0);
    /** 작은 별 k의 지금 월드 자리 (ORBIT_VERTEX와 같은 계산) */
    function orbiterWorld(k: number, gi: number, out: THREE.Vector3) {
      const t = starUniforms.uTime.value;
      const ph = orb.phase[k];
      const th = ph * Math.PI * 2 + t * orb.speed[k];
      const r = orb.radius[k] * (1 + 0.12 * Math.sin(t * 0.9 + ph * 12));
      const cu = Math.cos(th) * r;
      const sv = Math.sin(th) * r;
      const c = centers[gi];
      return out.set(
        c.x + cu * orb.u[k * 3] + sv * orb.v[k * 3],
        c.y + cu * orb.u[k * 3 + 1] + sv * orb.v[k * 3 + 1],
        c.z + cu * orb.u[k * 3 + 2] + sv * orb.v[k * 3 + 2],
      );
    }
    const orbitPoints = new THREE.Points(orbitGeo, material(orbitUniforms, ORBIT_VERTEX));
    orbitPoints.frustumCulled = false;
    scene.add(orbitPoints);

    // 초록 별을 누르면 화면을 지나가는 군용 수송기 (별자리 층)
    const plane = belt && !reduceMotion ? makeMilitaryPlane() : null;
    if (plane) overlay.add(plane.group);
    let planeAt = -1;
    let planeRoute: ReturnType<typeof planePath> | null = null;
    const planePos = new THREE.Vector3();

    /** 월드 자리 → 화면 px */
    const projected = new THREE.Vector3();
    const toPx = (v: THREE.Vector3) => {
      projected.copy(v).project(camera);
      return {
        x: (projected.x * 0.5 + 0.5) * wrap.clientWidth,
        y: (-projected.y * 0.5 + 0.5) * wrap.clientHeight,
        front: projected.z < 1,
      };
    };
    const anchorWorld = (gi: number, out: THREE.Vector3) => {
      const s = slotOf(gi);
      return out.set(anchorPos[s * 3], anchorPos[s * 3 + 1], anchorPos[s * 3 + 2]);
    };

    // 크기 맞추기: 화면 전체. 국 별은 헤더 아래 영역에 무작위로 흩는다
    let topInset = 72;
    let labelSide: ("right" | "left")[] = [];
    function resize() {
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = Math.max(w, 1) / Math.max(h, 1);
      camera.updateProjectionMatrix();
      starUniforms.uScale.value = (h * pix) / (2 * halfTan);
      overlayCamera.right = w;
      overlayCamera.bottom = -h;
      overlayCamera.updateProjectionMatrix();
      topInset = readTopInset();
      // 넓은 화면에서는 가운데 영역에만 흩는다 (가장자리까지 퍼지면 멀어서 누르기 힘들다)
      const areaW = Math.min(w, Math.max(600, h * 2), SCATTER_MAX_W);
      const inset = Math.min(48, (h - topInset) * 0.06);
      const top = topInset + inset / 2;
      const bottom = h - 16 - inset;
      // 세로도 SCATTER_MAX_H보다 길면 가운데만 쓴다
      const cut = Math.max(0, bottom - top - SCATTER_MAX_H) / 2;
      // 무작위 배치에서 기획은 초록 별(???) 옆에 둔다
      const besideSlot = anchorGi.findIndex(
        (gi) => gi !== BELT_INDEX && skyGroupLabel(groupOf(gi).name, false) === BESIDE_BELT_LABEL,
      );
      const beltSlot = anchorGi.indexOf(BELT_INDEX);
      const withLabel = anchorGi.map((gi) => gi !== BELT_INDEX);
      const area = { left: (w - areaW) / 2, width: areaW, top: top + cut, bottom: bottom - cut };
      // 컴퓨터 화면: ???를 가운데, 국 별을 원 위에. 폰·태블릿: 무작위 배치
      const spots =
        w >= RING_LAYOUT_MIN_W && beltSlot >= 0
          ? ringSkyAnchors(withLabel, area)
          : scatterSkyAnchors(
              withLabel,
              area,
              undefined,
              besideSlot >= 0 && beltSlot >= 0 ? { a: besideSlot, b: beltSlot } : undefined,
            );
      labelSide = spots.map((s) => s.side);
      spots.forEach((s, i) => {
        const ndcX = (s.x / w) * 2 - 1;
        const ndcY = 1 - (s.y / h) * 2;
        anchorPos.set(
          [ndcX * s.depth * halfTan * camera.aspect, ndcY * s.depth * halfTan, -s.depth],
          i * 3,
        );
        centers[anchorGi[i]].set(anchorPos[i * 3], anchorPos[i * 3 + 1], anchorPos[i * 3 + 2]);
      });
      anchorGeo.getAttribute("position").needsUpdate = true;
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    // 화면 밖이면 그리지 않는다
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(wrap);

    let clock = 0;
    /** 로고 곡선을 시작한 시계 시각. null이면 로고가 아니다 (당겨 쓰면 음수도 된다) */
    let morphAt0: number | null = null;

    /** 별자리가 놓일 영역 (헤더와 닫기 버튼 아래) */
    const formTop = () => topInset + CLOSE_BTN_SPACE;
    /** 국을 열었을 때 이름표 자리 */
    function burstOrigin(id: number): BurstOrigin | null {
      const gi = indexOfId.get(id);
      if (gi === undefined) return null;
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      const { spots } = fitConstellation(shapeOf(gi).shape, w, h - 16, {
        tagW: w < COMPACT_TAG_BELOW_PX ? 72 : 88,
        tagH: NAME_BLOCK_H,
        topPx: formTop(),
      });
      return { width: w, height: h, spots, delayMs: reduceMotion ? 0 : TAGS_DELAY_MS };
    }
    originRef.current = burstOrigin;

    // 초록 별(국방부) 누르기: 수송기가 화면 위쪽을 지나가며 이름표를 떨어뜨린다
    function beltTap() {
      if (!belt) return;
      const origin = burstOrigin(belt.id);
      if (!origin || !plane || selectedRef.current === belt.id) {
        onSelectRef.current(belt.id, origin);
        return;
      }
      const w = wrap.clientWidth;
      const h = wrap.clientHeight;
      planeRoute = planePath({ left: 0, right: w, y: -(formTop() + (h - formTop()) * 0.1) });
      plane.group.scale.setScalar((Math.min(w, h * 1.2) * 0.17) / 1.4);
      planeAt = clock;
      origin.drops = origin.spots.map((s) => {
        const t = planeRoute!.timeAtX(s.x);
        planeRoute!.at(t, planePos);
        return { x: planePos.x, y: -planePos.y + 10, delayMs: Math.round(t * 1000) };
      });
      onSelectRef.current(belt.id, origin);
      void recordEasterEgg("plane_drop");
    }
    beltTapRef.current = beltTap;

    // ACE 로고: 헤더 로고를 누르면 별 전부가 헤더 아래 가운데로 모여 로고가 된다 (이스터에그).
    // 시상식 첫 화면은 logoHold로 로고에 머물게 하고, 풀면 흩어진다
    let logoLoading = false;
    function morphToLogo() {
      if (reduceMotion || logoHoldRef.current) return;
      gatherLogo(true);
    }
    function gatherLogo(record: boolean) {
      if (morphAt0 !== null || logoLoading || selectedRef.current !== null) return;
      logoLoading = true;
      const visH = 2 * LOGO_DEPTH * halfTan;
      const h = wrap.clientHeight;
      // 시상식 첫 화면은 아래에 버튼 자리를 남긴다
      const room = h - topInset - (record ? 0 : LOGO_HOLD_BOTTOM_PX);
      const cyNdc = 1 - ((topInset + room / 2) / h) * 2;
      void loadAceLogoPoints(stars.count, {
        cx: 0,
        cy: cyNdc * LOGO_DEPTH * halfTan,
        width: Math.min(
          visH * camera.aspect * 0.72,
          visH * 0.6,
          ((room * 0.85) / LOGO_ASPECT) * (visH / h),
        ),
      }).then((pts) => {
        // 앞뒤로 조금 흩어 입체감
        for (let i = 0; i < stars.count; i++)
          pts[i * 3 + 2] = -LOGO_DEPTH + (Math.random() - 0.5) * 0.5;
        const attr = starGeo.getAttribute("aLogo") as THREE.BufferAttribute;
        attr.copyArray(pts);
        attr.needsUpdate = true;
        logoLoading = false;
        // 불러오는 사이에 풀렸으면 모이지 않는다
        if (!record && !logoHoldRef.current) return;
        morphAt0 = reduceMotion ? clock - MORPH_IN : clock;
        if (record) void recordEasterEgg("ace_logo");
      });
    }
    /** 로고에 머물기 켜고 끄기. 끄면 지금 모인 만큼에서 바로 흩어진다 */
    function setLogoHold(on: boolean) {
      if (on) {
        gatherLogo(false);
        return;
      }
      if (morphAt0 === null) return;
      if (reduceMotion) {
        morphAt0 = null;
        starUniforms.uMorph.value = 0;
        return;
      }
      const left = 1 - starUniforms.uMorph.value;
      morphAt0 = clock - MORPH_IN - MORPH_HOLD - left * MORPH_OUT;
    }
    setLogoHoldRef.current = setLogoHold;
    if (logoHoldRef.current) gatherLogo(false);
    window.addEventListener(LOGO_TAP_EVENT, morphToLogo);

    // 포인터: 움직이는 대로 카메라가 따라가고(시차), 짧게 누르면 국 별·초록 별을 고른다
    const pointer = { x: 0, y: 0 }; // 목표 (-1 ~ 1)
    const look = { x: 0, y: 0 }; // 지금
    let touchRelease = false;
    let down: { x: number; y: number; t: number } | null = null;
    const pickVec = new THREE.Vector3();
    function pick(x: number, y: number, radius = PICK_RADIUS): number | null {
      if (selectedRef.current !== null || morphAt0 !== null || logoHoldRef.current) return null;
      let best: number | null = null;
      let bestD = radius;
      for (const gi of anchorGi) {
        const s = toPx(anchorWorld(gi, pickVec));
        const d = Math.hypot(s.x - x, s.y - y);
        if (d < bestD) {
          bestD = d;
          best = groupOf(gi).id;
        }
      }
      return best;
    }
    const local = (ev: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: ev.clientX - r.left, y: ev.clientY - r.top, w: r.width, h: r.height };
    };
    const onMove = (ev: PointerEvent) => {
      const { x, y, w, h } = local(ev);
      if (ev.pointerType === "mouse") {
        const id = pick(x, y);
        canvas.style.cursor = id !== null ? "pointer" : "default";
        hoverIdRef.current = id;
        // 국 별 가까이에서는 카메라를 멈춰 별이 커서 아래에 그대로 있게 한다
        if (pick(x, y, HOVER_HOLD_RADIUS) !== null) return;
      } else if (down && Math.hypot(x - down.x, y - down.y) <= TAP_SLOP) {
        // 손가락: 짧게 누르는 동안은 카메라가 움직이지 않는다 (끌 때만 따라간다)
        return;
      }
      pointer.x = (x / w) * 2 - 1;
      pointer.y = 1 - (y / h) * 2;
      touchRelease = false;
    };
    const onDown = (ev: PointerEvent) => {
      const { x, y } = local(ev);
      down = { x, y, t: performance.now() };
      if (ev.pointerType === "mouse") onMove(ev);
    };
    const onUp = (ev: PointerEvent) => {
      const d = down;
      down = null;
      // 손가락을 떼면 천천히 가운데로 돌아온다
      if (ev.pointerType !== "mouse") touchRelease = true;
      if (!d) return;
      const { x, y } = local(ev);
      if (Math.hypot(x - d.x, y - d.y) > TAP_SLOP || performance.now() - d.t > 500) return;
      const id = pick(x, y);
      if (id === null) onSelectRef.current(null, null);
      else if (id === belt?.id) beltTap();
      else onSelectRef.current(id, burstOrigin(id));
    };
    const onLeave = () => {
      hoverIdRef.current = null;
      down = null;
      touchRelease = true;
    };
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointercancel", onLeave);

    // 주석·버튼 자리: 국 주석은 국 별을 따라가고, 고른 국은 위 가운데 닫기 버튼
    const tmp = new THREE.Vector3();
    function placeLabels() {
      const sel = selectedRef.current;
      const hidden = starUniforms.uMorph.value > 0.05 || sel !== null || logoHoldRef.current;
      for (const g of all) {
        const el = labelRefs.current.get(g.id);
        if (!el) continue;
        const gi = indexOfId.get(g.id)!;
        const s = toPx(anchorWorld(gi, tmp));
        const shown = !hidden && s.front;
        const side = labelSide[slotOf(gi)];
        if (gi !== BELT_INDEX) el.dataset.side = side;
        el.style.transform =
          gi === BELT_INDEX
            ? `translate(${s.x}px, ${s.y}px) translate(-50%, -50%)`
            : side === "right"
              ? `translate(${s.x - 22}px, ${s.y - 22}px)`
              : `translate(${s.x + 22}px, ${s.y - 22}px) translate(-100%, 0)`;
        el.style.opacity = shown ? "1" : "0";
        el.style.pointerEvents = shown ? "auto" : "none";
        el.tabIndex = shown ? 0 : -1;
      }
      const close = closeRef.current;
      if (close) close.style.transform = `translate(-50%, ${topInset + 4}px)`;
    }

    // 국 열기·닫기: 카메라가 국 별로 날아가 국 별이 국장 별 자리에 오고, 거기서 별자리가 퍼진다.
    // 닫으면 별이 국장 별로 모여 사라지고 카메라가 돌아온다
    const fly = new THREE.Vector3(); // 지금 카메라 이동
    const flyFrom = new THREE.Vector3();
    const flyTo = new THREE.Vector3();
    let flyAt = -1;
    function flyTowards(target: THREE.Vector3) {
      flyFrom.copy(fly);
      flyTo.copy(target);
      flyAt = clock;
      if (reduceMotion) {
        fly.copy(target);
        flyAt = -1;
      }
    }
    function makeLayer(
      gi: number,
      spots: { x: number; y: number }[],
      from: { x: number; y: number },
    ) {
      const { members, shape } = shapeOf(gi);
      return makeConstellationLayer({
        members: members.map((m) => ({
          state: m.id === viewerId ? 3 : m.written ? 2 : m.required ? 1 : 0,
          leader: m.isLeader,
        })),
        shape,
        spots,
        from,
        pix,
      });
    }
    type Layer = ReturnType<typeof makeLayer>;
    const BELT_ORBIT_COLOR = new THREE.Color(0.55, 1, 0.7);
    const WHITE = new THREE.Color(1, 1, 1);
    /** 별자리가 퍼지기 시작할 때: 돌던 작은 별의 지금 화면 자리·크기에서 출발한다 */
    const orbVec = new THREE.Vector3();
    function startFromOrbiters(layer: Layer, gi: number) {
      const k0 = orbitStart.get(gi)!;
      const starts = groupOf(gi).members.map((_, i) => {
        orbiterWorld(k0 + i, gi, orbVec);
        const dist = -orbVec.clone().applyMatrix4(camera.matrixWorldInverse).z;
        const s = toPx(orbVec);
        return { x: s.x, y: s.y, size: 11 * THREE.MathUtils.clamp(7.5 / dist, 0.6, 2) };
      });
      layer.setStarts(starts, gi === BELT_INDEX ? BELT_ORBIT_COLOR : WHITE);
    }
    let openGi = -1;
    let openLayer: Layer | null = null;
    let openFrom = 0;
    const closingLayers: Layer[] = [];
    let dim = 1;
    let highlighted: number | null = null;
    function highlight(id: number | null) {
      if (id === highlighted) return;
      highlighted = id;
      if (openLayer) closingLayers.push(openLayer);
      openLayer = null;
      const gi = id === null ? undefined : indexOfId.get(id);
      anchorUniforms.uSel.value = gi === undefined ? -1 : gi;
      anchorUniforms.uOpen.value = 0;
      if (gi === undefined || id === null) {
        flyTowards(new THREE.Vector3());
        return;
      }
      const spots = burstOrigin(id)!.spots;
      const { hub } = shapeOf(gi);
      let from = spots[hub];
      if (gi === BELT_INDEX) {
        // 국방부는 날아가지 않는다. 이름표는 수송기가 떨어뜨리고 별은 초록 별에서 퍼진다
        from = toPx(anchorWorld(gi, tmp));
        flyTowards(new THREE.Vector3());
      } else {
        // 국 별이 국장 별 자리(허브)에 오도록 그 앞 FLY_DIST까지 날아간다
        const a = anchorWorld(gi, new THREE.Vector3());
        const w = wrap.clientWidth;
        const h = wrap.clientHeight;
        const ndcX = (from.x / w) * 2 - 1;
        const ndcY = 1 - (from.y / h) * 2;
        flyTowards(
          new THREE.Vector3(
            a.x - ndcX * FLY_DIST * halfTan * camera.aspect,
            a.y - ndcY * FLY_DIST * halfTan,
            a.z + FLY_DIST,
          ),
        );
      }
      openLayer = makeLayer(gi, spots, from);
      openGi = gi;
      overlay.add(openLayer.group);
      openFrom = clock + (gi === BELT_INDEX ? 0.1 : FORM_DELAY);
      if (reduceMotion) openLayer.setForm(1, 0);
    }
    highlightRef.current = highlight;
    highlight(selectedRef.current);

    let frame = 0;
    let last = performance.now();
    function tick(now: number) {
      // 첫 프레임의 now가 last보다 이를 수 있다: 시계가 거꾸로 가지 않게
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.05);
      last = now;
      if (visible) {
        clock += dt;
        const hover = hoverIdRef.current;
        const hoverGi = hover === null ? undefined : indexOfId.get(hover);
        anchorUniforms.uHover.value = hoverGi === undefined ? -1 : hoverGi;

        // 별자리 퍼지기·모이기
        if (openLayer) {
          if (!openLayer.started && clock >= openFrom) startFromOrbiters(openLayer, openGi);
          const f =
            !reduceMotion && clock >= openFrom
              ? Math.min(1, openLayer.form + dt / FORM_SECONDS)
              : openLayer.form;
          openLayer.setForm(f, clock);
          anchorUniforms.uOpen.value = f;
        }
        for (let i = closingLayers.length - 1; i >= 0; i--) {
          const l = closingLayers[i];
          const f = reduceMotion ? 0 : Math.max(0, l.form - dt / SCATTER_SECONDS);
          l.setForm(f, clock);
          if (f <= 0) {
            l.dispose();
            closingLayers.splice(i, 1);
          }
        }
        // 로고: 머무는 동안은 다 모인 순간에 시계를 멈춘다
        if (morphAt0 !== null) {
          if (logoHoldRef.current && clock - morphAt0 > MORPH_IN) morphAt0 = clock - MORPH_IN;
          const t = clock - morphAt0;
          starUniforms.uMorph.value = morphAt(t);
          if (t > MORPH_IN + MORPH_HOLD + MORPH_OUT) {
            morphAt0 = null;
            starUniforms.uMorph.value = 0;
          }
        }
        const wantDim = highlighted === null ? 1 : 0.4;
        dim += (wantDim - dim) * Math.min(1, dt * (reduceMotion ? 60 : 4));
        starUniforms.uDim.value = dim;

        if (!reduceMotion) {
          starUniforms.uTime.value = clock;
          if (flyAt >= 0) {
            const k = Math.min(1, (clock - flyAt) / FLY_SECONDS);
            fly.lerpVectors(flyFrom, flyTo, easeInOut(k));
            if (k >= 1) flyAt = -1;
          }
          // 시차: 손가락을 뗐으면 천천히 가운데로
          if (touchRelease) {
            pointer.x *= 1 - Math.min(1, dt * 0.8);
            pointer.y *= 1 - Math.min(1, dt * 0.8);
          }
          look.x += (pointer.x - look.x) * Math.min(1, dt * 2.5);
          look.y += (pointer.y - look.y) * Math.min(1, dt * 2.5);
          if (plane && planeAt >= 0 && planeRoute) {
            const t = clock - planeAt;
            if (plane.update(t)) plane.group.position.copy(planeRoute.at(t, planePos));
            else planeAt = -1;
          }
        }
        camera.position.set(
          fly.x - look.x * PARALLAX_MOVE.x * Math.min(camera.aspect, 1),
          fly.y - look.y * PARALLAX_MOVE.y,
          fly.z,
        );
        camera.rotation.set(-look.y * PARALLAX_TURN.x, look.x * PARALLAX_TURN.y, 0);
        camera.updateMatrixWorld();

        renderer.clear();
        renderer.render(scene, camera);
        renderer.render(overlay, overlayCamera);
        placeLabels();
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      highlightRef.current = null;
      beltTapRef.current = null;
      originRef.current = null;
      setLogoHoldRef.current = null;
      ro.disconnect();
      io.disconnect();
      window.removeEventListener(LOGO_TAP_EVENT, morphToLogo);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onLeave);
      openLayer?.dispose();
      closingLayers.forEach((l) => l.dispose());
      for (const s of [scene, overlay])
        s.traverse((obj) => {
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
  }, [sceneKey]);

  useEffect(() => {
    logoHoldRef.current = logoHold;
    setLogoHoldRef.current?.(logoHold);
  }, [logoHold]);

  useEffect(() => {
    selectedRef.current = selectedId;
    highlightRef.current?.(selectedId);
  }, [selectedId]);

  const selected = all.find((g) => g.id === selectedId) ?? null;
  const selectedIsBelt = selected !== null && selected.id === belt?.id;

  return (
    <div ref={wrapRef} className="fixed inset-0 z-0 select-none">
      {/* 손가락으로 끌면 별이 따라 움직인다 (페이지는 스크롤되지 않는다) */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full touch-none" aria-hidden />
      {/* 국 주석: 국 별과 같은 동작. 키보드로도 누를 수 있다. 국방부는 초록 별 위 투명 버튼 + 아래 "???" */}
      {all.map((g) => {
        const isBelt = g.id === belt?.id;
        const label = skyGroupLabel(g.name, isBelt);
        return (
          <button
            key={g.id}
            ref={(el) => {
              if (el) labelRefs.current.set(g.id, el);
              else labelRefs.current.delete(g.id);
            }}
            type="button"
            aria-label={`${label} 명단`}
            onClick={() => {
              if (isBelt && beltTapRef.current) beltTapRef.current();
              else onSelect(g.id, originRef.current?.(g.id) ?? null);
            }}
            onPointerEnter={() => (hoverIdRef.current = g.id)}
            onPointerLeave={() => (hoverIdRef.current = null)}
            className={
              isBelt
                ? "absolute left-0 top-0 z-[2] size-14 cursor-pointer rounded-full transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-white/60"
                : "group absolute left-0 top-0 z-[2] flex h-11 items-center gap-2 whitespace-nowrap rounded-full pr-2 font-serif text-[13px] tracking-[0.4em] text-white/75 transition-opacity duration-300 hover:text-white focus-visible:outline-2 focus-visible:outline-white/60 data-[side=left]:flex-row-reverse data-[side=left]:pl-2 data-[side=left]:pr-0"
            }
            style={{ opacity: 0 }}
          >
            {isBelt && (
              <span
                aria-hidden
                className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-2 font-serif text-[13px] tracking-[0.3em] text-white/75"
              >
                ???
              </span>
            )}
            {!isBelt && (
              <>
                {/* 국 별 위를 덮는 누르는 자리 */}
                <span aria-hidden className="size-11 shrink-0" />
                <span aria-hidden className="h-px w-5 bg-white/35 group-hover:bg-white/70" />
                <span>{label}</span>
              </>
            )}
          </button>
        );
      })}
      {/* 고른 국: 위 가운데 닫기 (국방부는 글씨 없이 ✕만) */}
      {selected && (
        <button
          ref={closeRef}
          type="button"
          aria-label={`${skyGroupLabel(selected.name, selectedIsBelt)} 닫기`}
          onClick={() => onSelect(null, null)}
          className={`absolute left-1/2 top-0 z-[4] flex h-10 items-center gap-2 rounded-full border border-white/25 bg-black/60 font-serif text-[13px] tracking-[0.35em] text-white ${selectedIsBelt ? "w-10 justify-center" : "px-4"}`}
          style={{ transform: "translate(-50%, 76px)" }}
        >
          {!selectedIsBelt && skyGroupLabel(selected.name, false)}
          <span aria-hidden className="tracking-normal text-white/60">
            ✕
          </span>
        </button>
      )}
      {children}
    </div>
  );
}
