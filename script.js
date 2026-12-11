/* ==========================================================================
   LÓGICA CONECTADA - RED DE CENTROS COMUNITARIOS (3 PANTALLAS)
   ========================================================================== */

// Estado inicial de máquinas (Pantalla 1)
const defaultMachines = [
  {
    id: "M-01",
    name: "Costura Industrial Recta #1",
    status: "busy",
    timeRange: "08:00 - 10:30",
    activity: "En curso: Confección mochila lona",
    freeWindow: "10:30 - 14:00"
  },
  {
    id: "M-02",
    name: "Router CNC Carpintería #1",
    status: "paused",
    timeRange: "Pausada (09:15)",
    activity: "En pausa: Corte repisa madera",
    freeWindow: "11:00 - 16:00"
  },
  {
    id: "M-03",
    name: "Cortadora Láser CO2",
    status: "free",
    timeRange: "Disponible ahora",
    activity: "Sin actividad activa",
    freeWindow: "08:30 - 13:00"
  },
  {
    id: "M-04",
    name: "Estación Reparación Electrónica",
    status: "free",
    timeRange: "Disponible ahora",
    activity: "Sin actividad activa",
    freeWindow: "08:30 - 17:30"
  },
  {
    id: "M-05",
    name: "Remalladora Overlock #2",
    status: "paused",
    timeRange: "Pausada (Ayer)",
    activity: "En pausa: Ajuste bastidor",
    freeWindow: "09:00 - 15:00"
  }
];

// Estado inicial de actividades pausadas (Pantalla 1)
const defaultPaused = [
  {
    id: "PAUSA-101",
    machineNumber: "Máquina M-02 (Router CNC)",
    project: "Corte de piezas silla comunitaria",
    lastUsed: "11 Dic 2026 - 09:15 hrs",
    materialsNote: "Tablero pino 18mm sujeto en mesa + fresa 6mm"
  },
  {
    id: "PAUSA-102",
    machineNumber: "Máquina M-05 (Overlock #2)",
    project: "Reparación carpa feria vecinal",
    lastUsed: "10 Dic 2026 - 17:40 hrs",
    materialsNote: "Lona azul + bobinas hilo poliéster en casillero #4"
  }
];

// Datos de sesiones colectivas (Pantalla 2)
const sessionsData = [
  {
    title: "Sesión programada para: Viernes 18:00 hrs — Taller Colectivo de Reparación Textil y Carpintería",
    updated: "Última actualización hace 1 hora",
    room: "Aula Taller B-02",
    roomDesc: "Ala Sur — Zona de Mesas Amplias y Costura",
    materials: [
      { name: "Hilo de nylon alta resistencia", qty: "8 conos", status: "available" },
      { name: "Agujas industriales #16 y #18", qty: "20 unidades", status: "available" },
      { name: "Tableros terciado 15mm", qty: "3 de 6 requeridos", status: "shortage" },
      { name: "Lijas orbitales grano 120", qty: "12 discos", status: "available" }
    ],
    hasShortage: true,
    shortageSummary: "⚠️ Escasez detectada en el aula: Faltan 3 tableros terciado 15mm para cubrir todos los grupos."
  },
  {
    title: "Sesión programada para: Sábado 10:00 hrs — Ensamble Colectivo de Mobiliario Urbano CNC",
    updated: "Última actualización hace 1 hora",
    room: "Nave Central C-01",
    roomDesc: "Zona de Carpintería Digital y Ensamble",
    materials: [
      { name: "Planchas MDF 18mm", qty: "10 planchas", status: "available" },
      { name: "Cola fría carpintero", qty: "4 litros", status: "available" },
      { name: "Tornillos autoperforantes 2 pulgadas", qty: "300 unidades", status: "available" }
    ],
    hasShortage: false,
    shortageSummary: "✅ Todos los materiales están disponibles y completos en el aula."
  }
];

