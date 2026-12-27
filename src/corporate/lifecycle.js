export function createLifecycle() {
  const controller = new AbortController();
  const observers = [];
  const intervals = [];
  const frames = new Set();

  return {
    track(target, type, fn, options) {
      target.addEventListener(type, fn, { ...options, signal: controller.signal });
    },
    addEventListener(type, fn, options) {
      window.addEventListener(type, fn, { ...options, signal: controller.signal });
    },
    IntersectionObserver: class extends IntersectionObserver {
      constructor(...args) { super(...args); observers.push(this); }
    },
    setInterval(fn, ms) {
      const id = window.setInterval(fn, ms);
      intervals.push(id);
      return id;
    },
    requestAnimationFrame(fn) {
      const id = window.requestAnimationFrame(now => { frames.delete(id); fn(now); });
      frames.add(id);
      return id;
    },
    dispose() {
      controller.abort();
      observers.forEach(o => o.disconnect());
      intervals.forEach(id => window.clearInterval(id));
      frames.forEach(id => window.cancelAnimationFrame(id));
      frames.clear();
    }
  };
}
