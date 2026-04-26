import * as THREE from 'three';

import { buildOpsSceneSnapshot } from './build_ops_scene_snapshot.js';

const sceneRoot = document.querySelector('#scene');
const statusNode = document.querySelector('#status-label');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth - 320, window.innerHeight);
sceneRoot.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#08111f');
const camera = new THREE.PerspectiveCamera(50, renderer.domElement.width / renderer.domElement.height, 0.1, 100);
camera.position.set(0, 4, 8);
camera.lookAt(0, 0, 0);
scene.add(new THREE.AmbientLight('#7fa4d8', 1.15));

const state = {
  timeOfDay: 'night',
  selectedId: 'veh-1',
  staticBeaconCount: 4,
  beacons: [{ id: 'b-1', active: true }, { id: 'b-2', active: false }],
  vehicles: [{ id: 'veh-1', status: 'recovering', retryBudget: 2 }],
};

const snapshot = buildOpsSceneSnapshot(state);
statusNode.textContent = `${snapshot.statusLabel} · sprites ${snapshot.drawPlan.spriteCount}`;

const mesh = new THREE.Mesh(
  new THREE.BoxGeometry(1.2, 0.6, 0.7),
  new THREE.MeshStandardMaterial({ color: '#41d7ff' })
);
scene.add(mesh);
renderer.render(scene, camera);
