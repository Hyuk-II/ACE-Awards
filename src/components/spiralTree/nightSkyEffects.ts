import * as THREE from "three";
import { makeMoonTexture, makeStreakTexture } from "./sceneTextures";

// 새벽 접속 이스터에그: 트리 왼쪽 위에 달이 뜨고, 가끔 별똥별이 떨어진다.
// 별똥별은 동작 줄이기 설정이면 띄우지 않는다 (moving=false).

const STREAK_SECONDS = 0.9;

export function makeNightSky(moving: boolean) {
  const group = new THREE.Group();
  const moon = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeMoonTexture(), transparent: true, depthWrite: false }),
  );
  moon.scale.setScalar(1.5);
  moon.position.set(-2.05, 5.05, -1);
  group.add(moon);

  const streakMat = new THREE.MeshBasicMaterial({
    map: makeStreakTexture(),
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    opacity: 0,
  });
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.1), streakMat);
  streak.visible = false;
  group.add(streak);

  let next = 2 + Math.random() * 3; // 다음 별똥별까지 남은 초
  let t = -1;
  const from = new THREE.Vector3();
  const dir = new THREE.Vector3();

  function update(dt: number) {
    if (!moving) return;
    if (t < 0) {
      next -= dt;
      if (next > 0) return;
      // 오른쪽 위에서 왼쪽 아래로 비스듬히
      from.set(0.5 + Math.random() * 2, 4.6 + Math.random() * 1.2, -1.5);
      dir.set(-1, -0.45 - Math.random() * 0.25, 0).normalize();
      streak.rotation.z = Math.atan2(dir.y, dir.x); // 밝은 머리(+x)가 나아가는 쪽
      streak.visible = true;
      t = 0;
    }
    t += dt;
    const k = t / STREAK_SECONDS;
    streak.position.copy(from).addScaledVector(dir, k * 3.2);
    streakMat.opacity = Math.sin(Math.min(k, 1) * Math.PI);
    if (k >= 1) {
      streak.visible = false;
      t = -1;
      next = 3 + Math.random() * 5;
    }
  }

  return { group, update };
}