// Glosario de términos técnicos (Pantalla 3)
const glossaryTerms = [
  {
    term: "Router CNC",
    category: "Carpintería Digital",
    definition: "Máquina controlada por computadora que corta, talla y perfora madera o plástico con alta precisión siguiendo un diseño digital."
  },
  {
    term: "Overlock",
    category: "Costura",
    definition: "Máquina remalladora que cose, recorta el borde de la tela y evita que se deshilache al mismo tiempo."
  },
  {
    term: "Tensión de hilo",
    category: "Costura",
    definition: "Ajuste que controla qué tan apretado pasa el hilo superior e inferior para evitar puntadas sueltas o roturas."
  },
  {
    term: "Multímetro",
    category: "Reparación",
    definition: "Instrumento portátil para medir voltaje, corriente y continuidad eléctrica y detectar cables o piezas dañadas."
  },
  {
    term: "Corte Láser",
    category: "Fabricación Digital",
    definition: "Proceso que usa un rayo láser concentrado para cortar o grabar materiales como madera delgada, acrílico o cartón."
  },
  {
    term: "Soldadura blanda (Estaño)",
    category: "Reparación",
    definition: "Unión de componentes electrónicos derritiendo estaño con un cautín caliente para restablecer conexiones."
  }
];

// Pasos del Asistente IA
const aiSteps = [
  "Paso 1 de 4: Verifica que el área de corte esté despejada y selecciona el material antes de encender el equipo.",
  "Paso 2 de 4: Coloca tus elementos de protección (gafas de seguridad o prensatelas bajado) y revisa el punto cero.",
  "Paso 3 de 4: Inicia la operación a velocidad media durante los primeros 10 segundos para confirmar estabilidad.",
  "Paso 4 de 4: Al terminar o pausar, presiona el botón de parada segura y guarda tus insumos en tu casillero."
];
let currentAiStepIndex = 0;

// ==========================================================================
// INICIALIZACIÓN GLOBAL Y SINCRONIZACIÓN ENTRE PANTALLAS
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  syncAccessibilityState();
  
  // Inicializar Pantalla 1 si existen sus elementos
  if (document.getElementById("machines-table-body")) {
    renderMachinesTable();
    renderPausedActivities();
    calcularGasto();
  }

  // Inicializar Pantalla 2 si existen sus elementos
  if (document.getElementById("session-materials-list")) {
    cambiarSesion(0);
  }

  // Inicializar Pantalla 3 si existen sus elementos
  if (document.getElementById("glossary-results")) {
    filtrarGlosario("");
  }
});

// Mostrar notificaciones (adaptadas si Modo Visual está encendido)
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  const modes = getModes();
  toast.textContent = modes.visual ? `🔔 [ALERTA VISUAL]: ${message}` : message;
  toast.style.display = "block";
  setTimeout(() => {
    toast.style.display = "none";
  }, 3800);
}

// ==========================================================================
// GESTIÓN DE ESTADO DE ACCESIBILIDAD (COMPARTIDO EN LAS 3 PANTALLAS)
// ==========================================================================
function getModes() {
  const saved = localStorage.getItem("red_comunitaria_modes");
  return saved ? JSON.parse(saved) : { voice: false, visual: false, ai: false };
}

function saveModes(modes) {
  localStorage.setItem("red_comunitaria_modes", JSON.stringify(modes));
  syncAccessibilityState();
}

