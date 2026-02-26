// ================================================
// app.js — Presentación: Uso responsable de IA (ADSO 2026)
// Navegación, teclado, localStorage, copiar, imprimir, acordeones.
// ================================================

(function () {
  "use strict";

  // === CONSTANTES Y ESTADO ===
  var STORAGE_KEY = "adso-ia-slide-index";
  var slides = [];
  var currentIndex = 0;
  var totalSlides = 0;

  // === ELEMENTOS DEL DOM ===
  var deck = document.getElementById("deck");
  var counter = document.getElementById("slide-counter");
  var btnPrev = document.getElementById("btn-prev");
  var btnNext = document.getElementById("btn-next");
  var btnPrintOne = document.getElementById("btn-print-one");
  var btnPrintAll = document.getElementById("btn-print-all");
  var liveRegion = document.getElementById("live-region");

  // === NAVEGACIÓN DE DIAPOSITIVAS ===

  // Muestra la diapositiva en el índice dado
  function goTo(index) {
    if (index < 0 || index >= totalSlides) return;

    // Ocultar la actual
    slides[currentIndex].classList.remove("active");

    // Mostrar la nueva
    currentIndex = index;
    slides[currentIndex].classList.add("active");

    // Actualizar contador
    counter.textContent = (currentIndex + 1) + " / " + totalSlides;

    // Actualizar aria-label de cada slide con posición
    slides[currentIndex].setAttribute(
      "aria-label",
      "Diapositiva " + (currentIndex + 1) + " de " + totalSlides + ": " + getSlideTitle(currentIndex)
    );

    // Mover foco al h2 para lectores de pantalla
    var heading = slides[currentIndex].querySelector("h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }

    // Scroll al inicio de la diapositiva (por si estaba scrolleada)
    slides[currentIndex].scrollTop = 0;

    // Guardar en localStorage
    try {
      localStorage.setItem(STORAGE_KEY, String(currentIndex));
    } catch (e) { /* storage full or unavailable */ }
  }

  function next() {
    if (currentIndex < totalSlides - 1) goTo(currentIndex + 1);
  }

  function prev() {
    if (currentIndex > 0) goTo(currentIndex - 1);
  }

  // Obtiene el título de una diapositiva
  function getSlideTitle(index) {
    var h2 = slides[index].querySelector("h2");
    return h2 ? h2.textContent.trim() : "Diapositiva " + (index + 1);
  }

  // === TECLADO ===

  // Manejo de teclas para navegación
  function handleKeyboard(e) {
    // No capturar si el foco está en un input, textarea o select
    var tag = e.target.tagName.toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select") return;

    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        e.preventDefault();
        next();
        break;
      case "ArrowLeft":
      case "PageUp":
        e.preventDefault();
        prev();
        break;
      case "Home":
        e.preventDefault();
        goTo(0);
        break;
      case "End":
        e.preventDefault();
        goTo(totalSlides - 1);
        break;
    }
  }

  // === NOTIFICACIÓN ACCESIBLE ===

  // Anuncia un mensaje para lectores de pantalla y visualmente
  function announce(message) {
    liveRegion.textContent = message;
    // Limpiar después de un momento para que se pueda reanunciar el mismo texto
    setTimeout(function () {
      liveRegion.textContent = "";
    }, 3000);
  }

  // === COPIAR AL PORTAPAPELES ===

  function copyToClipboard(text, btn) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showCopyFeedback(btn);
      });
    } else {
      // Fallback para navegadores sin Clipboard API
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showCopyFeedback(btn);
    }
  }

  // Feedback visual en el botón de copiar
  function showCopyFeedback(btn) {
    var original = btn.textContent;
    btn.textContent = "Copiado";
    btn.disabled = true;
    announce("Copiado al portapapeles");
    setTimeout(function () {
      btn.textContent = original;
      btn.disabled = false;
    }, 1500);
  }

  // Inicializa los botones de copiar
  function initCopyButtons() {
    var buttons = document.querySelectorAll(".btn-copy");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        // Buscar el code block hermano más cercano
        var wrapper = this.closest(".code-block-wrapper");
        if (wrapper) {
          var codeEl = wrapper.querySelector("code");
          if (codeEl) {
            copyToClipboard(codeEl.textContent, this);
          }
        }
      });
    });
  }

  // === IMPRESIÓN ===

  // Imprime solo la diapositiva actual
  function printCurrent() {
    document.body.classList.add("print-current");
    window.print();
  }

  // Imprime todas las diapositivas
  function printAll() {
    document.body.classList.remove("print-current");
    window.print();
  }

  // Limpiar clase de impresión al terminar
  function cleanupPrint() {
    document.body.classList.remove("print-current");
  }

  // === ACORDEONES ===

  // Inicializa acordeones expandibles/colapsables
  function initAccordions() {
    var triggers = document.querySelectorAll(".accordion-trigger");
    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function (e) {
        e.stopPropagation(); // Evitar conflicto con otras interacciones
        var expanded = this.getAttribute("aria-expanded") === "true";
        var panel = this.nextElementSibling;
        this.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    });
  }

  // === RESTAURAR ESTADO DESDE LOCALSTORAGE ===

  function restoreState() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved !== null) {
        var idx = parseInt(saved, 10);
        if (!isNaN(idx) && idx >= 0 && idx < totalSlides) {
          return idx;
        }
      }
    } catch (e) { /* ignore */ }
    return 0;
  }

  // === INICIALIZACIÓN ===

  function init() {
    slides = Array.from(deck.querySelectorAll(".slide"));
    totalSlides = slides.length;

    if (totalSlides === 0) return;

    // Restaurar la diapositiva guardada
    var startIndex = restoreState();

    // Asegurarse de que solo la primera tenga la clase active inicialmente
    slides.forEach(function (s) { s.classList.remove("active"); });

    // Ir a la diapositiva guardada (o la primera)
    slides[startIndex].classList.add("active");
    currentIndex = startIndex;
    counter.textContent = (currentIndex + 1) + " / " + totalSlides;

    // Listeners de botones
    btnPrev.addEventListener("click", prev);
    btnNext.addEventListener("click", next);
    btnPrintOne.addEventListener("click", printCurrent);
    btnPrintAll.addEventListener("click", printAll);

    // Teclado
    document.addEventListener("keydown", handleKeyboard);

    // Limpiar clase de impresión al cerrar el diálogo
    window.addEventListener("afterprint", cleanupPrint);

    // Acordeones
    initAccordions();

    // Botones de copiar
    initCopyButtons();
  }

  // Ejecutar cuando el DOM esté listo
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
