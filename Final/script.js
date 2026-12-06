const DESIGN_WIDTH = 1440;
const DESIGN_HEIGHT = 843;

const LOOP_WIDTH = 2604;
const LOOP_MIN = -283;
const DEFAULT_SPEED = LOOP_WIDTH / 24;

// Figma's speed-up motion is a 2-second loop, so 24s / 2s = 12×.
const FAST_MULTIPLIER = 12;

const shell = document.querySelector("#pageShell");
const stage = document.querySelector("#stage");
const sushi = [...document.querySelectorAll(".sushi")];
const stopButton = document.querySelector("#stopButton");
const speedButton = document.querySelector("#speedButton");
const watermelonHover = document.querySelector("#watermelonHover");
const watermelonGif = document.querySelector("#watermelonGif");

let paused = false;
let speeding = false;
let distance = 0;
let previousTime = performance.now();

function resizeStage() {
  const scale = Math.min(
    window.innerWidth / DESIGN_WIDTH,
    window.innerHeight / DESIGN_HEIGHT
  );

  shell.style.width = DESIGN_WIDTH * scale + "px";
  shell.style.height = DESIGN_HEIGHT * scale + "px";
  shell.style.marginTop = Math.max(
    0,
    (window.innerHeight - DESIGN_HEIGHT * scale) / 2
  ) + "px";

  stage.style.transform = `scale(${scale})`;
}

function wrappedX(baseX, travel) {
  const shifted = baseX - LOOP_MIN + travel;
  return ((shifted % LOOP_WIDTH) + LOOP_WIDTH) % LOOP_WIDTH + LOOP_MIN;
}

function render() {
  sushi.forEach(item => {
    const baseX = Number(item.dataset.baseX);
    item.style.transform = `translateX(${wrappedX(baseX, distance)}px)`;
  });
}

function animate(now) {
  const dt = Math.min((now - previousTime) / 1000, 0.05);
  previousTime = now;

  if (!paused) {
    const speed = DEFAULT_SPEED * (speeding ? FAST_MULTIPLIER : 1);
    distance = (distance + speed * dt) % LOOP_WIDTH;
    render();
  }

  requestAnimationFrame(animate);
}

stopButton.addEventListener("click", () => {
  paused = !paused;
  stopButton.setAttribute("aria-pressed", String(paused));
  previousTime = performance.now();
});

function startSpeed() {
  if (!paused) speeding = true;
}

function endSpeed() {
  speeding = false;
}

speedButton.addEventListener("pointerdown", startSpeed);
window.addEventListener("pointerup", endSpeed);
window.addEventListener("pointercancel", endSpeed);
window.addEventListener("blur", endSpeed);

speedButton.addEventListener("keydown", event => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    startSpeed();
  }
});

speedButton.addEventListener("keyup", event => {
  if (event.key === " " || event.key === "Enter") {
    event.preventDefault();
    endSpeed();
  }
});

function restartWatermelonGif() {
  if (!watermelonGif) return;
  const src = watermelonGif.dataset.gifSrc;
  if (!src) return;

  watermelonHover?.classList.add("is-hovered");
  watermelonGif.removeAttribute("src");
  requestAnimationFrame(() => {
    watermelonGif.src = src;
  });
}

function endWatermelonHover() {
  watermelonHover?.classList.remove("is-hovered");
}

watermelonHover?.addEventListener("mouseenter", restartWatermelonGif);
watermelonHover?.addEventListener("mouseleave", endWatermelonHover);
watermelonHover?.addEventListener("focusin", restartWatermelonGif);
watermelonHover?.addEventListener("focusout", endWatermelonHover);

// Keep the sushi ready for links later without navigating anywhere yet.
sushi.forEach(item => {
  item.addEventListener("click", event => {
    if (item.getAttribute("href") === "#") {
      event.preventDefault();
    }
  });
});

window.addEventListener("resize", resizeStage);

resizeStage();
render();
requestAnimationFrame(animate);