function syncAccessibilityState() {
  const modes = getModes();

  // Aplicar contraste visual global
  if (modes.visual) {
    document.body.classList.add("visual-high-contrast");
  } else {
    document.body.classList.remove("visual-high-contrast");
  }

  // Actualizar resumen en la barra lateral izquierda (todas las pantallas)
  const sidebarBadgeContainer = document.getElementById("sidebar-modes-status");
  if (sidebarBadgeContainer) {
    const activeList = [];
    if (modes.voice) activeList.push("🎙️ Voz");
    if (modes.visual) activeList.push("👁️ Visual");
    if (modes.ai) activeList.push("🤖 Asistente IA");

    sidebarBadgeContainer.innerHTML = activeList.length > 0
      ? activeList.map(m => `<span class="mini-badge">${m}</span>`).join("")
      : `<span class="mini-badge" style="background:#64748B;">Modo Estándar</span>`;
  }

  // Sincronizar interruptores si estamos en Pantalla 3
  const toggleVoice = document.getElementById("toggle-voice");
  if (toggleVoice) {
    toggleVoice.checked = modes.voice;
    document.getElementById("status-voice").textContent = modes.voice ? "Estado: ENCENDIDO (Escuchando comandos)" : "Estado: APAGADO";
    document.getElementById("card-mode-voice").classList.toggle("is-on", modes.voice);
  }

  const toggleVisual = document.getElementById("toggle-visual");
  if (toggleVisual) {
    toggleVisual.checked = modes.visual;
    document.getElementById("status-visual").textContent = modes.visual ? "Estado: ENCENDIDO (Alertas visuales activas)" : "Estado: APAGADO";
    document.getElementById("card-mode-visual").classList.toggle("is-on", modes.visual);
  }

  const toggleAi = document.getElementById("toggle-ai");
  if (toggleAi) {
    toggleAi.checked = modes.ai;
    document.getElementById("status-ai").textContent = modes.ai ? "Estado: ENCENDIDO (Guía paso a paso)" : "Estado: APAGADO";
    document.getElementById("card-mode-ai").classList.toggle("is-on", modes.ai);
  }

  const livePanel = document.getElementById("live-assist-panel");
  if (livePanel) {
    if (modes.ai || modes.voice) {
      livePanel.classList.add("visible");
    } else {
      livePanel.classList.remove("visible");
    }
  }
}

function toggleAccessibilityMode(modeKey) {
  const modes = getModes();
  modes[modeKey] = !modes[modeKey];
  saveModes(modes);

  const labels = {
    voice: "Modo por Voz",
    visual: "Modo Visual",
    ai: "Modo Asistente IA"
  };

  showToast(`${labels[modeKey]} ${modes[modeKey] ? "ACTIVADO" : "DESACTIVADO"}`);

  if (modeKey === "voice" && modes.voice) {
    leerInstruccionVoz("Modo por voz activado. Puedes operar sin usar tus manos.");
  }
}

// ==========================================================================
// FUNCIONES PANTALLA 1: MÁQUINAS, GASTOS Y ACTIVIDADES PAUSADAS
// ==========================================================================
function getMachines() {
  const saved = localStorage.getItem("red_comunitaria_machines");
  return saved ? JSON.parse(saved) : defaultMachines;
}

function getPausedActivities() {
  const saved = localStorage.getItem("red_comunitaria_paused");
  return saved ? JSON.parse(saved) : defaultPaused;
}

function renderMachinesTable() {
  const tbody = document.getElementById("machines-table-body");
  if (!tbody) return;
  const machines = getMachines();

  tbody.innerHTML = machines.map(m => {
    let badgeHtml = "";
    let actionBtn = "";

    if (m.status === "free") {
      badgeHtml = `<span class="badge badge-free">Libre</span>`;
      actionBtn = `<button class="btn-action btn-action-sm" onclick="reservarMaquina('${m.id}')">Reservar</button>`;
    } else if (m.status === "busy") {
      badgeHtml = `<span class="badge badge-busy">En uso</span>`;
      actionBtn = `<button class="btn-secondary btn-action-sm" onclick="pausarMaquinaEspecifica('${m.id}')">Pausar</button>`;
    } else {
      badgeHtml = `<span class="badge badge-pause">En pausa</span>`;
      actionBtn = `<button class="btn-action btn-action-sm" onclick="reanudarMaquina('${m.id}')">Reanudar</button>`;
    }

    return `
      <tr>
        <td><strong>${m.id}</strong><br><span style="font-size:0.84rem;">${m.name}</span></td>
        <td>${badgeHtml}</td>
        <td>${m.timeRange}</td>
        <td>${m.activity}</td>
        <td><strong>${m.freeWindow}</strong></td>
        <td>${actionBtn}</td>
      </tr>
    `;
  }).join("");
}

