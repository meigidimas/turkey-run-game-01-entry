// Keyboard and mouse, reduced to the few actions the game needs.
// Space / ArrowUp / click: jump. ArrowDown / S: duck and hide. Shift /
// ArrowRight: dash. P: pause. M: mute. R or Space: restart on an end screen.
// The loop reads a fresh snapshot each step and consumes one-shot actions.
export const ACTION_JUMP = 1;
export const ACTION_DUCK = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;

export function createInput(canvas) {
  const keys = new Set();
  let queued = 0;
  let pointerX = 0;
  let pointerY = 0;

  function press(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      event.preventDefault();
      keys.add('jump');
      press(ACTION_JUMP | ACTION_CONFIRM);
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      keys.add('duck');
      press(ACTION_DUCK);
    } else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'ArrowRight') {
      press(ACTION_DASH);
    } else if (code === 'KeyP' || code === 'Escape') {
      press(ACTION_PAUSE);
    } else if (code === 'KeyM') {
      press(ACTION_MUTE);
    } else if (code === 'Enter') {
      press(ACTION_CONFIRM);
    }
  }

  function onKeyUp(event) {
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') keys.delete('jump');
    if (code === 'ArrowDown' || code === 'KeyS') keys.delete('duck');
  }

  function onPointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    pointerX = (event.clientX - rect.left) * (canvas.width / rect.width);
    pointerY = (event.clientY - rect.top) * (canvas.height / rect.height);
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    // Held keys: duck stays true while ArrowDown is held.
    duckHeld() {
      return keys.has('duck');
    },
    // One-shot actions since the last read; reading clears them.
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    pointer() {
      return { x: pointerX, y: pointerY };
    },
  };
}
