(() => {
  const raiz = document.documentElement;
  const ocultar = () => raiz.classList.add("fotos-ocultas");
  const mostrar = () => raiz.classList.remove("fotos-ocultas");

  // Menú de clic derecho / pulsación larga y arrastre
  ["contextmenu", "dragstart"].forEach((ev) =>
    document.addEventListener(ev, (e) => {
      if (!e.target.closest("input, textarea")) e.preventDefault();
    })
  );

  // Ocultar fotos cuando la página pierde el foco (herramientas de recorte, cambio de app)
  window.addEventListener("blur", ocultar);
  window.addEventListener("focus", mostrar);
  document.addEventListener("visibilitychange", () => (document.hidden ? ocultar() : mostrar()));
  document.addEventListener("pointerdown", mostrar);

  // Teclas de captura, guardar e imprimir
  const revisar = (e) => {
    const k = (e.key || "").toLowerCase();
    const captura = k === "printscreen" || (e.metaKey && e.shiftKey);
    const guardar = (e.ctrlKey || e.metaKey) && (k === "s" || k === "p");
    if (guardar) e.preventDefault();
    if (captura) {
      ocultar();
      if (k === "printscreen") navigator.clipboard?.writeText("").catch(() => {});
      setTimeout(mostrar, 2000);
    }
  };
  document.addEventListener("keydown", revisar);
  document.addEventListener("keyup", revisar);
})();