function renderPausedActivities() {
  const container = document.getElementById("paused-activities-list");
  if (!container) return;
  const paused = getPausedActivities();

  if (paused.length === 0) {
    container.innerHTML = `<p style="font-size:0.88rem; color:var(--text-secondary);">No tienes actividades en pausa actualmente.</p>`;
    return;
  }

  container.innerHTML = paused.map((item, idx) => `
    <div class="paused-item">
      <h4>${item.machineNumber}</h4>
      <div class="paused-meta">
        <div><strong>Proyecto:</strong> ${item.project}</div>
        <div><strong>Última fecha de uso:</strong> ${item.lastUsed}</div>
        <div><strong>Materiales en espera:</strong> ${item.materialsNote}</div>
      </div>
      <button class="btn-action btn-action-sm" onclick="retomarDesdePausa(${idx})">▶️ Retomar Actividad</button>
    </div>
  `).join("");
}

function reservarMaquina(id) {
  const machines = getMachines();
  const target = machines.find(m => m.id === id);
  if (target) {
    target.status = "busy";
    target.timeRange = "En curso (1h turno)";
    target.activity = "En curso: Turno rápido usuario";
    localStorage.setItem("red_comunitaria_machines", JSON.stringify(machines));
    renderMachinesTable();
    showToast(`Turno iniciado en ${target.name}.`);
  }
}

function pausarMaquinaEspecifica(id) {
  const machines = getMachines();
  const paused = getPausedActivities();
  const target = machines.find(m => m.id === id);

  if (target) {
    target.status = "paused";
    target.timeRange = "Pausada ahora";
    target.activity = "En pausa: Materiales en espera";

    paused.unshift({
      id: "PAUSA-" + Math.floor(Math.random() * 900 + 100),
      machineNumber: `Máquina ${target.id} (${target.name})`,
      project: "Actividad comunitaria pausada",
      lastUsed: "11 Dic 2026 - Hace un momento",
      materialsNote: "Materiales asegurados en estación de espera"
    });

    localStorage.setItem("red_comunitaria_machines", JSON.stringify(machines));
    localStorage.setItem("red_comunitaria_paused", JSON.stringify(paused));
    renderMachinesTable();
    renderPausedActivities();
    showToast(`Actividad pausada en ${target.id}. Materiales guardados en espera.`);
  }
}

function pausarActividadActiva() {
  const machines = getMachines();
  const busyMachine = machines.find(m => m.status === "busy");
  if (busyMachine) {
    pausarMaquinaEspecifica(busyMachine.id);
  } else {
    showToast("No hay ninguna máquina en curso para pausar.");
  }
}

function reanudarMaquina(id) {
  const machines = getMachines();
  const target = machines.find(m => m.id === id);
  if (target) {
    target.status = "busy";
    target.timeRange = "Reanudada (1h restante)";
    target.activity = "En curso: Proyecto reanudado";
    localStorage.setItem("red_comunitaria_machines", JSON.stringify(machines));
    renderMachinesTable();
    showToast(`Actividad reanudada en ${target.name}.`);
  }
}

function retomarDesdePausa(index) {
  const paused = getPausedActivities();
  const item = paused[index];
  if (item) {
    paused.splice(index, 1);
    localStorage.setItem("red_comunitaria_paused", JSON.stringify(paused));
    renderPausedActivities();
    showToast(`Retomando "${item.project}" en ${item.machineNumber}.`);
  }
}

function calcularGasto() {
  const select = document.getElementById("calc-machine");
  const hoursInput = document.getElementById("calc-hours");
  if (!select || !hoursInput) return;

  const selectedOption = select.options[select.selectedIndex];
  const hourlyRate = parseFloat(selectedOption.getAttribute("data-rate"));
  const materialBase = parseFloat(selectedOption.getAttribute("data-mat"));
  const hours = Math.max(0.5, parseFloat(hoursInput.value) || 1);

  const machineCost = hourlyRate * hours;
  const energyFee = 0.75 * hours;
  const total = machineCost + materialBase + energyFee;

  document.getElementById("expense-details").innerHTML = `
    <li><span>Uso de máquina (${hours} hrs x $${hourlyRate.toFixed(2)}):</span> <strong>$${machineCost.toFixed(2)}</strong></li>
    <li><span>Kit insumos / materiales base:</span> <strong>$${materialBase.toFixed(2)}</strong></li>
    <li><span>Mantenimiento y energía comunitaria:</span> <strong>$${energyFee.toFixed(2)}</strong></li>
  `;
  document.getElementById("expense-total-amount").textContent = `$${total.toFixed(2)} USD`;
}

