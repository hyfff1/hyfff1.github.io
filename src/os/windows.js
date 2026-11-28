export function createWindowStore() {
  const store = {
    windows: [], focused: null, nextZ: 20,
    get(app) { return this.windows.find((item) => item.app === app); },
    open(app) {
      let window = this.get(app);
      if (!window) {
        const index = this.windows.length;
        window = { app, x: 90 + index * 28, y: 60 + index * 26, width: app === 'resume' ? 720 : 620, height: app === 'terminal' ? 420 : 600, z: ++this.nextZ, minimized: false };
        this.windows.push(window);
      }
      this.focus(app);
      return window;
    },
    close(app) {
      this.windows = this.windows.filter((item) => item.app !== app);
      if (this.focused === app) this.focusTop();
    },
    minimize(app) {
      const window = this.get(app);
      if (!window) return;
      window.minimized = true;
      if (this.focused === app) this.focusTop();
    },
    focus(app) {
      const window = this.get(app);
      if (!window) return;
      window.minimized = false;
      window.z = ++this.nextZ;
      this.focused = app;
    },
    focusTop() {
      const top = this.windows.filter((item) => !item.minimized).sort((a, b) => b.z - a.z)[0];
      this.focused = top?.app || null;
    },
  };
  return store;
}
