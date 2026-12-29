// Turns the scroll position into a scene state. Nothing here plays on a timer:
// the same scroll position always gives the same picture, forwards or backwards.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/**
 * Stops from the DOM. Every [data-scene] element holds one formation while it is in view;
 * between two holds the network travels. data-hold="a,b" shifts the hold's start and end, in viewport heights.
 */
export function measureStops(root = document, view = innerHeight, offset = scrollY) {
  const stops = [...root.querySelectorAll('[data-scene]')].map((element) => {
    const box = element.getBoundingClientRect();
    const [before = 0, after = 0] = (element.dataset.hold || '').split(',').map(Number);
    const top = box.top + offset;
    const start = top + before * view;
    return { form: element.dataset.scene, opacity: Number(element.dataset.opacity ?? 1), start, end: Math.max(start, top + box.height - view + after * view) };
  });
  stops.forEach((stop, i) => {
    if (i) stop.start = Math.max(stop.start, stops[i - 1].end + 1);
    stop.end = Math.max(stop.end, stop.start);
  });
  return stops;
}

export function sampleStops(stops, y) {
  const hold = (s) => (s.end > s.start ? clamp((y - s.start) / (s.end - s.start)) : 0);
  let i = stops.findIndex((s) => y <= s.end);
  if (i < 0) i = stops.length - 1;
  const to = stops[i];
  const from = y >= to.start || i === 0 ? to : stops[i - 1];
  const k = from === to ? 0 : clamp((y - from.end) / (to.start - from.end));
  return { from: from.form, to: to.form, k, fromHold: from === to ? hold(to) : 1, toHold: from === to ? hold(to) : 0, fromOpacity: from.opacity, toOpacity: to.opacity };
}
