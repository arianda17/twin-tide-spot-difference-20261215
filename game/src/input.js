// Input: mouse hover/click mapping to panel-normalised coordinates, keyboard forwarding.
export function attachInput(canvas, layoutProvider, callbacks) {
  function toPanel(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = (clientX - rect.left) * (canvas.width / rect.width);
    const y = (clientY - rect.top) * (canvas.height / rect.height);
    const { leftPanel, rightPanel } = layoutProvider();
    for (const [panel, idx] of [[leftPanel, 0], [rightPanel, 1]]) {
      if (x >= panel.x && x <= panel.x + panel.w && y >= panel.y && y <= panel.y + panel.h) {
        return { panel: idx, nx: (x - panel.x) / panel.w, ny: (y - panel.y) / panel.h, sx: x, sy: y };
      }
    }
    return { panel: -1, sx: x, sy: y };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toPanel(e.clientX, e.clientY);
    callbacks.onHover(p);
    canvas.style.cursor = p.panel >= 0 ? 'crosshair' : 'default';
  });

  canvas.addEventListener('mousedown', (e) => {
    const p = toPanel(e.clientX, e.clientY);
    callbacks.onPress(p);
  });

  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      const t = e.touches[0];
      const p = toPanel(t.clientX, t.clientY);
      callbacks.onPress(p);
    }
  }, { passive: true });

  window.addEventListener('keydown', (e) => {
    callbacks.onKey(e);
  });

  // Prevent arrows/space scrolling the page while playing
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  });
}