// ==========================================================================
// FUNCIONES PANTALLA 2: SESIONES COLECTIVAS Y MATERIALES
// ==========================================================================
function cambiarSesion(index) {
  const session = sessionsData[index];
  if (!session) return;

  document.getElementById("session-title").textContent = session.title;
  document.getElementById("last-update-badge").textContent = `🕒 ${session.updated}`;
  document.getElementById("session-room").textContent = session.room;
  document.getElementById("session-room-desc").textContent = session.roomDesc;

  const listEl = document.getElementById("session-materials-list");
  listEl.innerHTML = session.materials.map(mat => {
    const statusBadge = mat.status === "available"
      ? `<span class="badge badge-free">Disponible (${mat.qty})</span>`
      : `<span class="badge badge-busy">Escasez (${mat.qty})</span>`;
    return `
      <li class="material-row">
        <span><strong>${mat.name}</strong></span>
        ${statusBadge}
      </li>
    `;
  }).join("");

  const alertBox = document.getElementById("stock-alert-container");
  if (session.hasShortage) {
    alertBox.className = "stock-status-box stock-shortage";
    alertBox.innerHTML = `
      <div>
        <strong>Estado de inventario en aula: ESCASEZ PARCIAL</strong>
        <p style="font-size:0.88rem; margin-top:0.2rem;">${session.shortageSummary}</p>
      </div>
      <button class="btn-action btn-action-sm" onclick="solicitarReposicion()">Solicitar Reposición</button>
    `;
  } else {
    alertBox.className = "stock-status-box stock-ok";
    alertBox.innerHTML = `
      <div>
        <strong>Estado de inventario en aula: DISPONIBLE AL 100%</strong>
        <p style="font-size:0.88rem; margin-top:0.2rem;">${session.shortageSummary}</p>
      </div>
    `;
  }
}

function verificarInventario() {
  document.getElementById("last-update-badge").textContent = "🕒 Última actualización hace 1 minuto";
  showToast("Inventario sincronizado con el almacén del aula.");
}

function solicitarReposicion() {
  showToast("Alerta enviada al coordinador de almacén para reponer tableros en Aula B-02.");
}

function confirmarAsistencia() {
  showToast("¡Tu lugar en la sesión colectiva ha sido confirmado!");
}

// ==========================================================================
// FUNCIONES PANTALLA 3: ACCESIBILIDAD Y GLOSARIO TÉCNICO
// ==========================================================================
function siguientePasoIA() {
  currentAiStepIndex = (currentAiStepIndex + 1) % aiSteps.length;
  const text = aiSteps[currentAiStepIndex];
  document.getElementById("ai-step-text").textContent = text;
  if (getModes().voice) {
    leerInstruccionVoz(text);
  }
}

function leerInstruccionVoz(customText) {
  const textToRead = customText || document.getElementById("ai-step-text").textContent;
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = "es-ES";
    window.speechSynthesis.speak(utterance);
  }
  showToast("🔊 Leyendo instrucción en voz alta...");
}

function filtrarGlosario(query) {
  const resultsContainer = document.getElementById("glossary-results");
  if (!resultsContainer) return;

  const q = query.trim().toLowerCase();
  const filtered = glossaryTerms.filter(item =>
    item.term.toLowerCase().includes(q) ||
    item.definition.toLowerCase().includes(q) ||
    item.category.toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    resultsContainer.innerHTML = `<p style="color:var(--text-secondary);">No se encontraron términos para "${query}". Prueba con las sugerencias de arriba.</p>`;
    return;
  }

  resultsContainer.innerHTML = filtered.map(item => `
    <article class="term-card">
      <span class="term-category">${item.category}</span>
      <h4>${item.term}</h4>
      <p>${item.definition}</p>
    </article>
  `).join("");
}

function buscarSugerencia(term) {
  const input = document.getElementById("glossary-search");
  if (input) {
    input.value = term;
    filtrarGlosario(term);
  }
}
