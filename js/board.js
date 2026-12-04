// =========================================================
// Tablero de la portada
// Reproduce la Partida de la Ópera (Paul Morphy, París 1858)
// moviendo piezas SVG con JavaScript, sin librerías.
// =========================================================

(function () {
  const boardEl = document.getElementById("board");
  const movesEl = document.getElementById("moves");
  const replayBtn = document.getElementById("replay");
  if (!boardEl) return;

  const COLUMNAS = "abcdefgh";
  const ESPERA = 1100; // milisegundos entre jugada y jugada

  // Posición inicial: casilla -> pieza (mayúscula = blancas, minúscula = negras)
  const INICIAL = {
    a8: "r", b8: "n", c8: "b", d8: "q", e8: "k", f8: "b", g8: "n", h8: "r",
    a7: "p", b7: "p", c7: "p", d7: "p", e7: "p", f7: "p", g7: "p", h7: "p",
    a2: "P", b2: "P", c2: "P", d2: "P", e2: "P", f2: "P", g2: "P", h2: "P",
    a1: "R", b1: "N", c1: "B", d1: "Q", e1: "K", f1: "B", g1: "N", h1: "R"
  };

  // Jugadas: notación para mostrar y movimientos [origen, destino].
  // El enroque largo mueve dos piezas (rey y torre).
  const JUGADAS = [
    ["e4", [["e2", "e4"]]], ["e5", [["e7", "e5"]]],
    ["Nf3", [["g1", "f3"]]], ["d6", [["d7", "d6"]]],
    ["d4", [["d2", "d4"]]], ["Bg4", [["c8", "g4"]]],
    ["dxe5", [["d4", "e5"]]], ["Bxf3", [["g4", "f3"]]],
    ["Qxf3", [["d1", "f3"]]], ["dxe5", [["d6", "e5"]]],
    ["Bc4", [["f1", "c4"]]], ["Nf6", [["g8", "f6"]]],
    ["Qb3", [["f3", "b3"]]], ["Qe7", [["d8", "e7"]]],
    ["Nc3", [["b1", "c3"]]], ["c6", [["c7", "c6"]]],
    ["Bg5", [["c1", "g5"]]], ["b5", [["b7", "b5"]]],
    ["Nxb5", [["c3", "b5"]]], ["cxb5", [["c6", "b5"]]],
    ["Bxb5+", [["c4", "b5"]]], ["Nbd7", [["b8", "d7"]]],
    ["O-O-O", [["e1", "c1"], ["a1", "d1"]]], ["Rd8", [["a8", "d8"]]],
    ["Rxd7", [["d1", "d7"]]], ["Rxd7", [["d8", "d7"]]],
    ["Rd1", [["h1", "d1"]]], ["Qe6", [["e7", "e6"]]],
    ["Bxd7+", [["b5", "d7"]]], ["Nxd7", [["f6", "d7"]]],
    ["Qb8+", [["b3", "b8"]]], ["Nxb8", [["d7", "b8"]]],
    ["Rd8#", [["d1", "d8"]]]
  ];

  let piezas = {};      // casilla -> elemento de la pieza que hay en ella
  let paso = 0;         // siguiente jugada que se va a hacer
  let temporizador = null;

  // "e4" -> { x: 4, y: 4 } (x = columna desde la izquierda, y = fila desde arriba)
  function coordenadas(casilla) {
    return { x: COLUMNAS.indexOf(casilla[0]), y: 8 - Number(casilla[1]) };
  }

  function colocar(el, casilla) {
    const c = coordenadas(casilla);
    el.style.setProperty("--x", c.x);
    el.style.setProperty("--y", c.y);
  }

  function crearPieza(letra, casilla) {
    const blanca = letra === letra.toUpperCase();
    const el = document.createElement("div");
    el.className = "pc " + (blanca ? "pc--w" : "pc--b");
    el.innerHTML = '<svg viewBox="0 0 45 45" aria-hidden="true"><use href="#p-' + letra.toUpperCase() + '"></use></svg>';
    colocar(el, casilla);
    boardEl.appendChild(el);
    return el;
  }

  // Dos casillas resaltadas para marcar la última jugada
  const resaltes = [document.createElement("div"), document.createElement("div")];
  resaltes.forEach(function (r) { r.className = "hl"; r.hidden = true; boardEl.appendChild(r); });

  // Letras y números de las coordenadas, en los bordes del tablero
  for (let i = 0; i < 8; i++) {
    const letra = document.createElement("span");
    letra.className = "coord";
    letra.textContent = COLUMNAS[i];
    letra.style.left = "calc(" + (i * 12.5) + "% + 12.5% - 10px)";
    letra.style.bottom = "3px";
    boardEl.appendChild(letra);

    const numero = document.createElement("span");
    numero.className = "coord";
    numero.textContent = 8 - i;
    numero.style.left = "3px";
    numero.style.top = "calc(" + (i * 12.5) + "% + 3px)";
    boardEl.appendChild(numero);
  }

  // Lista de jugadas debajo del tablero: "1. e4 e5  2. Nf3 d6 ..."
  const marcas = [];
  for (let i = 0; i < JUGADAS.length; i += 2) {
    const li = document.createElement("li");
    li.innerHTML = '<span class="n">' + (i / 2 + 1) + '.</span>';
    [i, i + 1].forEach(function (j) {
      if (!JUGADAS[j]) return;
      const m = document.createElement("span");
      m.className = "m";
      m.textContent = JUGADAS[j][0];
      li.appendChild(m);
      li.appendChild(document.createTextNode(" "));
      marcas.push(m);
    });
    movesEl.appendChild(li);
  }

  // Pone las piezas en la posición inicial
  function reiniciar() {
    boardEl.querySelectorAll(".pc").forEach(function (el) { el.remove(); });
    piezas = {};
    Object.keys(INICIAL).forEach(function (casilla) {
      piezas[casilla] = crearPieza(INICIAL[casilla], casilla);
    });
    resaltes.forEach(function (r) { r.hidden = true; });
    marcas.forEach(function (m) { m.classList.remove("now"); });
    paso = 0;
  }

  // Hace una jugada: si hay pieza en el destino, es una captura y se quita
  function jugar(n) {
    const movimientos = JUGADAS[n][1];
    movimientos.forEach(function (mov) {
      const origen = mov[0];
      const destino = mov[1];
      const capturada = piezas[destino];
      if (capturada) {
        capturada.classList.add("gone");
        setTimeout(function () { capturada.remove(); }, 350);
      }
      const el = piezas[origen];
      el.classList.add("moving");
      colocar(el, destino);
      setTimeout(function () { el.classList.remove("moving"); }, 500);
      piezas[destino] = el;
      delete piezas[origen];
    });

    // Resalta las casillas de origen y destino de la pieza principal
    colocar(resaltes[0], movimientos[0][0]);
    colocar(resaltes[1], movimientos[0][1]);
    resaltes.forEach(function (r) { r.hidden = false; });

    marcas.forEach(function (m) { m.classList.remove("now"); });
    marcas[n].classList.add("now");
  }

  function siguiente() {
    if (paso >= JUGADAS.length) return; // fin: jaque mate
    jugar(paso);
    paso++;
    temporizador = setTimeout(siguiente, ESPERA);
  }

  function empezar() {
    clearTimeout(temporizador);
    reiniciar();
    temporizador = setTimeout(siguiente, 900);
  }

  // Con "reducir movimiento" activado en el sistema se muestra directamente la posición final
  function mostrarFinal() {
    clearTimeout(temporizador);
    reiniciar();
    for (let i = 0; i < JUGADAS.length; i++) jugar(i);
    paso = JUGADAS.length;
  }

  const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  replayBtn.addEventListener("click", function () {
    if (sinMovimiento) mostrarFinal(); else empezar();
  });

  if (sinMovimiento) mostrarFinal(); else empezar();
})();
