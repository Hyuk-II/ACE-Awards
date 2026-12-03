import * as THREE from "three";

// 트리 아래 국 선물상자 (three.js). 상자 하나가 국 하나, 누르면 그 국 명단이 열린다.

/** 국마다 상자·리본 색. 국 순례 이스터에그의 색 물결에도 상자 색을 쓴다 */
export const GIFT_STYLES = [
  { box: "#b3261e", ribbon: "#e6c46a", glow: "#ff5a4a" },
  { box: "#1f6b4a", ribbon: "#e6c46a", glow: "#5fd59a" },
  { box: "#efe6d2", ribbon: "#b3261e", glow: "#fff4dc" },
  { box: "#26406e", ribbon: "#e6c46a", glow: "#6f9cff" },
  { box: "#c8a04b", ribbon: "#8f1d16", glow: "#ffd27a" },
];

/** 바닥 높이 (트리 밑 눈 빛과 같은 높이) */
export const GIFT_FLOOR_Y = 0.45;

/** 앞쪽에 반원으로 놓는다. 가운데가 가장 앞. 모두 화면에 보이도록 돌지 않는 무리에 둔다 */
export function giftLayout(count: number) {
  const out: { x: number; z: number; size: number; turn: number }[] = [];
  const span = Math.min(3.9, 0.95 * Math.max(count - 1, 1));
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0 : i / (count - 1) - 0.5; // -0.5 ~ 0.5
    out.push({
      x: u * span,
      z: 2.1 - Math.abs(u) * 2.0,
      size: [0.56, 0.5, 0.6, 0.48, 0.54][i % 5],
      turn: [-0.35, 0.25, -0.1, 0.3, -0.25][i % 5],
    });
  }
  return out;
}

/** 상자 + 뚜껑 + 십자 리본 + 나비 리본. 뚜껑은 고르면 들리도록 따로 돌려준다 */
export function makeGiftBox(style: (typeof GIFT_STYLES)[number], size: number) {
  const group = new THREE.Group();
  const h = size * 0.82;
  const boxMat = new THREE.MeshStandardMaterial({ color: style.box, roughness: 0.55 });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: style.ribbon,
    roughness: 0.3,
    metalness: 0.5,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(size, h, size), boxMat);
  body.position.y = h / 2;
  group.add(body);
  const strap = 0.16 * size;
  for (const [sx, sz] of [
    [strap, size * 1.01],
    [size * 1.01, strap],
  ]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(sx, h * 1.005, sz), ribbonMat);
    s.position.y = h / 2;
    group.add(s);
  }

  // 뚜껑 무리: 뚜껑, 뚜껑 리본, 나비 리본
  const lid = new THREE.Group();
  lid.position.y = h;
  const lidH = h * 0.2;
  const lidMesh = new THREE.Mesh(new THREE.BoxGeometry(size * 1.08, lidH, size * 1.08), boxMat);
  lidMesh.position.y = lidH / 2;
  lid.add(lidMesh);
  for (const [sx, sz] of [
    [strap, size * 1.09],
    [size * 1.09, strap],
  ]) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(sx, lidH * 1.01, sz), ribbonMat);
    s.position.y = lidH / 2;
    lid.add(s);
  }
  const loopGeo = new THREE.TorusGeometry(size * 0.16, size * 0.045, 10, 24);
  for (const side of [-1, 1]) {
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.position.set(side * size * 0.14, lidH + size * 0.1, 0);
    loop.rotation.set(0, Math.PI / 2, side * 0.6);
    loop.scale.set(1, 0.75, 1);
    lid.add(loop);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(size * 0.07, 12, 12), ribbonMat);
  knot.position.y = lidH + size * 0.05;
  lid.add(knot);
  group.add(lid);

  return { group, lid, height: h + lidH, materials: [boxMat, ribbonMat] };
}
