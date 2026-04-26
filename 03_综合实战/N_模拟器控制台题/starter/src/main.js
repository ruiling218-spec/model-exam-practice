import { createControlConsoleModel } from './create_control_console_model.js';

const controlPanel = document.querySelector('#control-panel');
const eventLogPanel = document.querySelector('#event-log');
const performancePanel = document.querySelector('#performance-panel');

const simState = {
  paused: false,
  speed: 1,
  entities: [
    { id: 'veh-1', label: 'Atlas', type: 'vehicle', status: 'moving' },
    { id: 'crane-2', label: 'Crane B', type: 'crane', status: 'busy' },
  ],
  events: [
    { tick: 18, severity: 'info', entityType: 'vehicle', label: 'vehicle dispatched' },
    { tick: 19, severity: 'warn', entityType: 'crane', label: 'crane overloaded' },
  ],
  history: [{ tick: 17 }, { tick: 18 }, { tick: 19 }],
  metrics: {
    fps: 57,
    activeEntities: 2,
    updateCostMs: 3.8,
  },
};

const model = createControlConsoleModel(simState, { selectedEntityId: 'veh-1' });

controlPanel.innerHTML = `<div class="card"><strong>Speed</strong><div>${model.controls.speed}</div></div>`;
eventLogPanel.innerHTML = `<div class="card"><strong>Events</strong><div>${model.eventLog.length}</div></div>`;
performancePanel.innerHTML = `<div class="card"><strong>FPS</strong><div>${model.performance.fps}</div></div>`;
