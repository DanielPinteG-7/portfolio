// =========================================================
// Efectos visuales del portfolio (sin librerías)
//  1) Suelo de ajedrez en perspectiva en la portada (canvas)
//  2) Tablero que se inclina con el ratón
//  3) Bloques que aparecen al hacer scroll
//  4) Contadores de las cifras del TFG
//  5) Foco de luz en las tarjetas de proyecto
//  6) Barra de progreso, línea de tiempo y menú activo
//  7) Casillas que parpadean en la sección de contacto
// =========================================================

(function () {
  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const conRaton = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const html = document.documentElement;

  // ---------- 1) Suelo de ajedrez ----------
  const hero = document.querySelector(".hero");
  const canvas = document.getElementById("floor");

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let ancho = 0, alto = 0;
    let ratonX = 0, ratonSuave = 0;   // posición horizontal del ratón (-1 a 1), suavizada
    let visible = true;
    const VELOCIDAD = 0.35;           // casillas por segundo que avanza el suelo
    const LEJOS = 34;                 // distancia máxima que se dibuja

    // Partículas de "polvo" dorado que suben despacio
    const polvo = [];
    for (let i = 0; i < 46; i++) {
      polvo.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + 0.4, v: Math.random() * 0.012 + 0.004 });
    }

    let horizonteMovil = 0;
    const juego = document.querySelector(".game");

    function ajustarTamano() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      ancho = hero.clientWidth;
      alto = hero.clientHeight;
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (juego) horizonteMovil = juego.getBoundingClientRect().top - hero.getBoundingClientRect().top - 40;
    }

    function dibujar(segundos) {
      ctx.clearRect(0, 0, ancho, alto);

      // En pantallas estrechas la portada es muy alta (texto y debajo el tablero):
      // el horizonte se pone justo encima del tablero para que el suelo se vea detrás
      const horizonte = ancho > 900 ? alto * 0.5 : horizonteMovil;
      const focal = Math.max(ancho, 700) * 0.85;
      const alturaCamara = 1.5;
      ratonSuave += (ratonX - ratonSuave) * 0.04;
      const centro = ancho * (ancho > 900 ? 0.68 : 0.5) + ratonSuave * 40;

      // Resplandor en el horizonte
      const brillo = ctx.createRadialGradient(centro, horizonte, 0, centro, horizonte, ancho * 0.6);
      brillo.addColorStop(0, "rgba(111,159,216,0.22)");
      brillo.addColorStop(0.5, "rgba(38,88,139,0.08)");
      brillo.addColorStop(1, "rgba(11,20,36,0)");
      ctx.fillStyle = brillo;
      ctx.fillRect(0, 0, ancho, alto);

      // El suelo avanza: "recorrido" crece con el tiempo
      const recorrido = segundos * VELOCIDAD;
      const base = Math.floor(recorrido);
      const fraccion = recorrido - base;

      // Fila a fila, de lejos a cerca
      for (let k = LEJOS; k >= 1; k--) {
        const zLejos = k + 1 - fraccion;
        const zCerca = Math.max(k - fraccion, 0.35);
        const yLejos = horizonte + (alturaCamara / zLejos) * focal;
        const yCerca = horizonte + (alturaCamara / zCerca) * focal;
        if (yLejos > alto) continue;

        // Niebla: más transparente cuanto más lejos
        const niebla = Math.pow(1 - zLejos / (LEJOS + 1), 1.6);
        const alfa = 0.2 * niebla;

        // Columnas visibles en esta fila
        const xMin = Math.floor(((0 - centro) / focal) * zLejos) - 1;
        const xMax = Math.ceil(((ancho - centro) / focal) * zLejos) + 1;

        ctx.fillStyle = "rgba(160,188,222," + alfa.toFixed(3) + ")";
        ctx.beginPath();
        for (let c = xMin; c <= xMax; c++) {
          if ((c + k + base) % 2 !== 0) continue; // solo las casillas claras
          ctx.moveTo(centro + (c / zLejos) * focal, yLejos);
          ctx.lineTo(centro + ((c + 1) / zLejos) * focal, yLejos);
          ctx.lineTo(centro + ((c + 1) / zCerca) * focal, yCerca);
          ctx.lineTo(centro + (c / zCerca) * focal, yCerca);
          ctx.closePath();
        }
        ctx.fill();

        // Línea fina de latón en el borde de cada fila
        ctx.strokeStyle = "rgba(212,169,76," + (alfa * 0.9).toFixed(3) + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, yLejos);
        ctx.lineTo(ancho, yLejos);
        ctx.stroke();
      }

      // Línea del horizonte
      const linea = ctx.createLinearGradient(0, 0, ancho, 0);
      linea.addColorStop(0, "rgba(240,207,134,0)");
      linea.addColorStop(0.65, "rgba(240,207,134,0.45)");
      linea.addColorStop(1, "rgba(240,207,134,0)");
      ctx.fillStyle = linea;
      ctx.fillRect(0, horizonte, ancho, 1);

      // Polvo
      ctx.fillStyle = "rgba(240,207,134,0.5)";
      polvo.forEach(function (p) {
        if (!sinMovimiento) {
          p.y -= p.v / 60;
          if (p.y < 0) { p.y = 1; p.x = Math.random(); }
        }
        ctx.globalAlpha = 0.25 + 0.5 * Math.sin(p.y * Math.PI);
        ctx.beginPath();
        ctx.arc(p.x * ancho, p.y * alto, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    function bucle(ms) {
      if (visible && !document.hidden) dibujar(ms / 1000);
      requestAnimationFrame(bucle);
    }

    ajustarTamano();
    window.addEventListener("resize", function () { ajustarTamano(); if (sinMovimiento) dibujar(0); });

    if (sinMovimiento) {
      dibujar(0); // una sola imagen fija
    } else {
      // Solo se anima mientras la portada se ve en pantalla
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
      requestAnimationFrame(bucle);
    }

    hero.addEventListener("pointermove", function (e) {
      ratonX = (e.clientX / window.innerWidth) * 2 - 1;
    });
  }

  // ---------- 2) Tablero que se inclina ----------
  const tablero = document.querySelector("[data-tilt]");
  if (tablero && conRaton && !sinMovimiento) {
    hero.addEventListener("pointermove", function (e) {
      const r = tablero.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2);
      const dy = (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2);
      tablero.style.setProperty("--ry", (dx * 9).toFixed(2) + "deg");
      tablero.style.setProperty("--rx", (-dy * 9).toFixed(2) + "deg");
      // Reflejo: posición del ratón dentro del tablero, en %
      tablero.style.setProperty("--gx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      tablero.style.setProperty("--gy", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    });
    hero.addEventListener("pointerleave", function () {
      tablero.style.setProperty("--rx", "0deg");
      tablero.style.setProperty("--ry", "0deg");
    });
  }

  // ---------- 4) Contadores ----------
  // Formatea 50000 como "50,000" (inglés) o "50.000" (español)
  function formatear(n, el) {
    const es = html.dataset.lang === "es";
    const texto = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, es ? "." : ",");
    if (!el.hasAttribute("data-plus")) return texto;
    return es ? "+" + texto : texto + "+";
  }

  const contadores = Array.prototype.slice.call(document.querySelectorAll(".count"));

  function contar(el) {
    const final = Number(el.dataset.to);
    const duracion = 1600;
    const inicio = performance.now();
    el.dataset.done = "";
    function paso(ahora) {
      const t = Math.min((ahora - inicio) / duracion, 1);
      const suave = 1 - Math.pow(1 - t, 3); // empieza rápido y frena al final
      el.textContent = formatear(Math.round(final * suave), el);
      if (t < 1) requestAnimationFrame(paso); else el.dataset.done = "1";
    }
    requestAnimationFrame(paso);
  }

  // Al cambiar de idioma se reescriben las cifras con el separador correcto
  // (las que se están animando ya usan el idioma nuevo en el siguiente paso)
  document.addEventListener("idioma", function () {
    contadores.forEach(function (el) {
      if (sinMovimiento || el.dataset.done === "1") el.textContent = formatear(Number(el.dataset.to), el);
      else if (el.dataset.done === undefined) el.textContent = formatear(0, el);
    });
  });

  if (sinMovimiento) {
    contadores.forEach(function (el) { el.textContent = formatear(Number(el.dataset.to), el); });
  } else {
    contadores.forEach(function (el) { el.textContent = formatear(0, el); });
  }

  // ---------- 3) Aparición al hacer scroll ----------
  const aparecer = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !sinMovimiento) {
    const observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        // Si dentro hay contadores, arrancan ahora
        e.target.querySelectorAll(".count").forEach(function (c) { if (c.dataset.done === undefined) contar(c); });
        observador.unobserve(e.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    aparecer.forEach(function (el) { observador.observe(el); });
  } else {
    aparecer.forEach(function (el) { el.classList.add("is-in"); });
  }

  // Botón "ver todas las funciones" (solo visible en móvil)
  document.querySelectorAll(".more").forEach(function (boton) {
    boton.addEventListener("click", function () {
      const lista = boton.previousElementSibling; // el <dl class="features"> de encima
      lista.classList.add("is-open");
      boton.setAttribute("aria-expanded", "true");
      boton.hidden = true;
    });
  });

  // ---------- 5) Foco de luz en las tarjetas ----------
  if (conRaton) {
    document.querySelectorAll("[data-spot]").forEach(function (tarjeta) {
      tarjeta.addEventListener("pointermove", function (e) {
        const r = tarjeta.getBoundingClientRect();
        tarjeta.style.setProperty("--mx", (e.clientX - r.left) + "px");
        tarjeta.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  // ---------- 6) Barra de progreso, línea de tiempo y menú ----------
  const barra = document.querySelector(".progress");
  const lineas = document.querySelectorAll(".timeline");
  let pendiente = false;

  function alHacerScroll() {
    pendiente = false;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    barra.style.setProperty("--p", max > 0 ? (window.scrollY / max).toFixed(4) : 0);

    lineas.forEach(function (l) {
      const r = l.getBoundingClientRect();
      const progreso = (window.innerHeight * 0.75 - r.top) / r.height;
      l.style.setProperty("--fill", Math.max(0, Math.min(1, progreso)).toFixed(3));
    });
  }
  window.addEventListener("scroll", function () {
    if (!pendiente) { pendiente = true; requestAnimationFrame(alHacerScroll); }
  }, { passive: true });
  alHacerScroll();

  // Marca en el menú la sección que se está viendo
  const enlaces = document.querySelectorAll(".nav a");
  if ("IntersectionObserver" in window) {
    const vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlaces.forEach(function (a) {
          a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    ["about", "projects", "journey", "contact"].forEach(function (id) {
      const s = document.getElementById(id);
      if (s) vigia.observe(s);
    });
  }

  // ---------- 7) Casillas del contacto ----------
  const zona = document.getElementById("squares");
  if (zona && !sinMovimiento) {
    const casilla = window.innerWidth < 600 ? 52 : 72;
    const columnas = Math.ceil(zona.clientWidth / casilla);
    const filas = Math.ceil(zona.clientHeight / casilla);
    const cantidad = Math.min(window.innerWidth < 600 ? 16 : 34, columnas * filas);
    const usadas = {};
    for (let i = 0; i < cantidad; i++) {
      let c, f, clave;
      do {
        c = Math.floor(Math.random() * columnas);
        f = Math.floor(Math.random() * filas);
        clave = c + "-" + f;
      } while (usadas[clave]);
      usadas[clave] = true;
      const s = document.createElement("span");
      s.style.left = c * casilla + "px";
      s.style.top = f * casilla + "px";
      s.style.setProperty("--t", (5 + Math.random() * 6).toFixed(1) + "s");
      s.style.setProperty("--delay", (Math.random() * 8).toFixed(1) + "s");
      if (Math.random() < 0.25) s.style.setProperty("--c", "rgba(212,169,76,0.14)");
      zona.appendChild(s);
    }
  }
})();
