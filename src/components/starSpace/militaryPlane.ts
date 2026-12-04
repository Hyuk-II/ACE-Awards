import * as THREE from "three";

// 군바리 띠를 누르면 밤하늘을 가로질러 날아가는 군용 수송기.
// 날아가는 동안 군바리 이름표를 떨어뜨린다. 길(높이·시작·끝)은 그 순간 화면에 맞춰 planePath로 정한다.

const OLIVE = "#4b5a2a";
const OLIVE_DARK = "#343f1c";
export const PLANE_SECONDS = 3.2;

/** 화면(하늘 좌표) 왼쪽 밖에서 오른쪽 밖으로, 위쪽 y 높이를 등속으로 지나가는 길 */
export function planePath(view: { left: number; right: number; y: number }) {
  const margin = (view.right - view.left) * 0.2;
  const fromX = view.left - margin;
  const toX = view.right + margin;
  return {
    /** t초 뒤 위치 */
    at(t: number, out: THREE.Vector3) {
      const k = t / PLANE_SECONDS;
      return out.set(fromX + (toX - fromX) * k, view.y + Math.sin(k * Math.PI) * 0.04, 1);
    },
    /** 비행기가 x 위를 지나는 시각 (초) */
    timeAtX(x: number) {
      return ((x - fromX) / (toX - fromX)) * PLANE_SECONDS;
    },
  };
}

export function makeMilitaryPlane() {
  const group = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: OLIVE, roughness: 0.7, metalness: 0.2 });
  const dark = new THREE.MeshStandardMaterial({ color: OLIVE_DARK, roughness: 0.8 });

  // 동체: x 방향으로 길게, 앞(+x)은 둥근 코
  const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 1.25, 16), body);
  fuselage.rotation.z = Math.PI / 2;
  group.add(fuselage);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), body);
  nose.scale.set(1.5, 1, 1);
  nose.position.x = 0.62;
  group.add(nose);
  const cockpit = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 12, 8),
    new THREE.MeshStandardMaterial({ color: "#9fb7c4", roughness: 0.2, metalness: 0.6 }),
  );
  cockpit.position.set(0.66, 0.06, 0);
  group.add(cockpit);
  // 꼬리: 위로 솟은 수직 꼬리날개 + 수평 꼬리날개
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.02), dark);
  fin.position.set(-0.55, 0.18, 0);
  fin.rotation.z = -0.35;
  group.add(fin);
  const stab = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.02, 0.56), dark);
  stab.position.set(-0.56, 0.04, 0);
  group.add(stab);
  // 주날개 (위에 붙은 고익) + 엔진 2개와 프로펠러
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 1.7), body);
  wing.position.set(0.12, 0.1, 0);
  group.add(wing);
  const props: THREE.Mesh[] = [];
  for (const z of [-0.42, 0.42]) {
    const engine = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.26, 10), dark);
    engine.rotation.z = Math.PI / 2;
    engine.position.set(0.2, 0.05, z);
    group.add(engine);
    const prop = new THREE.Mesh(
      new THREE.BoxGeometry(0.01, 0.28, 0.03),
      new THREE.MeshStandardMaterial({ color: "#222" }),
    );
    prop.position.set(0.34, 0.05, z);
    group.add(prop);
    props.push(prop);
  }
  // 날개 끝 불빛 (빨강·초록)
  const lights = [
    ["#ff3b30", -0.86],
    ["#34c759", 0.86],
  ] as const;
  const lightMats = lights.map(([color, z]) => {
    const m = new THREE.MeshBasicMaterial({ color, transparent: true });
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), m);
    l.position.set(0.12, 0.1, z);
    group.add(l);
    return m;
  });

  // 아래에서 올려다보는 화면이라 날개가 보이도록 몸을 기울인다
  group.rotation.x = 0.28;
  group.visible = false;

  /** 날기 시작한 뒤 t초. 위치는 부르는 쪽이 정한다. 다 지나가면 false */
  function update(t: number) {
    if (t < 0 || t > PLANE_SECONDS) {
      group.visible = false;
      return false;
    }
    group.visible = true;
    for (const p of props) p.rotation.x = t * 40;
    const blink = Math.sin(t * 9) > 0 ? 1 : 0.25;
    for (const m of lightMats) m.opacity = blink;
    return true;
  }

  return { group, update };
}
