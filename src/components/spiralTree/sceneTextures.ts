import * as THREE from "three";

// 트리 장면에서 쓰는 캔버스 텍스처와 별 모양

/** 가운데서 바깥으로 흐려지는 원 텍스처 (별빛, 바닥 눈, 내 빛) */
export function makeRadialTexture(inner: string, middle: string, outer: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(0.3, middle);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 새벽 달: 옅은 노란 원에 어두운 얼룩 몇 개 */
export function makeMoonTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const halo = g.createRadialGradient(64, 64, 20, 64, 64, 64);
  halo.addColorStop(0, "rgba(255,244,214,0.55)");
  halo.addColorStop(1, "rgba(255,244,214,0)");
  g.fillStyle = halo;
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = "#fbf0cf";
  g.beginPath();
  g.arc(64, 64, 26, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "rgba(196,176,128,0.55)";
  for (const [x, y, r] of [
    [56, 56, 6],
    [72, 70, 4.5],
    [60, 76, 3],
    [75, 54, 3],
  ]) {
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** 별똥별 꼬리: 오른쪽 끝이 밝고 왼쪽으로 사라지는 가로 띠 */
export function makeStreakTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 16;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, "rgba(255,255,255,0)");
  grad.addColorStop(0.85, "rgba(255,244,214,0.7)");
  grad.addColorStop(1, "rgba(255,255,255,1)");
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(0, 8);
  g.lineTo(256, 2);
  g.lineTo(256, 14);
  g.closePath();
  g.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeStarGeometry() {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.42 : 0.18;
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}
