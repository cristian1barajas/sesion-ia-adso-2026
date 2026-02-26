// ================================================
// app.js — Guía de Uso Responsable de IA (ADSO 2026)
// ================================================

(function () {
  "use strict";

  // === UTILIDADES ===

  // Muestra un toast temporal con un mensaje
  function showToast(message) {
    var toast = document.getElementById("toast");
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add("show");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () {
      toast.classList.remove("show");
      setTimeout(function () { toast.hidden = true; }, 300);
    }, 2200);
  }

  // Copia texto al portapapeles
  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        showToast("Copiado al portapapeles");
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
      showToast("Copiado al portapapeles");
    }
  }

  // === ACORDEONES ===

  // Inicializa los acordeones (expand/collapse)
  function initAccordions() {
    var triggers = document.querySelectorAll(".accordion-trigger");
    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var expanded = this.getAttribute("aria-expanded") === "true";
        var panel = this.nextElementSibling;
        this.setAttribute("aria-expanded", String(!expanded));
        panel.hidden = expanded;
      });
    });
  }

  // === BOTONES COPIAR PROMPT ===

  // Configura todos los botones de copiar dentro de los acordeones
  function initCopyButtons() {
    var buttons = document.querySelectorAll(".btn-copy");
    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var panel = this.closest(".accordion-panel");
        var promptBox = panel.querySelector(".prompt-box");
        if (promptBox) {
          copyToClipboard(promptBox.innerText);
        }
      });
    });
  }

  // === CHECKLIST ANTI-ALUCINACIÓN ===

  var CHECKLIST_KEY = "adso-ia-checklist";

  // Carga el estado guardado del checklist desde localStorage
  function loadChecklist() {
    var saved = localStorage.getItem(CHECKLIST_KEY);
    if (!saved) return;
    try {
      var data = JSON.parse(saved);
      var checks = document.querySelectorAll("#checklist-antialucinacion input[type='checkbox']");
      checks.forEach(function (cb) {
        var key = cb.getAttribute("data-check");
        if (data[key]) cb.checked = true;
      });
    } catch (e) { /* ignore */ }
  }

  // Guarda el estado actual del checklist en localStorage
  function saveChecklist() {
    var data = {};
    var checks = document.querySelectorAll("#checklist-antialucinacion input[type='checkbox']");
    checks.forEach(function (cb) {
      data[cb.getAttribute("data-check")] = cb.checked;
    });
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(data));
  }

  // Actualiza la barra de progreso del checklist
  function updateChecklistProgress() {
    var checks = document.querySelectorAll("#checklist-antialucinacion input[type='checkbox']");
    var total = checks.length;
    var checked = 0;
    checks.forEach(function (cb) { if (cb.checked) checked++; });
    var pct = total > 0 ? Math.round((checked / total) * 100) : 0;
    document.getElementById("checklist-progress-fill").style.width = pct + "%";
    document.getElementById("checklist-progress-text").textContent = checked + " de " + total + " completados";
  }

  function initChecklist() {
    loadChecklist();
    updateChecklistProgress();

    var checks = document.querySelectorAll("#checklist-antialucinacion input[type='checkbox']");
    checks.forEach(function (cb) {
      cb.addEventListener("change", function () {
        saveChecklist();
        updateChecklistProgress();
      });
    });

    document.getElementById("btn-reset-checklist").addEventListener("click", function () {
      var checks = document.querySelectorAll("#checklist-antialucinacion input[type='checkbox']");
      checks.forEach(function (cb) { cb.checked = false; });
      saveChecklist();
      updateChecklistProgress();
      showToast("Checklist reiniciado");
    });
  }

  // === PLANNER ===

  var PLANNER_KEY = "adso-ia-planner";
  var PLAN_KEY = "adso-ia-plan";

  // Sesiones base según nivel de avance del aprendiz
  var SESIONES_BASE = {
    nada: [
      { fase: "Comprender", desc: "Leer la guía de aprendizaje, la rúbrica y los recursos del tema. Anotar dudas." },
      { fase: "Investigar", desc: "Consultar fuentes oficiales y usar la IA como tutor para aclarar dudas conceptuales." },
      { fase: "Planear estructura", desc: "Definir la estructura de la evidencia: secciones, entregables, criterios a cubrir." },
      { fase: "Borrador inicial", desc: "Escribir el primer borrador cubriendo al menos el 50% de los criterios de la rúbrica." },
      { fase: "Completar borrador", desc: "Terminar el borrador completo. Incluir código, diagramas o artefactos requeridos." },
      { fase: "Autoevaluación", desc: "Revisar el borrador criterio por criterio contra la rúbrica. Usar checklist anti-alucinación." },
      { fase: "Revisión final", desc: "Corregir errores, verificar fuentes, agregar declaración de uso de IA, formatear y entregar." }
    ],
    basico: [
      { fase: "Profundizar", desc: "Repasar la rúbrica y los conceptos clave. Identificar qué criterios no dominas." },
      { fase: "Planear estructura", desc: "Definir la estructura de la evidencia y los entregables esperados." },
      { fase: "Borrador inicial", desc: "Escribir el primer borrador cubriendo los criterios principales de la rúbrica." },
      { fase: "Completar borrador", desc: "Desarrollar las secciones faltantes. Incluir código, diagramas o artefactos." },
      { fase: "Autoevaluación", desc: "Revisar contra la rúbrica. Verificar fuentes y datos técnicos." },
      { fase: "Revisión final", desc: "Corregir, formatear, agregar declaración de IA y entregar." }
    ],
    borrador: [
      { fase: "Evaluar borrador", desc: "Comparar tu borrador contra cada criterio de la rúbrica. Listar lo que falta." },
      { fase: "Completar vacíos", desc: "Desarrollar las secciones incompletas o débiles. Reforzar con fuentes." },
      { fase: "Verificar datos", desc: "Usar checklist anti-alucinación. Confirmar fuentes y datos técnicos." },
      { fase: "Revisión final", desc: "Corregir estilo, agregar declaración de IA, formatear y entregar." }
    ],
    avanzado: [
      { fase: "Autoevaluación con rúbrica", desc: "Revisar criterio por criterio. Identificar puntos débiles." },
      { fase: "Verificar y pulir", desc: "Verificar fuentes, corregir errores, pasar checklist anti-alucinación." },
      { fase: "Entrega", desc: "Agregar declaración de IA, formatear el documento final y entregar." }
    ]
  };

  // Parsea los bloques de tiempo del usuario en un arreglo de strings
  function parseBloques(texto) {
    return texto
      .split(/[,;\n]+/)
      .map(function (b) { return b.trim(); })
      .filter(function (b) { return b.length > 0; });
  }

  // Genera la tabla HTML del plan de sesiones
  function generarPlan(nombre, fechaLimite, bloques, nivel) {
    var sesiones = SESIONES_BASE[nivel] || SESIONES_BASE.nada;
    var bloquesArr = parseBloques(bloques);

    if (bloquesArr.length === 0) {
      return '<p class="callout callout-warning">Ingresa al menos un bloque de tiempo disponible.</p>';
    }

    var html = '<table class="plan-table"><thead><tr>';
    html += "<th>Sesion</th><th>Bloque sugerido</th><th>Fase</th><th>Objetivo</th>";
    html += "</tr></thead><tbody>";

    var planText = "PLAN DE SESIONES — " + nombre + "\n";
    planText += "Fecha limite: " + fechaLimite + "\n\n";

    sesiones.forEach(function (s, i) {
      var bloque = bloquesArr[i % bloquesArr.length];
      html += "<tr>";
      html += "<td>" + (i + 1) + "</td>";
      html += "<td>" + escapeHtml(bloque) + "</td>";
      html += "<td><strong>" + escapeHtml(s.fase) + "</strong></td>";
      html += "<td>" + escapeHtml(s.desc) + "</td>";
      html += "</tr>";
      planText += "Sesion " + (i + 1) + " | " + bloque + " | " + s.fase + " | " + s.desc + "\n";
    });

    html += "</tbody></table>";

    html += '<p style="margin-top:0.75rem;font-size:0.85rem;color:var(--color-text-muted);">';
    html += "Evidencia: " + escapeHtml(nombre) + " | Fecha limite: " + escapeHtml(fechaLimite);
    html += "</p>";

    // Guardar texto plano para exportación
    document.getElementById("plan-contenido").setAttribute("data-plan-text", planText);

    return html;
  }

  function escapeHtml(str) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(str));
    return div.innerHTML;
  }

  // Guarda los datos del formulario en localStorage
  function savePlannerData() {
    var data = {
      nombre: document.getElementById("evidencia-nombre").value,
      fecha: document.getElementById("fecha-limite").value,
      bloques: document.getElementById("bloques-tiempo").value,
      nivel: document.getElementById("nivel-actual").value
    };
    localStorage.setItem(PLANNER_KEY, JSON.stringify(data));
  }

  // Carga datos del formulario desde localStorage
  function loadPlannerData() {
    var saved = localStorage.getItem(PLANNER_KEY);
    if (!saved) return;
    try {
      var data = JSON.parse(saved);
      document.getElementById("evidencia-nombre").value = data.nombre || "";
      document.getElementById("fecha-limite").value = data.fecha || "";
      document.getElementById("bloques-tiempo").value = data.bloques || "";
      document.getElementById("nivel-actual").value = data.nivel || "nada";
    } catch (e) { /* ignore */ }
  }

  // Carga plan generado previamente
  function loadSavedPlan() {
    var savedPlan = localStorage.getItem(PLAN_KEY);
    if (!savedPlan) return;
    var contenido = document.getElementById("plan-contenido");
    var resultado = document.getElementById("plan-resultado");
    contenido.innerHTML = savedPlan;
    resultado.hidden = false;

    // Restaurar data-plan-text
    var savedText = localStorage.getItem(PLAN_KEY + "-text");
    if (savedText) {
      contenido.setAttribute("data-plan-text", savedText);
    }
  }

  function initPlanner() {
    loadPlannerData();
    loadSavedPlan();

    var form = document.getElementById("planner-form");
    var resultado = document.getElementById("plan-resultado");
    var contenido = document.getElementById("plan-contenido");

    // Guardar datos del formulario al escribir
    ["evidencia-nombre", "fecha-limite", "bloques-tiempo", "nivel-actual"].forEach(function (id) {
      document.getElementById(id).addEventListener("input", savePlannerData);
      document.getElementById(id).addEventListener("change", savePlannerData);
    });

    // Generar plan
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var nombre = document.getElementById("evidencia-nombre").value.trim();
      var fecha = document.getElementById("fecha-limite").value;
      var bloques = document.getElementById("bloques-tiempo").value;
      var nivel = document.getElementById("nivel-actual").value;

      if (!nombre || !fecha || !bloques.trim()) {
        showToast("Completa todos los campos");
        return;
      }

      var html = generarPlan(nombre, fecha, bloques, nivel);
      contenido.innerHTML = html;
      resultado.hidden = false;

      // Guardar plan generado
      localStorage.setItem(PLAN_KEY, html);
      localStorage.setItem(PLAN_KEY + "-text", contenido.getAttribute("data-plan-text") || "");

      showToast("Plan generado");
      resultado.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    // Copiar plan
    document.getElementById("btn-copiar-plan").addEventListener("click", function () {
      var text = contenido.getAttribute("data-plan-text");
      if (text) {
        copyToClipboard(text);
      } else {
        copyToClipboard(contenido.innerText);
      }
    });

    // Exportar plan a .txt
    document.getElementById("btn-exportar-plan").addEventListener("click", function () {
      var text = contenido.getAttribute("data-plan-text") || contenido.innerText;
      var blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "plan-evidencia.txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast("Archivo descargado");
    });

    // Limpiar formulario
    document.getElementById("btn-limpiar-planner").addEventListener("click", function () {
      document.getElementById("evidencia-nombre").value = "";
      document.getElementById("fecha-limite").value = "";
      document.getElementById("bloques-tiempo").value = "";
      document.getElementById("nivel-actual").value = "nada";
      resultado.hidden = true;
      contenido.innerHTML = "";
      localStorage.removeItem(PLANNER_KEY);
      localStorage.removeItem(PLAN_KEY);
      localStorage.removeItem(PLAN_KEY + "-text");
      showToast("Formulario limpiado");
    });
  }

  // === DECLARACIÓN DE USO DE IA ===

  var DECLARACION_KEY = "adso-ia-declaracion";
  var DECLARACION_DEFAULT = document.getElementById("declaracion-texto") ? "" : "";

  function initDeclaracion() {
    var textarea = document.getElementById("declaracion-texto");
    DECLARACION_DEFAULT = textarea.value;

    // Cargar declaración guardada
    var saved = localStorage.getItem(DECLARACION_KEY);
    if (saved) {
      textarea.value = saved;
    }

    // Guardar al editar
    textarea.addEventListener("input", function () {
      localStorage.setItem(DECLARACION_KEY, textarea.value);
    });

    // Copiar declaración
    document.getElementById("btn-copiar-declaracion").addEventListener("click", function () {
      copyToClipboard(textarea.value);
    });

    // Restaurar plantilla por defecto
    document.getElementById("btn-reset-declaracion").addEventListener("click", function () {
      textarea.value = DECLARACION_DEFAULT;
      localStorage.removeItem(DECLARACION_KEY);
      showToast("Plantilla restaurada");
    });
  }

  // === INICIALIZACIÓN ===

  document.addEventListener("DOMContentLoaded", function () {
    initAccordions();
    initCopyButtons();
    initChecklist();
    initPlanner();
    initDeclaracion();
  });
})();
