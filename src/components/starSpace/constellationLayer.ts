import * as THREE from "three";
import type { ConstellationShape, Pt } from "@/lib/constellationLayout";
import { seededRandom } from "@/lib/seededRandom";
import { MEMBER_VERTEX, STAR_FRAGMENT } from "./starSpaceShaders";

// 국 별을 누르면 국 별 둘레를 돌던 작은 별이 날아가 별자리가 되는 층 (화면 px, 정사영).
// setStarts로 별마다 출발 자리(그 순간 작은 별의 화면 자리·크기)를 넣고, setForm(0~1)로 퍼지는 정도를 정한다.
// 다 퍼지면(0.8 이후) 별자리 선이 나타난다. 국장은 처음부터 국장 별 자리(허브)에 있다.

/** state: 0 아직, 1 꼭 쓸 사람, 2 이미 씀, 3 나. leader: 국장 */
type Member = { state: number; leader: boolean };

export function makeConstellationLayer({
  members,
  shape,
  spots,
  from,
  pix,
}: {
  members: Member[];
  shape: ConstellationShape;
  /** 사람 별 자리 (px, 캔버스 왼쪽 위 기준) */
  spots: Pt[];
  /** setStarts 전까지 쓰는 출발 자리 (국 별, px) */
  from: Pt;
  pix: number;
}) {
  const group = new THREE.Group();
  const rnd = seededRandom(members.length * 31 + 7);
  const pos = new Float32Array(members.length * 3);
  spots.forEach((p, i) => pos.set([p.x, -p.y, 0], i * 3));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  // 출발 자리: setStarts 전에는 국 별 둘레에 조금씩 흩어 둔다
  const startAttr = new THREE.BufferAttribute(
    Float32Array.from({ length: members.length * 2 }, (_, k) =>
      k % 2 ? -from.y + (rnd() - 0.5) * 24 : from.x + (rnd() - 0.5) * 24,
    ),
    2,
  );
  const startSizeAttr = new THREE.BufferAttribute(new Float32Array(members.length).fill(8), 1);
  geo.setAttribute("aStart", startAttr);
  geo.setAttribute("aStartSize", startSizeAttr);
  geo.setAttribute(
    "aState",
    new THREE.BufferAttribute(
      Float32Array.from(members, (m) => m.state),
      1,
    ),
  );
  geo.setAttribute(
    "aLeader",
    new THREE.BufferAttribute(
      Float32Array.from(members, (m) => (m.leader ? 1 : 0)),
      1,
    ),
  );
  geo.setAttribute(
    "aPhase",
    new THREE.BufferAttribute(
      Float32Array.from(members, (_, i) => (i * 0.618034) % 1),
      1,
    ),
  );
  const uniforms = {
    uTime: { value: 0 },
    uPix: { value: pix },
    uForm: { value: 0 },
    uStartColor: { value: new THREE.Color(1, 1, 1) },
  };
  const stars = new THREE.Points(
    geo,
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: MEMBER_VERTEX,
      fragmentShader: STAR_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  stars.frustumCulled = false;

  const linePos = new Float32Array(shape.edges.length * 6);
  shape.edges.forEach(([a, b], k) => {
    linePos.set([spots[a].x, -spots[a].y, 0, spots[b].x, -spots[b].y, 0], k * 6);
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePos, 3));
  const lineMat = new THREE.LineBasicMaterial({
    color: "#c9d1e0",
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lines = new THREE.LineSegments(lineGeo, lineMat);
  lines.frustumCulled = false;
  group.add(lines, stars);

  return {
    group,
    form: 0,
    started: false,
    /** 별마다 출발 자리(px)와 크기(px, 화면 배율 제외), 출발할 때 색 */
    setStarts(starts: { x: number; y: number; size: number }[], color: THREE.Color) {
      starts.forEach((p, i) => {
        startAttr.setXY(i, p.x, -p.y);
        startSizeAttr.setX(i, p.size);
      });
      startAttr.needsUpdate = true;
      startSizeAttr.needsUpdate = true;
      uniforms.uStartColor.value.copy(color);
      this.started = true;
    },
    setForm(f: number, time: number) {
      this.form = f;
      uniforms.uForm.value = f;
      uniforms.uTime.value = time;
      lineMat.opacity = 0.4 * Math.max(0, (f - 0.8) / 0.2);
    },
    dispose() {
      group.removeFromParent();
      geo.dispose();
      lineGeo.dispose();
      (stars.material as THREE.Material).dispose();
      lineMat.dispose();
    },
  };
}
