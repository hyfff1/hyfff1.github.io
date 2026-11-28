const transitions = {
  LOADING: { READY: 'IDLE' },
  IDLE: { START: 'DESK', MONITOR: 'MONITOR' },
  DESK: { MONITOR: 'MONITOR', TIMEOUT: 'IDLE' },
  MONITOR: { ESCAPE: 'DESK', BACK: 'DESK' },
};

export function nextCameraState(state, event) {
  return transitions[state]?.[event.type] || state;
}
