export function sendAppMessage(iframe, app, origin = location.origin) {
  if (!iframe?.contentWindow || !app) return false;
  const message = { type: 'open', app };
  iframe.contentWindow.postMessage(message, origin);
  window.__DESK_LAST_MESSAGE__ = message;
  return true;
}

export function isSameOriginMessage(event, origin = location.origin) {
  return event.origin === origin;
}
