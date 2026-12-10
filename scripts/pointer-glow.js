(() => {
  const root = document.documentElement;
  const pointerEffects = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  let glowFrame = 0;
  let glowX;
  let glowY;

  function clearPointerGlow() {
    cancelAnimationFrame(glowFrame);
    glowFrame = 0;
    root.removeAttribute("data-pointer-glow");
  }

  document.addEventListener("pointermove", event => {
    if (!pointerEffects.matches || event.pointerType !== "mouse") {
      clearPointerGlow();
      return;
    }
    glowX = event.clientX;
    glowY = event.clientY;
    if (!glowFrame) {
      glowFrame = requestAnimationFrame(() => {
        glowFrame = 0;
        root.style.setProperty("--pointer-x", `${glowX}px`);
        root.style.setProperty("--pointer-y", `${glowY}px`);
        root.setAttribute("data-pointer-glow", "");
      });
    }
  }, { passive: true });
  root.addEventListener("pointerleave", clearPointerGlow);
  window.addEventListener("blur", clearPointerGlow);
  pointerEffects.addEventListener("change", clearPointerGlow);
})();
