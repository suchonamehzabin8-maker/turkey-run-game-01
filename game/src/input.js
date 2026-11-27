// Keyboard and pointer input. Jump on Space / ArrowUp / W / click; slide on
// ArrowDown / S; pause on P or Escape; confirm (start / restart) on Space or
// Enter or a click. Held keys are levels; jump and confirm are edges — a key
// held across screens does not fire again.
export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;

export function createInput(canvas) {
  const held = new Set();
  let queued = 0;
  let jumpQueued = false;

  function codeOf(event) {
    return event.code;
  }

  function onKeyDown(event) {
    const code = codeOf(event);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) event.preventDefault();
    if (event.repeat) return;
    held.add(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') jumpQueued = true;
    if (code === 'Space' || code === 'Enter') queued |= ACTION_CONFIRM;
    if (code === 'KeyP' || code === 'Escape') queued |= ACTION_PAUSE;
    if (code === 'KeyM') queued |= 8; // mute toggle, read by the caller
  }

  function onKeyUp(event) {
    held.delete(codeOf(event));
  }

  function onPointerDown(event) {
    event.preventDefault();
    jumpQueued = true;
    queued |= ACTION_CONFIRM;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    /** {jump, down} for this frame; jump is true only on the press edge. */
    direction() {
      // A click jumps (the edge) but never slides: sliding is keys only.
      const down = held.has('ArrowDown') || held.has('KeyS');
      const jump = jumpQueued;
      jumpQueued = false;
      return { jump, down };
    },
    /** One-shot actions since the last call (confirm, pause, mute). */
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
  };
}
