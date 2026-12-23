const MIN_RATIO = 0.2;
const KEY_STEPS = { ArrowLeft: -0.05, ArrowRight: 0.05 };

/**
 * Reads the size of a video, as a share of the page width.
 * @param {string|number|null|undefined} value the stored size
 * @returns {number|null} the size, or null for the natural size
 */
export function parseRatio(value) {
  const ratio = parseFloat(value);
  return ratio > 0 ? Math.min(ratio, 1) : null;
}

/**
 * Keeps a size between the minimum and the full page width, rounded to one percent.
 * @param {number} ratio the wanted size
 * @returns {number} the allowed size
 */
function clampRatio(ratio) {
  return Math.round(Math.min(Math.max(ratio, MIN_RATIO), 1) * 100) / 100;
}

/**
 * Creates the handle on the right side of a video that sets its width.
 * @param {HTMLElement} frame the resized element, in a container as wide as the page
 * @param {string} label the accessible name and tooltip of the handle
 * @param {(ratio: number|null) => void} onPreview shows a size
 * @param {(ratio: number|null) => void} onResize saves a size, null for the natural size
 * @returns {HTMLElement} the handle
 */
export function createResizeHandle(frame, label, onPreview, onResize) {
  const handle = document.createElement('div');
  handle.className = 'milkdown-video-resize-handle';
  handle.tabIndex = 0;
  handle.title = label;
  handle.setAttribute('role', 'separator');
  handle.setAttribute('aria-orientation', 'vertical');
  handle.setAttribute('aria-label', label);
  handle.setAttribute('aria-valuemin', MIN_RATIO * 100);
  handle.setAttribute('aria-valuemax', 100);

  const pageWidth = () => frame.parentElement.clientWidth;
  const currentRatio = () => frame.offsetWidth / pageWidth();
  const updateValue = () => handle.setAttribute('aria-valuenow', Math.round(currentRatio() * 100));
  const save = (ratio) => {
    onResize(ratio);
    updateValue();
  };
  let dragged = null;

  handle.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    handle.setPointerCapture(e.pointerId);
    frame.classList.add('is-resizing');
  });

  handle.addEventListener('pointermove', (e) => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    dragged = clampRatio((e.clientX - frame.getBoundingClientRect().left) / pageWidth());
    onPreview(dragged);
  });

  handle.addEventListener('lostpointercapture', () => {
    frame.classList.remove('is-resizing');
    if (dragged !== null) save(dragged);
    dragged = null;
  });

  handle.addEventListener('dblclick', () => save(null));

  handle.addEventListener('keydown', (e) => {
    const step = KEY_STEPS[e.key];
    if (!step) return;
    e.preventDefault();
    save(clampRatio(currentRatio() + step));
  });

  handle.addEventListener('focus', updateValue);

  return handle;
}
