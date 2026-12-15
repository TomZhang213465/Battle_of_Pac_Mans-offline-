/** Map keyboard, mouse, and skill button input onto game actions. */
function bindControls(onDirection, onPause, onBoost, onSkill) {
  const board = document.querySelector("#game-board");
  const directions = {
    ArrowUp: "up", w: "up", W: "up", ArrowDown: "down", s: "down", S: "down",
    ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right",
  };
  window.addEventListener("keydown", (event) => {
    if (directions[event.key]) { event.preventDefault(); onDirection(directions[event.key]); }
    else if (event.code === "Space") { event.preventDefault(); onPause(); }
    else if (!event.repeat && event.key.toLowerCase() === "e") onSkill("E");
    else if (!event.repeat && event.key.toLowerCase() === "q") onSkill("Q");
  });
  board.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button === 0) onBoost(true);
  });
  window.addEventListener("pointerup", () => onBoost(false));
  window.addEventListener("pointercancel", () => onBoost(false));
  board.addEventListener("contextmenu", (event) => event.preventDefault());

  document.querySelectorAll("[data-skill]").forEach((button) => {
    button.addEventListener("click", () => onSkill(button.dataset.skill));
  });

  document.querySelectorAll("[data-direction]").forEach((button) => {
    button.addEventListener("click", () => onDirection(button.dataset.direction));
  });
  const boostButton = document.querySelector("#touch-boost");
  boostButton.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    boostButton.setPointerCapture(event.pointerId);
    onBoost(true);
  });
  const releaseBoost = () => onBoost(false);
  boostButton.addEventListener("pointerup", releaseBoost);
  boostButton.addEventListener("pointercancel", releaseBoost);
  boostButton.addEventListener("lostpointercapture", releaseBoost);
}

