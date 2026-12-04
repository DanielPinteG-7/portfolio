// =========================================================
// Portfolio · Daniel Pinteño Guerra
// 1) Cambio de idioma inglés / español
// 2) Botón para copiar el correo
// 3) Año actual en el pie
// =========================================================

// ---------- 1) Idioma ----------
const html = document.documentElement;
const langButton = document.getElementById("langToggle");

// Lee el idioma guardado. Si el navegador no deja usar localStorage, se usa inglés.
function leerIdiomaGuardado() {
  try {
    return localStorage.getItem("idioma");
  } catch (e) {
    return null;
  }
}

function guardarIdioma(idioma) {
  try {
    localStorage.setItem("idioma", idioma);
  } catch (e) {
    // Si no se puede guardar, no pasa nada: la próxima visita empezará en inglés
  }
}

// Texto que leen los lectores de pantalla para el tablero
function tableroEtiqueta(texto) {
  const tablero = document.getElementById("board");
  if (tablero) tablero.setAttribute("aria-label", texto);
}

// Aplica un idioma: el CSS oculta los textos del otro idioma
function aplicarIdioma(idioma) {
  html.dataset.lang = idioma;
  html.lang = idioma;

  // El botón muestra el idioma AL QUE se cambia
  if (idioma === "en") {
    langButton.textContent = "ES";
    langButton.setAttribute("aria-label", "Cambiar a español");
    tableroEtiqueta("Animated chessboard replaying the Opera Game, Paul Morphy, Paris 1858");
    document.title = "Daniel Pinteño Guerra, web developer";
  } else {
    langButton.textContent = "EN";
    langButton.setAttribute("aria-label", "Switch to English");
    tableroEtiqueta("Tablero animado que reproduce la Partida de la Ópera, Paul Morphy, París 1858");
    document.title = "Daniel Pinteño Guerra, desarrollador web";
  }

  // Avisa a js/effects.js para que reescriba las cifras (50,000 / 50.000)
  document.dispatchEvent(new CustomEvent("idioma", { detail: idioma }));
}

langButton.addEventListener("click", function () {
  const nuevo = html.dataset.lang === "en" ? "es" : "en";
  aplicarIdioma(nuevo);
  guardarIdioma(nuevo);
});

// Al cargar la página: idioma guardado o inglés por defecto
const guardado = leerIdiomaGuardado();
aplicarIdioma(guardado === "es" ? "es" : "en");

// ---------- 2) Copiar el correo ----------
const copyButton = document.getElementById("copyEmail");
const copyStatus = document.getElementById("copyStatus");

copyButton.addEventListener("click", async function () {
  const email = copyButton.dataset.email;
  const esIngles = html.dataset.lang === "en";

  try {
    await navigator.clipboard.writeText(email);
    copyStatus.textContent = esIngles ? "Email copied to clipboard." : "Correo copiado.";
  } catch (e) {
    // Algunos navegadores no permiten copiar: se muestra el correo para copiarlo a mano
    copyStatus.textContent = esIngles ? "Copy it manually: " + email : "Cópialo a mano: " + email;
  }
});

// ---------- 3) Año del pie ----------
document.getElementById("year").textContent = new Date().getFullYear();
