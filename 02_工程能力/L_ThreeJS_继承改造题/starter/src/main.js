import * as THREE from 'three';

import { buildSelectionSummary, buildYardSnapshot } from './build_yard_snapshot.js';

const records = [
  { id: 'veh-1', label: 'Atlas', status: 'idle', lane: 'north' },
  { id: 'veh-2', label: 'Breeze', status: 'queued', lane: 'north' },
  { id: 'veh-3', label: 'Comet', status: 'moving', lane: 'south' },
  { id: 'veh-4', label: 'Drift', status: 'blocked', lane: 'south' },
];

const focusInput = document.querySelector('#focus-mode');
const summaryNode = document.querySelector('#summary');
const cardsNode = document.querySelector('#cards');
const sceneRoot = document.querySelector('#scene');

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(sceneRoot.clientWidth || window.innerWidth * 0.6, window.innerHeight);
sceneRoot.append(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#08111f');
const camera = new THREE.PerspectiveCamera(48, renderer.domElement.width / renderer.domElement.height, 0.1, 100);
camera.position.set(0, 5, 9);
camera.lookAt(0, 0, 0);

scene.add(new THREE.AmbientLight('#8aa9d8', 1.2));
const boxes = [];
for (let index = 0; index < records.length; index += 1) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 0.35, 0.55),
    new THREE.MeshStandardMaterial({ color: '#3fd0ff' })
  );
  mesh.position.set(index - 1.5, 0, (index % 2) - 0.5);
  boxes.push(mesh);
  scene.add(mesh);
}

function renderCards(snapshot) {
  summaryNode.textContent = buildSelectionSummary(snapshot);
  cardsNode.innerHTML = snapshot.visibleCards
    .map(
      (card) =>
        `<div class="card"><strong>${card.label}</strong><div>${card.statusLabel} · ${card.lane}</div></div>`
    )
    .join('');
}

function render() {
  const snapshot = buildYardSnapshot(records, {
    selectedVehicleId: 'veh-1',
    focusMode: focusInput.value,
  });
  renderCards(snapshot);
  renderer.render(scene, camera);
}

focusInput.addEventListener('change', render);
render();
