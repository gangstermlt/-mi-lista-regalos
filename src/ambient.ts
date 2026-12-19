/** Partículas cálidas y ondas táctiles. Sin librerías externas. */
const reduced = (): boolean => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rnd = (min: number, max: number): number => min + Math.random() * (max - min);

export function initAmbient(): void {
  const layer = document.querySelector<HTMLElement>(".ambient-particles");
  if (layer && !reduced()) {
    const small = window.matchMedia("(max-width: 700px)").matches;
    const embers = small ? 12 : 24;
    const petals = small ? 5 : 9;
    for (let i = 0; i < embers; i++) {
      const p = document.createElement("i");
      p.style.setProperty("--left", `${rnd(0, 100)}%`);
      p.style.setProperty("--size", `${rnd(2, 6)}px`);
      p.style.setProperty("--duration", `${rnd(12, 29)}s`);
      p.style.setProperty("--delay", `-${rnd(0, 28)}s`);
      p.style.setProperty("--alpha", rnd(0.22, 0.72).toFixed(2));
      p.style.setProperty("--sway", `${rnd(-75, 75)}px`);
      layer.append(p);
    }
    for (let i = 0; i < petals; i++) {
      const p = document.createElement("b");
      p.className = "petal";
      p.style.setProperty("--petal-left", `${rnd(0, 100)}%`);
      p.style.setProperty("--petal-w", `${rnd(5, 10)}px`);
      p.style.setProperty("--petal-h", `${rnd(9, 17)}px`);
      p.style.setProperty("--petal-time", `${rnd(18, 36)}s`);
      p.style.setProperty("--petal-delay", `-${rnd(0, 30)}s`);
      p.style.setProperty("--petal-alpha", rnd(0.35, 0.75).toFixed(2));
      p.style.setProperty("--petal-x", `${rnd(-70, 70)}px`);
      layer.append(p);
    }
  }

  document.addEventListener("click", (event) => {
    if (reduced()) return;
    const target = event.target as Element | null;
    const button = target?.closest<HTMLElement>("button,.mini-btn,.chip");
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const d = Math.max(rect.width, rect.height) * 1.6;
    const ripple = document.createElement("span");
    ripple.className = "tap-ripple";
    ripple.style.width = ripple.style.height = `${d}px`;
    ripple.style.left = `${event.clientX - rect.left - d / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - d / 2}px`;
    button.classList.add("ripple-host");
    button.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
  });
}
