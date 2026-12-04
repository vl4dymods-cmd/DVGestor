const LOCAL_STATE_KEY = "dv-gestor.data.v1";
const LEGACY_CLIENT_KEYS = ["dv-gestor.clients.v1", "motorhaus.clients.v1"];
const CLOUD_WORKSPACE_KEY = "dv-gestor.cloud-workspace.v1";
const CLOUD_BASELINE_KEY_PREFIX = "dv-gestor.cloud-baseline.v1.";
const DELETED_MODELS_KEY = "dv-gestor.deleted-models.v1";
const DELETED_BRANDS_KEY = "dv-gestor.deleted-brands.v1";
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{1,28}[a-z0-9]$/;
const INVITE_CODE_PATTERN = /^[a-z0-9#$%&]{6}$/;
const config = window.DV_GESTOR_CONFIG || {};
const hasCloudSettings = Boolean(config.supabaseUrl || config.supabaseAnonKey);
const cloudSettingsValid =
  typeof config.supabaseUrl === "string" &&
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(config.supabaseUrl) &&
  typeof config.supabaseAnonKey === "string" &&
  config.supabaseAnonKey.length > 20 &&
  !config.supabaseAnonKey.includes("PEGAR");
const supabaseClient = cloudSettingsValid && window.supabase
  ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
  : null;

const clientList = document.querySelector("#client-list");
const clientTotal = document.querySelector("#client-total");
const headingCount = document.querySelector("#heading-count");
const navCount = document.querySelector("#nav-count");
const resultsLabel = document.querySelector("#results-label");
const footerCount = document.querySelector("#footer-count");
const emptyState = document.querySelector("#empty-state");
const emptyTitle = document.querySelector("#empty-title");
const emptyCopy = document.querySelector("#empty-copy");
const dialog = document.querySelector("#client-dialog");
const form = document.querySelector("#client-form");
const formError = document.querySelector("#form-error");
const toast = document.querySelector("#toast");
const saveButton = document.querySelector("#save-client");
const authDialog = document.querySelector("#auth-dialog");
const authForm = document.querySelector("#auth-form");
const authError = document.querySelector("#auth-error");
const authButton = document.querySelector("#auth-button");
const authModeToggle = document.querySelector("#auth-mode-toggle");
const authSubmit = document.querySelector("#auth-submit");
const authCredentials = document.querySelector("#auth-credentials");
const authWorkspaceField = document.querySelector("#workspace-name-field");
const authInviteField = document.querySelector("#workspace-invite-field");
const authJoinPanel = document.querySelector("#workspace-join-panel");
const authJoinCode = document.querySelector("#join-workspace-code");
const authJoinError = document.querySelector("#workspace-join-error");
const authJoinButton = document.querySelector("#join-workspace-button");
const workspaceInviteButton = document.querySelector("#workspace-invite-button");
const workspaceInviteDialog = document.querySelector("#workspace-invite-dialog");
const workspaceInviteResult = document.querySelector("#workspace-invite-result");
const workspaceInviteError = document.querySelector("#workspace-invite-error");
const workspaceInviteGenerateButton = document.querySelector("#generate-workspace-invite");
const workspaceInviteCopyButton = document.querySelector("#copy-workspace-invite");
const workspaceInviteCloseButton = document.querySelector("#close-workspace-invite");
const storageStatus = document.querySelector("#storage-status");
const storageMessage = document.querySelector("#storage-message");
const profileMode = document.querySelector("#profile-mode");
const cloudSaveButton = document.querySelector("#cloud-save-button");
const cloudReloadButton = document.querySelector("#cloud-reload-button");
const vehicleList = document.querySelector("#vehicle-list");
const vehicleSearchInput = document.querySelector("#vehicle-search");
const vehicleBrandSelect = document.querySelector("#vehicle-brand");
const vehicleModelSelect = document.querySelector("#vehicle-model");
const vehicleClientSelect = document.querySelector("#vehicle-client");
const vehicleDialog = document.querySelector("#vehicle-dialog");
const vehicleForm = document.querySelector("#vehicle-form");
const vehicleError = document.querySelector("#vehicle-error");
const brandDialog = document.querySelector("#brand-dialog");
const brandForm = document.querySelector("#brand-form");
const brandError = document.querySelector("#brand-error");
const modelDialog = document.querySelector("#model-dialog");
const modelForm = document.querySelector("#model-form");
const modelError = document.querySelector("#model-error");
const clientSearchInput = document.querySelector("#client-search");
const appointmentDialog = document.querySelector("#appointment-dialog");
const appointmentForm = document.querySelector("#appointment-form");
const appointmentError = document.querySelector("#appointment-error");
const appointmentDateInput = document.querySelector("#appointment-date");
const appointmentClientSelect = document.querySelector("#appointment-client");
const appointmentVehicleSelect = document.querySelector("#appointment-vehicle");
const appointmentList = document.querySelector("#appointment-list");
const calendarGrid = document.querySelector("#calendar-grid");
const calendarMonthLabel = document.querySelector("#calendar-month-label");
const selectedDayTitle = document.querySelector("#selected-day-title");
const homeNextContent = document.querySelector("#home-next-content");
const transferDialog = document.querySelector("#vehicle-transfer-dialog");
const transferForm = document.querySelector("#vehicle-transfer-form");
const transferClientSelect = document.querySelector("#vehicle-transfer-client");
const transferError = document.querySelector("#vehicle-transfer-error");
const presenceWrap = document.querySelector("#presence-wrap");
const presenceButton = document.querySelector("#presence-button");
const presencePanel = document.querySelector("#presence-panel");
const recordDialog = document.querySelector("#vehicle-record-dialog");
const recordList = document.querySelector("#vehicle-record-list");
const recordEntryDialog = document.querySelector("#record-entry-dialog");
const recordEntryForm = document.querySelector("#record-entry-form");
const recordEntryClientSelect = document.querySelector("#record-entry-client");
const recordEntryError = document.querySelector("#record-entry-error");
const closeAppointmentDialog = document.querySelector("#close-appointment-dialog-final");
const closeAppointmentForm = document.querySelector("#close-appointment-form");
const closeAppointmentError = document.querySelector("#close-appointment-error");
const stockDialog = document.querySelector("#stock-dialog");
const stockForm = document.querySelector("#stock-form");
const stockError = document.querySelector("#stock-error");
const stockSearchInput = document.querySelector("#stock-search");
const stockList = document.querySelector("#stock-list");
const codiceDialog = document.querySelector("#codice-dialog");
const codiceGrid = document.querySelector("#codice-grid");
const codiceSearchInput = document.querySelector("#codice-search");
const codiceEntryDialog = document.querySelector("#codice-entry-dialog");
const codiceEntryForm = document.querySelector("#codice-entry-form");
const codiceEntryError = document.querySelector("#codice-entry-error");
const codiceCardDialog = document.querySelector("#codice-card-dialog");
const codiceCardForm = document.querySelector("#codice-card-form");
const codiceCardBrandSelect = document.querySelector("#codice-card-brand");
const codiceCardModelSelect = document.querySelector("#codice-card-model");
const codiceCardError = document.querySelector("#codice-card-error");

let clients = [];
let brands = [];
let models = [];
let vehicles = [];
let appointments = [];
let stockItems = [];
let codiceCards = [];
let editingId = null;
let editingVehicleId = null;
let editingAppointmentId = null;
let editingStockId = null;
let editingCodiceCardId = null;
let activeCodiceVehicleId = null;
let editingCodiceEntryId = null;
let activePage = "home";
const today = new Date();
let calendarMonth = new Date(today.getFullYear(), today.getMonth(), 1);
let selectedAppointmentDate = dateKey(today);
let expandedClientIds = new Set();
let toastTimeout;
let authMode = "sign-in";
let activeUserId = null;
let pendingSessionUserId = null;
let pendingSessionLoad = null;
let workspaceId = null;
let workspaceRole = null;
let cloudBaseline = null;
let isSavingCloud = false;
let transferringVehicleId = null;
let activeRecordVehicleId = null;
let closingAppointmentId = null;
let stockItemsSupported = false;
let stockPriceSupported = false;
let modelYearSupported = false;
let codiceCardsSupported = false;
let presenceChannel = null;
let connectedUsers = new Map();

function showToast(message, isError = false) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.toggle("error", isError);
  toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 4500);
}

function setConnectionStatus(message, state) {
  storageMessage.textContent = message;
  storageStatus.classList.toggle("local", state === "local");
  storageStatus.classList.toggle("offline", state === "offline");
  storageStatus.classList.toggle("pending", state === "pending");
  profileMode.textContent = !hasCloudSettings
    ? "Almacenamiento local"
    : workspaceId
      ? "Nube · guardado manual"
      : "Sesión no iniciada";
  document.querySelector("#persistence-note").textContent = workspaceId
    ? "Los cambios se envían a la nube al pulsar Guardar."
    : "Los datos se guardan automáticamente en este dispositivo.";
  updateCloudControls();
}

function updateCloudControls() {
  const cloudSessionActive = Boolean(hasCloudSettings && supabaseClient && workspaceId);
  cloudSaveButton.hidden = !cloudSessionActive;
  cloudReloadButton.hidden = !cloudSessionActive;
  workspaceInviteButton.hidden = !cloudSessionActive || workspaceRole !== "owner";
  cloudSaveButton.disabled = !cloudSessionActive || isSavingCloud || !hasUnsavedCloudChanges();
  cloudReloadButton.disabled = !cloudSessionActive || isSavingCloud;
  cloudSaveButton.textContent = isSavingCloud ? "Guardando…" : "Guardar";
}

function hasUnsavedCloudChanges() {
  return Boolean(cloudBaseline && !sameState(cloudBaseline, currentState()));
}

function currentState() {
  return { clients, brands, models, vehicles, appointments, stockItems, codiceCards };
}

function normalizeState(state) {
  const normalized = emptyLocalState();
  for (const key of Object.keys(normalized)) {
    normalized[key] = [...(state[key] || [])].sort((a, b) => a.id.localeCompare(b.id));
  }
  return normalized;
}

function sameValue(first, second) {
  return JSON.stringify(first) === JSON.stringify(second);
}

function sameState(first, second) {
  return sameValue(normalizeState(first), normalizeState(second));
}

function readDeletedIds(key) {
  try {
    const value = JSON.parse(window.localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function addDeletedId(key, id) {
  const ids = readDeletedIds(key);
  if (!ids.includes(id)) {
    window.localStorage.setItem(key, JSON.stringify([...ids, id]));
  }
}

function clearDeletedIds(key, ids) {
  if (!ids.length) return;
  window.localStorage.removeItem(key);
}

function setCloudBaseline(state) {
  cloudBaseline = normalizeState(state);
  if (!workspaceId) return;
  try {
    window.localStorage.setItem(`${CLOUD_BASELINE_KEY_PREFIX}${workspaceId}`, JSON.stringify(cloudBaseline));
    window.localStorage.setItem(CLOUD_WORKSPACE_KEY, workspaceId);
  } catch (error) {
    console.error("No se pudo guardar la referencia local de sincronización.", error);
    showToast("La nube se cargó, pero no se pudo guardar la referencia local de sincronización.", true);
  }
  updateCloudControls();
}

function createId() {
  if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function emptyLocalState() {
  return { clients: [], brands: [], models: [], vehicles: [], appointments: [], stockItems: [], codiceCards: [] };
}

function parseLocalState(rawState) {
  const parsed = JSON.parse(rawState);
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("El formato de la base local no es válido.");
  }
  const state = emptyLocalState();
  for (const key of Object.keys(state)) {
    if (parsed[key] !== undefined && !Array.isArray(parsed[key])) {
      throw new Error(`El formato de ${key} en la base local no es válido.`);
    }
    if (Array.isArray(parsed[key])) state[key] = parsed[key];
  }
  return state;
}

function readLocalState(includeLegacy = true) {
  try {
    const storedState = window.localStorage.getItem(LOCAL_STATE_KEY);
    const state = storedState === null ? emptyLocalState() : parseLocalState(storedState);
    if (!includeLegacy) return state;
    const byId = new Map(state.clients.map((client) => [client.id, client]));
    for (const key of LEGACY_CLIENT_KEYS) {
      const stored = window.localStorage.getItem(key);
      if (stored === null) continue;
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) throw new Error(`El formato de ${key} no es válido.`);
      for (const client of parsed) {
        if (client && typeof client.id === "string") byId.set(client.id, client);
      }
    }
    state.clients = Array.from(byId.values()).filter((client) =>
      typeof client.firstName === "string" &&
      typeof client.lastName === "string" &&
      typeof client.phone === "string" &&
      typeof client.createdAt === "string"
    );
    return state;
  } catch (error) {
    console.error("No se pudieron leer los datos guardados en este dispositivo.", error);
    showToast("No se pudieron cargar los datos locales. Revisa el almacenamiento del navegador.", true);
    return emptyLocalState();
  }
}

function writeLocalState(nextState) {
  try {
    nextState = { ...nextState, stockItems: nextState.stockItems || stockItems };
    nextState = { ...nextState, codiceCards: nextState.codiceCards || codiceCards };
    window.localStorage.setItem(LOCAL_STATE_KEY, JSON.stringify(nextState));
    for (const key of LEGACY_CLIENT_KEYS) window.localStorage.removeItem(key);
    applyLocalState(nextState);
    renderAll();
    if (workspaceId) {
      storageMessage.textContent = hasUnsavedCloudChanges()
        ? "Cambios pendientes · pulsa Guardar"
        : "Datos sincronizados";
      storageStatus.classList.remove("offline", "local");
      storageStatus.classList.toggle("pending", hasUnsavedCloudChanges());
      updateCloudControls();
    }
    return true;
  } catch (error) {
    console.error("No se pudieron guardar los datos en este dispositivo.", error);
    showToast("No se pudieron guardar los cambios. Revisa el almacenamiento del navegador.", true);
    return false;
  }
}

function readLocalStateForImport() {
  try {
    const storedState = window.localStorage.getItem(LOCAL_STATE_KEY);
    const state = storedState === null ? emptyLocalState() : parseLocalState(storedState);
    const savedClients = new Map(state.clients.map((client) => [client.id, client]));
    for (const key of LEGACY_CLIENT_KEYS) {
      const stored = window.localStorage.getItem(key);
      if (stored === null) continue;
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) throw new Error(`El formato de ${key} no es válido.`);
      for (const client of parsed) {
        if (
          client &&
          typeof client.firstName === "string" &&
          typeof client.lastName === "string" &&
          typeof client.phone === "string"
        ) {
          savedClients.set(client.id || `${client.firstName}:${client.lastName}:${client.phone}`, client);
        }
      }
    }
    state.clients = Array.from(savedClients.values());
    return state;
  } catch (error) {
    console.error("No se pudieron preparar los datos locales para sincronizarlos.", error);
    showToast("No se importaron los datos anteriores. Revisa el almacenamiento local antes de continuar.", true);
    return null;
  }
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function getInitials(firstName, lastName) {
  return `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`.toUpperCase();
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateKey(value) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatAppointmentDate(value, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) {
  const formatted = new Intl.DateTimeFormat("es-AR", options).format(parseDateKey(value));
  return formatted.charAt(0).toLocaleUpperCase("es") + formatted.slice(1);
}

function getBrandName(brandId) {
  const brand = brands.find((item) => item.id === brandId);
  return brand ? brand.name : "Marca desconocida";
}

function getModelName(modelId) {
  const model = models.find((item) => item.id === modelId);
  return model ? model.name : "Modelo desconocido";
}

function getClientName(clientId) {
  const client = clients.find((item) => item.id === clientId);
  return client ? `${client.firstName} ${client.lastName}` : "Cliente desconocido";
}

function getVehicleTitle(vehicle) {
  return `${getBrandName(vehicle.brandId)} ${getModelName(vehicle.modelId)}`;
}

function vehicleCardMarkup(vehicle) {
  return `
    <article class="client-vehicle-card">
      <strong>${escapeHtml(getVehicleTitle(vehicle))}${vehicle.year ? ` · ${escapeHtml(String(vehicle.year))}` : ""}</strong>
      <small>Patente ${escapeHtml(vehicle.licensePlate)}</small>
      <div class="vehicle-card-actions">
        <button class="text-action" type="button" data-action="open-record" data-id="${escapeHtml(vehicle.id)}">Ficha técnica</button>
        <button class="text-action" type="button" data-action="edit-vehicle" data-id="${escapeHtml(vehicle.id)}">Editar</button>
        <button class="text-action" type="button" data-action="transfer-vehicle" data-id="${escapeHtml(vehicle.id)}">Transferir</button>
        <button class="text-action danger-action" type="button" data-action="delete-vehicle" data-id="${escapeHtml(vehicle.id)}">Quitar</button>
      </div>
    </article>
  `;
}

function renderClients() {
  const query = clientSearchInput.value.trim().toLocaleLowerCase("es");
  const visibleClients = clients.filter((client) =>
    `${client.firstName} ${client.lastName} ${client.phone}`.toLocaleLowerCase("es").includes(query)
  );

  clientTotal.textContent = String(clients.length);
  headingCount.textContent = String(clients.length);
  navCount.textContent = String(clients.length);
  document.querySelector("#vehicle-total").textContent = String(vehicles.length);
  document.querySelector("#vehicle-nav-count").textContent = String(vehicles.length);
  resultsLabel.textContent = `${visibleClients.length} ${visibleClients.length === 1 ? "cliente" : "clientes"}`;
  footerCount.textContent = `Mostrando ${visibleClients.length} de ${clients.length} ${clients.length === 1 ? "cliente" : "clientes"}`;
  clientList.innerHTML = visibleClients.map((client) => {
    const clientVehicles = vehicles.filter((vehicle) => vehicle.clientId === client.id);
    const vehiclesExpanded = expandedClientIds.has(client.id);
    const vehicleDetails = vehiclesExpanded ? `
      <tr class="client-vehicles-row">
        <td colspan="5">
          <div class="client-vehicles-content">
            <div class="client-vehicles-list">
              ${clientVehicles.length
                ? clientVehicles.map(vehicleCardMarkup).join("")
                : '<p class="client-vehicles-empty">Este cliente todavía no tiene vehículos.</p>'}
            </div>
            <button class="button button-outline subrow-add" type="button" data-action="assign-vehicle" data-client-id="${escapeHtml(client.id)}">Asignar vehículo</button>
          </div>
        </td>
      </tr>
    ` : "";

    return `
      <tr>
        <td>
          <div class="client-name-cell">
            <span class="client-avatar">${escapeHtml(getInitials(client.firstName, client.lastName))}</span>
            <span class="client-name-text">
              <strong>${escapeHtml(client.firstName)} ${escapeHtml(client.lastName)}</strong>
              <small>Cliente</small>
            </span>
          </div>
        </td>
        <td class="phone-cell">${escapeHtml(client.phone)}</td>
        <td><button class="vehicle-count-button" type="button" data-action="toggle-vehicles" data-id="${escapeHtml(client.id)}">${clientVehicles.length} ${clientVehicles.length === 1 ? "vehículo" : "vehículos"} ${vehiclesExpanded ? "−" : "+"}</button></td>
        <td class="date-cell">${escapeHtml(formatDate(client.createdAt))}</td>
        <td>
          <div class="row-actions">
            <button class="icon-button" type="button" data-action="edit" data-id="${escapeHtml(client.id)}" aria-label="Editar ${escapeHtml(client.firstName)} ${escapeHtml(client.lastName)}" title="Editar">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m13.5 3.5 3 3m-11 9.5-1 4 4-1L17.1 10a2.1 2.1 0 0 0-3-3L5.5 15Z"/></svg>
            </button>
            <button class="icon-button delete" type="button" data-action="delete" data-id="${escapeHtml(client.id)}" aria-label="Eliminar ${escapeHtml(client.firstName)} ${escapeHtml(client.lastName)}" title="Eliminar">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 5.5h13m-11 0 .7 11h7.6l.7-11m-7-3h4l1 3h-6l1-3Zm1 6v5m4-5v5"/></svg>
            </button>
          </div>
        </td>
      </tr>
      ${vehicleDetails}
    `;
  }).join("");

  const noMatches = clients.length > 0 && visibleClients.length === 0;
  emptyState.classList.toggle("visible", visibleClients.length === 0);
  clientList.hidden = visibleClients.length === 0;
  if (noMatches) {
    emptyTitle.textContent = "No encontramos coincidencias";
    emptyCopy.textContent = "Prueba con otro nombre, apellido o número telefónico.";
    document.querySelector("#empty-add").hidden = true;
  } else {
    emptyTitle.textContent = "Tu base de clientes comienza aquí";
    emptyCopy.textContent = "Agrega tu primer cliente para tener sus datos siempre a mano.";
    document.querySelector("#empty-add").hidden = false;
  }
}

function renderVehiclePage() {
  const query = vehicleSearchInput.value.trim().toLocaleLowerCase("es");
  const visibleVehicles = vehicles.filter((vehicle) =>
    `${getVehicleTitle(vehicle)} ${vehicle.year || ""} ${vehicle.licensePlate} ${getClientName(vehicle.clientId)}`
      .toLocaleLowerCase("es")
      .includes(query)
  );
  document.querySelector("#vehicles-heading-count").textContent = String(vehicles.length);
  document.querySelector("#brand-total").textContent = String(brands.length);
  document.querySelector("#model-total").textContent = String(models.length);
  document.querySelector("#vehicle-results-label").textContent = `${visibleVehicles.length} ${visibleVehicles.length === 1 ? "vehículo" : "vehículos"}`;
  document.querySelector("#vehicle-footer-count").textContent = `Mostrando ${visibleVehicles.length} de ${vehicles.length} ${vehicles.length === 1 ? "vehículo" : "vehículos"}`;
  vehicleList.innerHTML = visibleVehicles.map((vehicle) => `
    <tr>
      <td>
        <div class="client-name-cell">
          <span class="client-avatar vehicle-avatar">${escapeHtml(getInitials(getBrandName(vehicle.brandId), getModelName(vehicle.modelId)))}</span>
          <span class="client-name-text">
            <strong>${escapeHtml(getVehicleTitle(vehicle))}</strong>
            <small>${vehicle.year ? escapeHtml(String(vehicle.year)) : "Año no especificado"}</small>
          </span>
        </div>
      </td>
      <td class="plate-cell">${escapeHtml(vehicle.licensePlate)}</td>
      <td class="phone-cell">${escapeHtml(getClientName(vehicle.clientId))}</td>
      <td>
        <div class="row-actions">
          <button class="icon-button" type="button" data-action="edit-vehicle" data-id="${escapeHtml(vehicle.id)}" aria-label="Editar ${escapeHtml(getVehicleTitle(vehicle))}" title="Editar">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m13.5 3.5 3 3m-11 9.5-1 4 4-1L17.1 10a2.1 2.1 0 0 0-3-3L5.5 15Z"/></svg>
          </button>
          <button class="icon-button" type="button" data-action="open-record" data-id="${escapeHtml(vehicle.id)}" aria-label="Abrir ficha técnica" title="Ficha técnica">≡</button>
          <button class="icon-button" type="button" data-action="transfer-vehicle" data-id="${escapeHtml(vehicle.id)}" aria-label="Transferir ${escapeHtml(getVehicleTitle(vehicle))}" title="Transferir dueño">⇄</button>
          <button class="icon-button delete" type="button" data-action="delete-vehicle" data-id="${escapeHtml(vehicle.id)}" aria-label="Eliminar ${escapeHtml(getVehicleTitle(vehicle))}" title="Eliminar">
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 5.5h13m-11 0 .7 11h7.6l.7-11m-7-3h4l1 3h-6l1-3Zm1 6v5m4-5v5"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join("");
  const noMatches = vehicles.length > 0 && visibleVehicles.length === 0;
  document.querySelector("#vehicle-empty-state").classList.toggle("visible", visibleVehicles.length === 0);
  vehicleList.hidden = visibleVehicles.length === 0;
  document.querySelector("#vehicle-empty-title").textContent = noMatches
    ? "No encontramos coincidencias"
    : "Todavía no hay vehículos registrados";
  document.querySelector("#vehicle-empty-copy").textContent = noMatches
    ? "Prueba con otra patente, marca, modelo o cliente."
    : "Primero crea marcas y modelos; luego registra una unidad y asígnala a un cliente.";
  document.querySelector("#vehicle-empty-add").hidden = noMatches;
  renderCatalog();
}

function renderCatalog() {
  const sortedBrands = [...brands].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const sortedModels = [...models].sort((a, b) =>
    getBrandName(a.brandId).localeCompare(getBrandName(b.brandId), "es") || a.name.localeCompare(b.name, "es")
  );
  document.querySelector("#brands-count").textContent = `${brands.length} ${brands.length === 1 ? "marca registrada" : "marcas registradas"}`;
  document.querySelector("#models-count").textContent = `${models.length} ${models.length === 1 ? "modelo registrado" : "modelos registrados"}`;
  document.querySelector("#brand-list").innerHTML = sortedBrands.map((brand) => `
    <div class="catalog-row">
      <div><strong>${escapeHtml(brand.name)}</strong><small>${models.filter((model) => model.brandId === brand.id).length} modelos</small></div>
      <button class="icon-button delete" type="button" data-catalog-action="delete-brand" data-id="${escapeHtml(brand.id)}" aria-label="Eliminar marca ${escapeHtml(brand.name)}" title="Eliminar marca">×</button>
    </div>
  `).join("");
  document.querySelector("#model-list").innerHTML = sortedModels.map((model) => `
    <div class="catalog-row">
      <div><strong>${escapeHtml(model.name)}${model.year ? ` · ${escapeHtml(String(model.year))}` : ""}</strong><small>${escapeHtml(getBrandName(model.brandId))}</small></div>
      <button class="icon-button delete" type="button" data-catalog-action="delete-model" data-id="${escapeHtml(model.id)}" aria-label="Eliminar modelo ${escapeHtml(model.name)}" title="Eliminar modelo">×</button>
    </div>
  `).join("");
  document.querySelector("#brand-empty").hidden = brands.length > 0;
  document.querySelector("#model-empty").hidden = models.length > 0;
}

function getAppointmentClientLabel(appointment) {
  if (!appointment.clientId) return "Sin cliente asignado";
  const client = clients.find((item) => item.id === appointment.clientId);
  return client ? `${client.firstName} ${client.lastName}` : "Cliente no disponible";
}

function getAppointmentVehicleLabel(appointment) {
  if (!appointment.vehicleId) return "Sin vehículo asignado";
  const vehicle = vehicles.find((item) => item.id === appointment.vehicleId);
  return vehicle
    ? `${getVehicleTitle(vehicle)} · ${vehicle.licensePlate}`
    : "Vehículo no disponible";
}

function renderHomeStockAlert() {
  const lowStockItems = stockItems
    .filter((item) => item.quantity <= item.minimum)
    .sort((first, second) => first.quantity - second.quantity || first.name.localeCompare(second.name, "es"));
  const alert = document.querySelector("#home-stock-alert");
  const copy = document.querySelector("#home-stock-alert-copy");
  if (!alert || !copy) return;
  alert.hidden = lowStockItems.length === 0;
  if (!lowStockItems.length) return;
  const count = lowStockItems.length;
  const names = lowStockItems.slice(0, 3).map((item) =>
    `${item.name} (${item.quantity}/${item.minimum})`
  );
  copy.textContent =
    `${count} ${count === 1 ? "producto necesita" : "productos necesitan"} reposición: ${names.join(", ")}${count > 3 ? "…" : "."}`;
}

function renderHomeNextAppointment() {
  const todayKey = dateKey(new Date());
  const nextAppointment = appointments
    .filter((appointment) => appointment.date >= todayKey)
    .sort((first, second) => first.date.localeCompare(second.date) || first.description.localeCompare(second.description))[0];
  document.querySelector("#home-appointment-total").textContent = String(appointments.length);

  if (!nextAppointment) {
    homeNextContent.innerHTML = `
      <div class="home-next-empty">
        <span class="home-next-empty-icon" aria-hidden="true">✓</span>
        <div><strong>No hay turnos próximos</strong><p>Los turnos que agendes aparecerán aquí.</p></div>
        <button class="button button-outline" type="button" data-home-new-appointment>Agendar turno</button>
      </div>
    `;
    return;
  }

  const date = parseDateKey(nextAppointment.date);
  homeNextContent.innerHTML = `
    <button class="home-next-date" type="button" data-home-appointment-date="${escapeHtml(nextAppointment.date)}" aria-label="Abrir turno del ${escapeHtml(formatAppointmentDate(nextAppointment.date))}">
      <span>${escapeHtml(new Intl.DateTimeFormat("es-AR", { month: "short" }).format(date))}</span>
      <strong>${date.getDate()}</strong>
      <small>${escapeHtml(new Intl.DateTimeFormat("es-AR", { year: "numeric" }).format(date))}</small>
    </button>
    <div class="home-next-details">
      <strong>${escapeHtml(nextAppointment.description)}</strong>
      <span>${escapeHtml(getAppointmentClientLabel(nextAppointment))}</span>
      <small>${escapeHtml(getAppointmentVehicleLabel(nextAppointment))}</small>
      <small>${escapeHtml(formatAppointmentDate(nextAppointment.date))}</small>
    </div>
    <button class="icon-button home-next-open" type="button" data-home-appointment-date="${escapeHtml(nextAppointment.date)}" aria-label="Ver este turno en el calendario" title="Ver en calendario">→</button>
  `;
}

function renderAppointments() {
  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  calendarMonthLabel.textContent = formatAppointmentDate(dateKey(calendarMonth), { month: "long", year: "numeric" });
  document.querySelector("#appointments-nav-count").textContent = String(appointments.length);
  document.querySelector("#client-appointment-total").textContent = String(appointments.length);
  selectedDayTitle.textContent = formatAppointmentDate(selectedAppointmentDate);

  const weekdayNames = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
  const weekdayCells = weekdayNames.map((day) => `<span class="calendar-weekday">${day}</span>`).join("");
  const blankCells = Array.from({ length: firstWeekday }, () => '<span class="calendar-day-empty" aria-hidden="true"></span>').join("");
  const todayKey = dateKey(new Date());
  const dayCells = Array.from({ length: daysInMonth }, (_, index) => {
    const day = index + 1;
    const value = dateKey(new Date(year, month, day));
    const dayAppointments = appointments.filter((appointment) => appointment.date === value).length;
    const classes = ["calendar-day"];
    if (value === selectedAppointmentDate) classes.push("selected");
    if (value === todayKey) classes.push("today");
    return `
      <button class="${classes.join(" ")}" type="button" data-calendar-date="${value}" aria-pressed="${value === selectedAppointmentDate}" aria-label="${escapeHtml(formatAppointmentDate(value))}${dayAppointments ? `, ${dayAppointments} ${dayAppointments === 1 ? "turno" : "turnos"}` : ""}">
        <span class="calendar-day-number">${day}</span>
        ${dayAppointments ? `<span class="calendar-day-count">${dayAppointments} ${dayAppointments === 1 ? "turno" : "turnos"}</span>` : '<span class="calendar-day-count"></span>'}
      </button>
    `;
  }).join("");
  calendarGrid.innerHTML = `${weekdayCells}${blankCells}${dayCells}`;

  const selectedAppointments = appointments
    .filter((appointment) => appointment.date === selectedAppointmentDate)
    .sort((first, second) => first.description.localeCompare(second.description, "es"));
  appointmentList.innerHTML = selectedAppointments.length
    ? selectedAppointments.map((appointment) => `
      <article class="appointment-item">
        <div class="appointment-item-mark" aria-hidden="true"></div>
        <div class="appointment-item-details">
          <strong>${escapeHtml(appointment.description)}</strong>
          <span>${escapeHtml(getAppointmentClientLabel(appointment))}</span>
          <small>${escapeHtml(getAppointmentVehicleLabel(appointment))}</small>
        </div>
        <div class="row-actions">
          <button class="icon-button close-appointment" type="button" data-appointment-action="close" data-id="${escapeHtml(appointment.id)}" aria-label="Cerrar turno: ${escapeHtml(appointment.description)}" title="Cerrar turno">✓</button>
          <button class="icon-button" type="button" data-appointment-action="edit" data-id="${escapeHtml(appointment.id)}" aria-label="Editar turno: ${escapeHtml(appointment.description)}" title="Editar">✎</button>
          <button class="icon-button delete" type="button" data-appointment-action="delete" data-id="${escapeHtml(appointment.id)}" aria-label="Eliminar turno: ${escapeHtml(appointment.description)}" title="Eliminar">×</button>
        </div>
      </article>
    `).join("")
    : `
      <div class="appointment-day-empty">
        <p>No hay turnos para este día.</p>
        <button class="button button-outline" type="button" data-create-appointment>Agendar en este día</button>
      </div>
    `;
  renderHomeNextAppointment();
}

function renderAll() {
  renderClients();
  renderVehiclePage();
  renderStock();
  renderHomeStockAlert();
  renderCodice();
  document.querySelector("#home-client-total").textContent = clients.length;
  document.querySelector("#home-vehicle-total").textContent = vehicles.length;
  document.querySelector("#home-stock-product-total").textContent = String(stockItems.length);
  renderAppointments();
}

function applyLocalState(state) {
  clients = state.clients;
  brands = state.brands;
  models = state.models;
  vehicles = state.vehicles;
  appointments = state.appointments;
  stockItems = state.stockItems || [];
  codiceCards = state.codiceCards || [];
}

function canEditClients() {
  return !hasCloudSettings || Boolean(supabaseClient && workspaceId);
}

function canEditData() {
  return canEditClients();
}

function localSaveNote() {
  return workspaceId
    ? " Pulsa Guardar para enviar el cambio a la nube."
    : " Se guardó en este dispositivo.";
}

function openDialog(client = null) {
  if (!canEditClients()) {
    showToast("Inicia sesión para consultar o modificar la base sincronizada.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  editingId = client ? client.id : null;
  form.reset();
  formError.textContent = "";
  document.querySelector("#dialog-title").textContent = client ? "Editar cliente" : "Agregar cliente";
  saveButton.textContent = client ? "Guardar cambios" : "Guardar cliente";
  if (client) {
    form.elements.firstName.value = client.firstName;
    form.elements.lastName.value = client.lastName;
    form.elements.phone.value = client.phone;
  }
  dialog.showModal();
  form.elements.firstName.focus();
}

function closeDialog() {
  dialog.close();
  formError.textContent = "";
}

function setAuthMode(mode) {
  authMode = mode;
  const isSignUp = mode === "sign-up";
  const isJoining = mode === "join";
  document.querySelector("#auth-title").textContent = isJoining
    ? "Únete a un taller"
    : isSignUp ? "Crea tu cuenta" : "Inicia sesión";
  document.querySelector("#auth-description").textContent = isJoining
    ? "Usa el código de invitación para acceder a la base compartida."
    : isSignUp
      ? "Crea una cuenta con nombre de usuario y contraseña."
      : "Accede con nombre de usuario y contraseña.";
  document.querySelector("#auth-note").textContent = "No se necesita correo. La recuperación por correo está desactivada.";
  authSubmit.textContent = isSignUp ? "Crear cuenta" : "Iniciar sesión";
  authModeToggle.textContent = isSignUp ? "¿Ya tienes una cuenta? Iniciar sesión" : "¿Primera vez? Crear cuenta";
  authCredentials.hidden = isJoining;
  authJoinPanel.hidden = !isJoining;
  authSubmit.hidden = isJoining;
  authModeToggle.hidden = isJoining;
  authWorkspaceField.hidden = !isSignUp;
  authInviteField.hidden = !isSignUp;
  authForm.elements.workspaceName.required = false;
  authForm.elements.password.autocomplete = isSignUp ? "new-password" : "current-password";
  authError.textContent = "";
  authJoinError.textContent = "";
}

function openAuthDialog() {
  if (!supabaseClient) {
    showToast("Completa la URL y la clave pública de Supabase en supabase-config.js.", true);
    return;
  }
  setAuthMode("sign-in");
  authDialog.showModal();
  authForm.elements.username.focus();
}

function openWorkspaceJoinDialog(message) {
  setAuthMode("join");
  authJoinError.textContent = message || "Introduce el código de invitación del responsable del taller.";
  if (!authDialog.open) authDialog.showModal();
  authJoinCode.focus();
}

function updateAuthButton() {
  if (!hasCloudSettings) {
    authButton.hidden = true;
    return;
  }
  authButton.hidden = false;
  authButton.textContent = activeUserId ? "Cerrar sesión" : "Iniciar sesión";
}

function renderPresence() {
  const users = Array.from(connectedUsers.values()).sort((a, b) =>
    a.username.localeCompare(b.username, "es")
  );
  const count = users.length;
  document.querySelector("#presence-count").textContent =
    `${count} ${count === 1 ? "conectado" : "conectados"}`;
  document.querySelector("#presence-total").textContent =
    `${count} ${count === 1 ? "en línea" : "en línea"}`;
  document.querySelector("#presence-list").innerHTML = users.length
    ? users.map((user) => `
      <div class="presence-user">
        <span class="presence-avatar">${escapeHtml(user.username.slice(0, 2).toUpperCase())}</span>
        <span>${escapeHtml(user.username)}${user.userId === activeUserId ? " · Tú" : ""}</span>
      </div>
    `).join("")
    : '<div class="presence-user"><span>Nadie más está conectado.</span></div>';
}

async function startPresence(session) {
  await stopPresence();
  presenceWrap.hidden = false;
  connectedUsers = new Map();
  const username = session.user.user_metadata && session.user.user_metadata.username
    ? session.user.user_metadata.username
    : session.user.email && session.user.email.includes("@")
      ? session.user.email.split("@")[0]
      : "Usuario";

  presenceChannel = supabaseClient.channel(`workspace:${workspaceId}`, {
    config: { presence: { key: session.user.id } },
  });
  presenceChannel
    .on("presence", { event: "sync" }, () => {
      const state = presenceChannel.presenceState();
      connectedUsers = new Map();
      for (const presences of Object.values(state)) {
        for (const presence of presences) {
          const userId = presence.userId || presence.user_id;
          if (!userId) continue;
          connectedUsers.set(userId, {
            userId,
            username: presence.username || "Usuario",
          });
        }
      }
      renderPresence();
    })
    .subscribe(async (status) => {
      if (status === "SUBSCRIBED") {
        await presenceChannel.track({
          userId: session.user.id,
          user_id: session.user.id,
          username,
          joinedAt: new Date().toISOString(),
        });
      }
    });
}

async function stopPresence() {
  if (presenceChannel) {
    await supabaseClient.removeChannel(presenceChannel);
    presenceChannel = null;
  }
  connectedUsers = new Map();
  presenceWrap.hidden = true;
  presencePanel.hidden = true;
  presenceButton.setAttribute("aria-expanded", "false");
  renderPresence();
}

function normalizeUsername(value) {
  return value.trim().toLowerCase();
}

function isValidUsername(username) {
  return USERNAME_PATTERN.test(username) && !username.includes("..");
}

function authEmailForUsername(username) {
  return `${username}@users.dvgestor.invalid`;
}

function normalizeInviteCode(value) {
  return value.trim().toLowerCase();
}

function formatInviteCode(code) {
  return code;
}

function mapRemoteClient(row) {
  return { id: row.id, firstName: row.first_name, lastName: row.last_name, phone: row.phone, createdAt: row.created_at, updatedAt: row.updated_at };
}

function mapRemoteBrand(row) {
  return { id: row.id, name: row.name, createdAt: row.created_at };
}

function mapRemoteModel(row) {
  return { id: row.id, brandId: row.brand_id, name: row.name, year: row.model_year || null, createdAt: row.created_at };
}

function mapRemoteVehicle(row) {
  return {
    id: row.id,
    clientId: row.client_id,
    brandId: row.brand_id,
    modelId: row.model_id,
    year: row.model_year,
    licensePlate: row.license_plate,
    technicalData: row.technical_data || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRemoteAppointment(row) {
  return {
    id: row.id,
    date: row.appointment_date,
    clientId: row.client_id,
    vehicleId: row.vehicle_id,
    description: row.description,
    createdAt: row.created_at,
  };
}

function mapRemoteStockItem(row) {
  return {
    id: row.id,
    name: row.name,
    description: row.description || "",
    quantity: row.quantity,
    minimum: row.minimum_quantity,
    price: row.price === null || row.price === undefined ? null : Number(row.price),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapRemoteCodiceCard(row) {
  return {
    id: row.id,
    brandName: row.brand_name,
    modelName: row.model_name,
    year: row.model_year,
    entries: Array.isArray(row.entries) ? row.entries : [],
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function fetchRemoteState() {
  let [clientResult, brandResult, modelResult, vehicleResult, appointmentResult] = await Promise.all([
    supabaseClient.from("clients")
      .select("id, first_name, last_name, phone, created_at, updated_at")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false }),
    supabaseClient.from("vehicle_brands")
      .select("id, name, created_at")
      .eq("workspace_id", workspaceId)
      .order("name"),
    supabaseClient.from("vehicle_models")
      .select("id, brand_id, name, model_year, created_at")
      .eq("workspace_id", workspaceId)
      .order("name"),
    supabaseClient.from("vehicles")
      .select("id, client_id, brand_id, model_id, model_year, license_plate, technical_data, created_at, updated_at")
      .eq("workspace_id", workspaceId)
      .order("created_at", { ascending: false }),
    supabaseClient.from("appointments")
      .select("id, appointment_date, client_id, vehicle_id, description, created_at")
      .eq("workspace_id", workspaceId)
      .order("appointment_date"),
  ]);
  if (modelResult.error && /column .*model_year.*does not exist|model_year.*does not exist|42703/i.test(`${modelResult.error.message || ""} ${modelResult.error.details || ""}`)) {
    modelYearSupported = false;
    modelResult = await supabaseClient.from("vehicle_models")
      .select("id, brand_id, name, created_at")
      .eq("workspace_id", workspaceId)
      .order("name");
  } else if (!modelResult.error) {
    modelYearSupported = true;
  }
  let stockResultCompatible = { data: [], error: null };
  let stockResult = await supabaseClient.from("stock_items")
    .select("id, name, description, quantity, minimum_quantity, price, created_at, updated_at")
    .eq("workspace_id", workspaceId)
    .order("name");
  if (stockResult.error && /column .*price.*does not exist|price.*does not exist|42703/i.test(`${stockResult.error.message || ""} ${stockResult.error.details || ""}`)) {
    stockPriceSupported = false;
    stockResult = await supabaseClient.from("stock_items")
      .select("id, name, description, quantity, minimum_quantity, created_at, updated_at")
      .eq("workspace_id", workspaceId)
      .order("name");
  } else if (!stockResult.error) {
    stockPriceSupported = true;
  }
  if (stockResult.error) {
    const missingStockTable =
      stockResult.error.code === "42P01" ||
      /relation .*stock_items.*does not exist|stock_items/i.test(`${stockResult.error.message || ""} ${stockResult.error.details || ""}`);
    if (!missingStockTable) throw stockResult.error;
    stockItemsSupported = false;
    stockResultCompatible = { data: [], error: null };
  } else {
    stockItemsSupported = true;
    stockResultCompatible = stockResult;
  }
  let codiceResult = await supabaseClient.from("codice_cards")
    .select("id, brand_name, model_name, model_year, entries, created_at, updated_at")
    .eq("workspace_id", workspaceId)
    .order("model_year");
  let codiceResultCompatible = codiceResult;
  if (codiceResult.error) {
    const missingCodiceTable =
      codiceResult.error.code === "42P01" ||
      /relation .*codice_cards.*does not exist|codice_cards/i.test(`${codiceResult.error.message || ""} ${codiceResult.error.details || ""}`);
    if (!missingCodiceTable) throw codiceResult.error;
    codiceCardsSupported = false;
    codiceResultCompatible = { data: [], error: null };
  } else {
    codiceCardsSupported = true;
  }
  for (const result of [clientResult, brandResult, modelResult, vehicleResult, appointmentResult, stockResultCompatible, codiceResultCompatible]) {
    if (result.error) throw result.error;
  }
  return normalizeState({
    clients: clientResult.data.map(mapRemoteClient),
    brands: brandResult.data.map(mapRemoteBrand),
    models: modelResult.data.map(mapRemoteModel),
    vehicles: vehicleResult.data.map(mapRemoteVehicle),
    appointments: appointmentResult.data.map(mapRemoteAppointment),
    stockItems: stockResultCompatible.data.map(mapRemoteStockItem),
    codiceCards: codiceResultCompatible.data.map(mapRemoteCodiceCard),
  });
}

function mapLocalIds(items) {
  const ids = new Map();
  const rows = items.map((item) => {
    const id = UUID_PATTERN.test(item.id || "") ? item.id : createId();
    if (item.id) ids.set(item.id, id);
    return { ...item, id };
  });
  return { ids, rows };
}

function prepareLocalStateForCloud(state) {
  const { ids: clientIds, rows: savedClients } = mapLocalIds(state.clients);
  const { ids: brandIds, rows: savedBrands } = mapLocalIds(state.brands);
  const { ids: modelIds, rows: savedModels } = mapLocalIds(state.models);
  const { ids: vehicleIds, rows: savedVehicles } = mapLocalIds(state.vehicles);
  const { rows: savedAppointments } = mapLocalIds(state.appointments);
  const { rows: savedStockItems } = mapLocalIds(state.stockItems || []);
  const { rows: savedCodiceCards } = mapLocalIds(state.codiceCards || []);
  return normalizeState({
    clients: savedClients,
    brands: savedBrands,
    models: savedModels.map((model) => ({ ...model, brandId: brandIds.get(model.brandId) || model.brandId })),
    vehicles: savedVehicles.map((vehicle) => ({
      ...vehicle,
      clientId: clientIds.get(vehicle.clientId) || vehicle.clientId,
      brandId: brandIds.get(vehicle.brandId) || vehicle.brandId,
      modelId: modelIds.get(vehicle.modelId) || vehicle.modelId,
    })),
    appointments: savedAppointments.map((appointment) => ({
      ...appointment,
      clientId: clientIds.get(appointment.clientId) || appointment.clientId,
      vehicleId: vehicleIds.get(appointment.vehicleId) || appointment.vehicleId,
    })),
    stockItems: savedStockItems,
    codiceCards: savedCodiceCards,
  });
}

function mergeLocalAndRemote(localState, remoteState) {
  const merged = emptyLocalState();
  for (const key of Object.keys(merged)) {
    const records = new Map(localState[key].map((item) => [item.id, item]));
    for (const item of remoteState[key]) records.set(item.id, item);
    merged[key] = Array.from(records.values());
  }
  return normalizeState(merged);
}

function reconcileLocalStateWithRemote(localState, remoteState) {
  const remoteBrandsByName = new Map(remoteState.brands.map((brand) => [brand.name.toLocaleLowerCase("es"), brand]));
  const brandIds = new Map();
  const brandsById = new Map();
  for (const brand of localState.brands) {
    const remoteBrand = remoteBrandsByName.get(brand.name.toLocaleLowerCase("es"));
    const mappedBrand = remoteBrand || brand;
    brandIds.set(brand.id, mappedBrand.id);
    brandsById.set(mappedBrand.id, mappedBrand);
  }

  const remoteModelsByName = new Map(remoteState.models.map((model) => [
    `${model.brandId}:${model.name.toLocaleLowerCase("es")}`,
    model,
  ]));
  const modelIds = new Map();
  const modelsById = new Map();
  for (const model of localState.models) {
    const brandId = brandIds.get(model.brandId) || model.brandId;
    const remoteModel = remoteModelsByName.get(`${brandId}:${model.name.toLocaleLowerCase("es")}`);
    const mappedModel = remoteModel || { ...model, brandId };
    modelIds.set(model.id, mappedModel.id);
    modelsById.set(mappedModel.id, mappedModel);
  }

  const remoteVehiclesByPlate = new Map(remoteState.vehicles.map((vehicle) => [
    vehicle.licensePlate.toLocaleUpperCase("es"),
    vehicle,
  ]));
  const vehiclesById = new Map();
  const vehicleIds = new Map();
  for (const vehicle of localState.vehicles) {
    const remoteVehicle = remoteVehiclesByPlate.get(vehicle.licensePlate.toLocaleUpperCase("es"));
    const mappedVehicle = remoteVehicle || {
      ...vehicle,
      brandId: brandIds.get(vehicle.brandId) || vehicle.brandId,
      modelId: modelIds.get(vehicle.modelId) || vehicle.modelId,
    };
    vehiclesById.set(mappedVehicle.id, mappedVehicle);
    vehicleIds.set(vehicle.id, mappedVehicle.id);
  }

  const clientsById = new Map(localState.clients.map((client) => [client.id, client]));
  for (const remoteClient of remoteState.clients) {
    if (clientsById.has(remoteClient.id)) clientsById.set(remoteClient.id, remoteClient);
  }
  return normalizeState({
    clients: Array.from(clientsById.values()),
    brands: Array.from(brandsById.values()),
    models: Array.from(modelsById.values()),
    vehicles: Array.from(vehiclesById.values()),
    appointments: localState.appointments.map((appointment) => {
      const vehicleId = vehicleIds.get(appointment.vehicleId) || appointment.vehicleId;
      const vehicle = vehiclesById.get(vehicleId);
      return {
        ...appointment,
        clientId: vehicle ? vehicle.clientId : appointment.clientId,
        vehicleId,
      };
    }),
    stockItems: localState.stockItems || remoteState.stockItems || [],
    codiceCards: localState.codiceCards || remoteState.codiceCards || [],
  });
}

function rebaseLocalChanges(previousBase, localState, remoteState) {
  const rebased = emptyLocalState();
  let conflicts = 0;
  for (const key of Object.keys(rebased)) {
    const baseById = new Map(previousBase[key].map((item) => [item.id, item]));
    const localById = new Map(localState[key].map((item) => [item.id, item]));
    const remoteById = new Map(remoteState[key].map((item) => [item.id, item]));
    const ids = new Set([...baseById.keys(), ...localById.keys(), ...remoteById.keys()]);
    for (const id of ids) {
      const baseItem = baseById.get(id);
      const localItem = localById.get(id);
      const remoteItem = remoteById.get(id);
      const localChanged = !sameValue(localItem, baseItem);
      const remoteChanged = !sameValue(remoteItem, baseItem);
      if (localChanged && remoteChanged && !sameValue(localItem, remoteItem)) conflicts++;
      const item = localChanged && !remoteChanged ? localItem : remoteItem;
      if (item) rebased[key].push(item);
    }
  }
  return { state: reconcileLocalStateWithRemote(normalizeState(rebased), remoteState), conflicts };
}

function changedRecords(baseline, working, key) {
  const baselineById = new Map(baseline[key].map((item) => [item.id, item]));
  return working[key].filter((item) => !sameValue(item, baselineById.get(item.id)));
}

function removedIds(baseline, working, key) {
  const workingIds = new Set(working[key].map((item) => item.id));
  return baseline[key].filter((item) => !workingIds.has(item.id)).map((item) => item.id);
}

function validateCloudReferences(state) {
  const clientIds = new Set(state.clients.map((client) => client.id));
  const brandIds = new Set(state.brands.map((brand) => brand.id));
  const modelsById = new Map(state.models.map((model) => [model.id, model]));
  for (const vehicle of state.vehicles) {
    const model = modelsById.get(vehicle.modelId);
    if (!clientIds.has(vehicle.clientId) || !brandIds.has(vehicle.brandId) || !model || model.brandId !== vehicle.brandId) {
      throw new Error("Hay un vehículo vinculado a un cliente, marca o modelo que ya no existe. Revisa los datos antes de guardar.");
    }
  }
  const vehiclesById = new Map(state.vehicles.map((vehicle) => [vehicle.id, vehicle]));
  for (const appointment of state.appointments) {
    if (typeof appointment.date !== "string" || typeof appointment.description !== "string" || !appointment.description.trim()) {
      throw new Error("Cada turno necesita un día y una descripción.");
    }
    const appointmentDate = parseDateKey(appointment.date);
    if (Number.isNaN(appointmentDate.getTime()) || dateKey(appointmentDate) !== appointment.date) {
      throw new Error("Hay un turno con una fecha no válida.");
    }
    if (appointment.clientId && !clientIds.has(appointment.clientId)) {
      throw new Error("Hay un turno vinculado a un cliente que ya no existe.");
    }
    if (appointment.vehicleId) {
      const vehicle = vehiclesById.get(appointment.vehicleId);
      if (!appointment.clientId || !vehicle || vehicle.clientId !== appointment.clientId) {
        throw new Error("Hay un turno vinculado a un vehículo que no pertenece al cliente seleccionado.");
      }
    }
  }
}

async function insertChangedRows(table, rows, upsert = false) {
  if (!rows.length) return;
  const query = supabaseClient.from(table);
  const result = upsert
    ? await query.upsert(rows, { onConflict: "id" })
    : await query.insert(rows);
  if (result.error) throw result.error;
}

async function deleteRemoteRows(table, ids) {
  if (!ids.length) return;
  const { error } = await supabaseClient.from(table).delete().eq("workspace_id", workspaceId).in("id", ids);
  if (error) throw error;
}

async function reloadCloudData(discardPending = false) {
  if (!workspaceId || !supabaseClient || isSavingCloud) return;
  if (hasUnsavedCloudChanges() && !discardPending) {
    const confirmed = window.confirm("Hay cambios sin guardar. ¿Descartarlos y volver a cargar la base de la nube?");
    if (!confirmed) return;
  }
  cloudReloadButton.disabled = true;
  storageMessage.textContent = "Cargando desde la nube…";
  try {
    const remoteState = await fetchRemoteState();
    setCloudBaseline(remoteState);
    writeLocalState(remoteState);
    setConnectionStatus("Base actualizada desde la nube", "online");
    showToast("Se cargaron los datos más recientes de la nube.");
  } catch (error) {
    console.error("No se pudieron cargar los datos de la nube.", error);
    setConnectionStatus("No se pudo cargar la nube", "offline");
    showToast(`No se pudieron cargar los datos de la nube: ${error.message}`, true);
  } finally {
    updateCloudControls();
  }
}

async function saveCloudChanges() {
  if (!workspaceId || !supabaseClient || isSavingCloud) return;
  if (!hasUnsavedCloudChanges()) {
    showToast("No hay cambios pendientes para guardar.");
    return;
  }
  isSavingCloud = true;
  updateCloudControls();
  storageMessage.textContent = "Comprobando cambios en la nube…";
  try {
    const deletedModelIds = readDeletedIds(DELETED_MODELS_KEY);
    const deletedBrandIds = readDeletedIds(DELETED_BRANDS_KEY);
    if (deletedModelIds.length) await deleteRemoteRows("vehicle_models", deletedModelIds);
    if (deletedBrandIds.length) await deleteRemoteRows("vehicle_brands", deletedBrandIds);

    const latestRemoteState = await fetchRemoteState();
    const modelDeletionConfirmed = deletedModelIds.every((id) =>
      !latestRemoteState.models.some((model) => model.id === id)
    );
    const brandDeletionConfirmed = deletedBrandIds.every((id) =>
      !latestRemoteState.brands.some((brand) => brand.id === id)
    );
    if (!modelDeletionConfirmed || !brandDeletionConfirmed) {
      throw new Error("Supabase no confirmó la eliminación del modelo o la marca. Revisa la migración de permisos y vuelve a guardar.");
    }
    clearDeletedIds(DELETED_MODELS_KEY, deletedModelIds);
    clearDeletedIds(DELETED_BRANDS_KEY, deletedBrandIds);
    if (!sameState(latestRemoteState, cloudBaseline)) {
      const rebased = rebaseLocalChanges(cloudBaseline, currentState(), latestRemoteState);
      setCloudBaseline(latestRemoteState);
      writeLocalState(rebased.state);
      setConnectionStatus(
        rebased.conflicts
          ? `La nube cambió · ${rebased.conflicts} conflicto(s) requieren revisión`
          : "La nube cambió · revisa y vuelve a guardar",
        "pending"
      );
      showToast(
        rebased.conflicts
          ? `La nube cambió desde la última carga. Se actualizó la lista y se conservaron los datos remotos en ${rebased.conflicts} conflicto(s); revisa y guarda nuevamente.`
          : "La nube cambió desde la última carga. Se actualizó la lista; revisa los cambios y pulsa Guardar nuevamente.",
        Boolean(rebased.conflicts)
      );
      return;
    }

    const workingState = normalizeState(currentState());
    validateCloudReferences(workingState);
    if (!stockItemsSupported && workingState.stockItems.length) {
      throw new Error("La tabla stock_items todavía no existe en Supabase. Ejecuta supabase-stock-migration.sql y vuelve a cargar la nube.");
    }
    if (!codiceCardsSupported && workingState.codiceCards.length) {
      throw new Error("La tabla codice_cards todavía no existe en Supabase. Ejecuta supabase-codice-migration.sql y vuelve a cargar la nube.");
    }
    const clientsToSave = changedRecords(cloudBaseline, workingState, "clients").map((client) => ({
      id: client.id,
      workspace_id: workspaceId,
      first_name: client.firstName.trim(),
      last_name: client.lastName.trim(),
      phone: client.phone.trim(),
      created_at: client.createdAt || new Date().toISOString(),
      updated_at: client.updatedAt || new Date().toISOString(),
    }));
    const brandsToSave = changedRecords(cloudBaseline, workingState, "brands")
      .filter((brand) => !cloudBaseline.brands.some((item) => item.id === brand.id))
      .map((brand) => ({
        id: brand.id,
        workspace_id: workspaceId,
        name: brand.name.trim(),
        created_at: brand.createdAt || new Date().toISOString(),
      }));
    const modelsToSave = changedRecords(cloudBaseline, workingState, "models")
      .filter((model) => !cloudBaseline.models.some((item) => item.id === model.id))
      .map((model) => ({
        id: model.id,
        workspace_id: workspaceId,
        brand_id: model.brandId,
        name: model.name.trim(),
        ...(modelYearSupported ? { model_year: model.year || null } : {}),
        created_at: model.createdAt || new Date().toISOString(),
      }));
    const vehiclesToSave = changedRecords(cloudBaseline, workingState, "vehicles").map((vehicle) => ({
      id: vehicle.id,
      workspace_id: workspaceId,
      client_id: vehicle.clientId,
      brand_id: vehicle.brandId,
      model_id: vehicle.modelId,
      model_year: vehicle.year || null,
      license_plate: vehicle.licensePlate.trim().toLocaleUpperCase("es"),
      technical_data: vehicle.technicalData || {},
      created_at: vehicle.createdAt || new Date().toISOString(),
      updated_at: vehicle.updatedAt || new Date().toISOString(),
    }));
    const appointmentsToSave = changedRecords(cloudBaseline, workingState, "appointments").map((appointment) => ({
      id: appointment.id,
      workspace_id: workspaceId,
      appointment_date: appointment.date,
      client_id: appointment.clientId,
      vehicle_id: appointment.vehicleId,
      description: appointment.description.trim(),
      created_at: appointment.createdAt || new Date().toISOString(),
    }));
    const stockItemsToSave = changedRecords(cloudBaseline, workingState, "stockItems").map((item) => ({
      id: item.id,
      workspace_id: workspaceId,
      name: item.name.trim(),
      description: item.description.trim(),
      quantity: item.quantity,
      minimum_quantity: item.minimum,
      ...(stockPriceSupported ? { price: item.price } : {}),
      created_at: item.createdAt || new Date().toISOString(),
      updated_at: item.updatedAt || new Date().toISOString(),
    }));
    const codiceCardsToSave = changedRecords(cloudBaseline, workingState, "codiceCards").map((card) => ({
      id: card.id,
      workspace_id: workspaceId,
      brand_name: card.brandName.trim(),
      model_name: card.modelName.trim(),
      model_year: card.year,
      entries: card.entries || [],
      created_at: card.createdAt || new Date().toISOString(),
      updated_at: card.updatedAt || new Date().toISOString(),
    }));

    await insertChangedRows("clients", clientsToSave, true);
    await insertChangedRows("vehicle_brands", brandsToSave);
    await insertChangedRows("vehicle_models", modelsToSave);
    await insertChangedRows("vehicles", vehiclesToSave, true);
    await insertChangedRows("appointments", appointmentsToSave, true);
    if (stockItemsSupported) {
      await insertChangedRows("stock_items", stockItemsToSave, true);
      await deleteRemoteRows("stock_items", removedIds(cloudBaseline, workingState, "stockItems"));
    }
    if (codiceCardsSupported) {
      await insertChangedRows("codice_cards", codiceCardsToSave, true);
      await deleteRemoteRows("codice_cards", removedIds(cloudBaseline, workingState, "codiceCards"));
    }
    await deleteRemoteRows("vehicle_models", removedIds(cloudBaseline, workingState, "models"));
    await deleteRemoteRows("vehicle_brands", removedIds(cloudBaseline, workingState, "brands"));
    await deleteRemoteRows("appointments", removedIds(cloudBaseline, workingState, "appointments"));
    await deleteRemoteRows("vehicles", removedIds(cloudBaseline, workingState, "vehicles"));
    await deleteRemoteRows("clients", removedIds(cloudBaseline, workingState, "clients"));

    const savedState = await fetchRemoteState();
    setCloudBaseline(savedState);
    writeLocalState(savedState);
    for (const key of LEGACY_CLIENT_KEYS) window.localStorage.removeItem(key);
    setConnectionStatus("Todos los cambios guardados en la nube", "online");
    showToast("Se guardaron correctamente todos los cambios en la nube.");
  } catch (error) {
    console.error("No se pudieron guardar los cambios en la nube.", error);
    storageMessage.textContent = "Hay cambios pendientes · no se pudieron guardar";
    showToast(`No se guardaron los cambios en la nube; siguen como borrador en este dispositivo. ${error.message}`, true);
  } finally {
    isSavingCloud = false;
    updateCloudControls();
  }
}

async function loadWorkspace(session) {
  workspaceId = null;
  workspaceRole = null;
  cloudBaseline = null;
  clients = [];
  brands = [];
  models = [];
  vehicles = [];
  appointments = [];
  stockItems = [];
  codiceCards = [];
  codiceCards = [];
  codiceCards = [];
  codiceCards = [];
  renderAll();
  setConnectionStatus("Conectando con la base del taller…", "offline");
  updateAuthButton();
  const { data: membership, error: membershipError } = await supabaseClient
    .from("workspace_members")
    .select("workspace_id, role")
    .eq("user_id", session.user.id)
    .limit(1)
    .maybeSingle();
  if (membershipError) throw membershipError;

  if (membership) {
    workspaceId = membership.workspace_id;
    workspaceRole = membership.role;
  } else {
    const workspaceName = session.user.user_metadata && session.user.user_metadata.workspace_name;
    if (!workspaceName) {
      document.querySelector(".profile-details strong").textContent = "Mi taller";
      renderAll();
      setConnectionStatus("Tu cuenta necesita unirse a un taller", "offline");
      updateAuthButton();
      openWorkspaceJoinDialog();
      return;
    }
    const { data: createdWorkspaceId, error: createError } = await supabaseClient.rpc("create_workspace", {
      workspace_name: workspaceName,
    });
    if (createError) throw createError;
    workspaceId = createdWorkspaceId;
    workspaceRole = "owner";
  }

  const { data: workspace, error: workspaceError } = await supabaseClient
    .from("workspaces")
    .select("name")
    .eq("id", workspaceId)
    .single();
  if (workspaceError) throw workspaceError;
  document.querySelector(".profile-details strong").textContent = workspace.name;

  const remoteState = await fetchRemoteState();
  const savedWorkspaceId = window.localStorage.getItem(CLOUD_WORKSPACE_KEY);
  const localState = readLocalStateForImport();
  if (!localState) throw new Error("No se pudieron recuperar los datos guardados localmente.");
  let loadedState = remoteState;
  if (savedWorkspaceId === workspaceId) {
    const savedBaseline = window.localStorage.getItem(`${CLOUD_BASELINE_KEY_PREFIX}${workspaceId}`);
    const previousBase = savedBaseline ? parseLocalState(savedBaseline) : remoteState;
    const rebased = rebaseLocalChanges(previousBase, localState, remoteState);
    loadedState = rebased.state;
    if (rebased.conflicts) {
      showToast(`La nube tenía ${rebased.conflicts} cambio(s) que también editaste aquí. Se conservó la versión de la nube.`, true);
    }
  } else if (!savedWorkspaceId) {
    const preparedLocalState = prepareLocalStateForCloud(localState);
    loadedState = mergeLocalAndRemote(
      reconcileLocalStateWithRemote(preparedLocalState, remoteState),
      remoteState
    );
  }
  setCloudBaseline(remoteState);
  writeLocalState(loadedState);
  const hasImportedLocalRecords = !savedWorkspaceId && !sameState(loadedState, remoteState);
  setConnectionStatus(hasImportedLocalRecords ? "Datos locales pendientes · pulsa Guardar" : "Base cargada desde la nube", hasImportedLocalRecords ? "pending" : "online");
  if (authDialog.open) authDialog.close();
  updateAuthButton();
  await startPresence(session);
}

async function activateSession(session) {
  if (!session) {
    await stopPresence();
    activeUserId = null;
    workspaceId = null;
    workspaceRole = null;
    cloudBaseline = null;
    clients = [];
    brands = [];
    models = [];
    vehicles = [];
    appointments = [];
    stockItems = [];
    document.querySelector(".profile-details strong").textContent = "Mi taller";
    renderAll();
    setConnectionStatus("Inicia sesión para sincronizar este dispositivo", "offline");
    updateAuthButton();
    if (authDialog.open) authDialog.close();
    return;
  }

  if (pendingSessionLoad && pendingSessionUserId === session.user.id) {
    await pendingSessionLoad;
    if (session.user.id === activeUserId && workspaceId) return;
  }
  if (session.user.id === activeUserId && workspaceId) return;
  activeUserId = session.user.id;
  pendingSessionUserId = session.user.id;
  pendingSessionLoad = loadWorkspace(session);
  try {
    await pendingSessionLoad;
  } catch (error) {
    console.error("No se pudo abrir la base del taller.", error);
    workspaceId = null;
    workspaceRole = null;
    cloudBaseline = null;
    clients = [];
    brands = [];
    models = [];
    vehicles = [];
    appointments = [];
    stockItems = [];
    renderAll();
    setConnectionStatus("No se pudo conectar · revisa la configuración", "offline");
    updateAuthButton();
    if (authDialog.open) {
      const message = error.message || "No se pudo cargar la base de datos.";
      if (authMode === "join") authJoinError.textContent = message;
      else authError.textContent = message;
    }
    showToast(`No se pudo abrir la base de datos. Revisa la configuración y las tablas de Supabase. ${error.message}`, true);
  } finally {
    pendingSessionLoad = null;
    pendingSessionUserId = null;
  }
}

async function submitAuth(event) {
  event.preventDefault();
  if (authMode === "join") {
    await submitWorkspaceJoin();
    return;
  }
  authError.textContent = "";
  if (!supabaseClient) {
    authError.textContent = "Supabase no está disponible. Revisa supabase-config.js y la conexión a Internet.";
    return;
  }

  const username = normalizeUsername(authForm.elements.username.value);
  const password = authForm.elements.password.value;
  if (!isValidUsername(username)) {
    authError.textContent = "Usa un nombre de 3 a 30 caracteres: letras, números, punto, guion o guion bajo. Empieza y termina con letra o número.";
    return;
  }
  authForm.elements.username.value = username;

  try {
    if (authMode === "sign-up") {
      const inviteCode = normalizeInviteCode(authForm.elements.workspaceInviteCode.value);
      if (inviteCode && !INVITE_CODE_PATTERN.test(inviteCode)) {
        authError.textContent = "El código debe tener 6 caracteres: letras minúsculas, números o los símbolos # $ % &.";
        return;
      }

      const userMetadata = { username };
      if (!inviteCode) {
        userMetadata.workspace_name = authForm.elements.workspaceName.value.trim() || "D y V Gestor";
      }
      const { data, error } = await supabaseClient.auth.signUp({
        email: authEmailForUsername(username),
        password,
        options: { data: userMetadata },
      });
      if (error) throw error;
      if (!data.session) {
        setAuthMode("sign-in");
        authError.textContent = "Supabase todavía exige confirmación por correo. Desactiva «Confirm email» en Authentication → Sign In / Providers.";
        return;
      }

      if (inviteCode) {
        const { error: joinError } = await supabaseClient.rpc("join_workspace_with_invite", {
          invite_code: inviteCode,
        });
        if (joinError) {
          authJoinCode.value = authForm.elements.workspaceInviteCode.value;
          setAuthMode("join");
          authJoinError.textContent = `La cuenta se creó, pero no se pudo unir al taller. Revisa el código e inténtalo otra vez. ${joinError.message}`;
          return;
        }
      }
      await activateSession(data.session);
    } else {
      const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: authEmailForUsername(username),
        password,
      });
      if (error) throw error;
      await activateSession(data.session);
    }
    if (workspaceId) authDialog.close();
  } catch (error) {
    console.error("No se pudo completar el acceso.", error);
    const message = error.message || "No se pudo completar el acceso. Inténtalo nuevamente.";
    if (authMode === "join") authJoinError.textContent = message;
    else authError.textContent = message;
  }
}

async function submitWorkspaceJoin() {
  authJoinError.textContent = "";
  const inviteCode = normalizeInviteCode(authJoinCode.value);
  if (!INVITE_CODE_PATTERN.test(inviteCode)) {
    authJoinError.textContent = "El código debe tener 6 caracteres: letras minúsculas, números o los símbolos # $ % &.";
    return;
  }

  authJoinButton.disabled = true;
  authJoinButton.textContent = "Uniéndote…";
  try {
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) throw new Error("La sesión de usuario ya no está activa. Inicia sesión nuevamente.");

    const { error } = await supabaseClient.rpc("join_workspace_with_invite", {
      invite_code: inviteCode,
    });
    if (error) throw error;
    await activateSession(sessionData.session);
    if (!workspaceId) throw new Error("El código se aceptó, pero no se pudo cargar el taller.");
  } catch (error) {
    console.error("No se pudo unir la cuenta al taller.", error);
    authJoinError.textContent = error.message || "No se pudo unir al taller. Revisa el código e inténtalo otra vez.";
  } finally {
    authJoinButton.disabled = false;
    authJoinButton.textContent = "Unirme al taller";
  }
}

function openWorkspaceInviteDialog() {
  if (!workspaceId || workspaceRole !== "owner") return;
  workspaceInviteResult.value = "";
  workspaceInviteResult.hidden = true;
  workspaceInviteCopyButton.hidden = true;
  workspaceInviteError.textContent = "";
  workspaceInviteGenerateButton.textContent = "Generar código";
  workspaceInviteDialog.showModal();
}

async function generateWorkspaceInvite() {
  workspaceInviteError.textContent = "";
  workspaceInviteGenerateButton.disabled = true;
  workspaceInviteGenerateButton.textContent = "Generando…";
  try {
    const { data, error } = await supabaseClient.rpc("create_workspace_invite");
    if (error) throw error;
    if (typeof data !== "string" || !INVITE_CODE_PATTERN.test(data)) {
      const receivedLength = typeof data === "string" ? data.length : "desconocida";
      throw new Error(
        `Supabase sigue devolviendo un formato no válido (${receivedLength} caracteres). ` +
        "Ejecuta supabase-workspace-invites-migration.sql en Supabase SQL Editor y vuelve a generar el código."
      );
    }
    workspaceInviteResult.value = formatInviteCode(data);
    workspaceInviteResult.hidden = false;
    workspaceInviteCopyButton.hidden = false;
    workspaceInviteGenerateButton.textContent = "Generar otro código";
  } catch (error) {
    console.error("No se pudo generar el código de invitación.", error);
    workspaceInviteError.textContent = error.message || "No se pudo generar el código.";
    workspaceInviteGenerateButton.textContent = "Reintentar";
  } finally {
    workspaceInviteGenerateButton.disabled = false;
  }
}

async function copyWorkspaceInvite() {
  try {
    if (!navigator.clipboard || !navigator.clipboard.writeText) {
      throw new Error("El navegador no permite copiar automáticamente.");
    }
    await navigator.clipboard.writeText(workspaceInviteResult.value);
    showToast("Código copiado. Compártelo con tu compañero.");
  } catch (error) {
    console.error("No se pudo copiar el código de invitación.", error);
    showToast("No se pudo copiar. Selecciona el código y cópialo manualmente.", true);
  }
}

function saveLocalClient(client, existingClient) {
  const nextClients = existingClient
    ? clients.map((item) => item.id === existingClient.id ? client : item)
    : [client, ...clients];
  if (writeLocalState({ clients: nextClients, brands, models, vehicles, appointments })) {
    closeDialog();
    showToast(`${existingClient ? "Cliente actualizado." : "Cliente guardado."}${localSaveNote()}`);
  }
}

function setActivePage(page) {
  activePage = page;
  document.querySelectorAll("[data-page]").forEach((section) => {
    section.hidden = section.dataset.page !== page;
  });
  const sectionName = {
    home: "Inicio",
    clients: "Clientes",
    vehicles: "Vehículos",
    stock: "Existencias",
    codice: "Códice",
    appointments: "Turnos",
  }[page];
  document.querySelectorAll(".nav-item[data-section]").forEach((item) => {
    const isActive = item.dataset.section === sectionName;
    item.classList.toggle("active", isActive);
    if (isActive) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  document.querySelector("#section-name").textContent = sectionName;
  if (page === "vehicles") {
    document.querySelector("#vehicles-list-panel").hidden = false;
    document.querySelector("#vehicle-catalog-panel").hidden = true;
  }
}

function showVehicleCatalog() {
  setActivePage("vehicles");
  document.querySelector("#vehicles-list-panel").hidden = true;
  document.querySelector("#vehicle-catalog-panel").hidden = false;
}

function showVehicleList() {
  setActivePage("vehicles");
  document.querySelector("#vehicles-list-panel").hidden = false;
  document.querySelector("#vehicle-catalog-panel").hidden = true;
}

function getCodiceCardEntries(card) {
  return Array.isArray(card.entries) ? card.entries : [];
}

function renderCodice() {
  const query = codiceSearchInput.value.trim().toLocaleLowerCase("es");
  const visibleCards = codiceCards.filter((card) => {
    return `${card.brandName} ${card.modelName} ${card.year}`.toLocaleLowerCase("es").includes(query);
  });
  document.querySelector("#codice-heading-count").textContent = String(codiceCards.length);
  document.querySelector("#codice-nav-count").textContent = String(codiceCards.length);
  document.querySelector("#home-codice-total").textContent = String(codiceCards.length);
  document.querySelector("#codice-results-label").textContent =
    `${visibleCards.length} ${visibleCards.length === 1 ? "tarjeta" : "tarjetas"}`;

  codiceGrid.innerHTML = visibleCards.map((card) => {
    const entries = getCodiceCardEntries(card);
    return `
      <article class="codice-card">
        <div class="codice-card-heading">
          <span class="codice-card-avatar">${escapeHtml(getInitials(card.brandName, card.modelName))}</span>
          <div>
            <strong>${escapeHtml(card.brandName)} ${escapeHtml(card.modelName)}</strong>
            <small>Año ${escapeHtml(String(card.year))}</small>
          </div>
        </div>
        <div class="codice-card-meta">
          <span><small>CÓDIGOS</small><strong>${entries.length}</strong></span>
        </div>
        <button class="button button-outline codice-open" type="button" data-codice-card-id="${escapeHtml(card.id)}">
          Abrir Códice
        </button>
        <button class="icon-button codice-delete" type="button" data-codice-card-action="delete" data-id="${escapeHtml(card.id)}" aria-label="Eliminar tarjeta Códice" title="Eliminar tarjeta">×</button>
      </article>
    `;
  }).join("");

  const empty = visibleCards.length === 0;
  document.querySelector("#codice-empty-state").classList.toggle("visible", empty);
  codiceGrid.hidden = empty;
  if (empty) {
    const title = document.querySelector("#codice-empty-state h3");
    const copy = document.querySelector("#codice-empty-state p");
    if (codiceCards.length > 0) {
      title.textContent = "No encontramos coincidencias";
      copy.textContent = "Prueba con otra marca, modelo o año.";
    } else {
      title.textContent = "No hay tarjetas Códice";
      copy.textContent = "Crea una tarjeta con marca, modelo y año.";
    }
  }
}

function openCodiceCard(cardId) {
  const card = codiceCards.find((item) => item.id === cardId);
  if (!card) return;
  if (!canEditData()) {
    showToast("Inicia sesión para consultar o modificar Códice.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  activeCodiceVehicleId = cardId;
  document.querySelector("#codice-dialog-title").textContent =
    `${card.brandName} ${card.modelName} · ${card.year}`;
  document.querySelector("#codice-dialog-description").textContent =
    "Códigos originales y alternativos de repuestos";
  renderCodiceEntries();
  codiceDialog.showModal();
}

function renderCodiceEntries() {
  const card = codiceCards.find((item) => item.id === activeCodiceVehicleId);
  if (!card) return;
  const entries = getCodiceCardEntries(card)
    .slice()
    .sort((first, second) =>
      first.partName.localeCompare(second.partName, "es") ||
      first.originalCode.localeCompare(second.originalCode, "es")
    );
  document.querySelector("#codice-entry-list").innerHTML = entries.length
    ? entries.map((entry) => `
      <article class="codice-entry">
        <div class="codice-entry-main">
          <strong>${escapeHtml(entry.partName)}</strong>
          <div class="codice-entry-codes">
            <span><small>CÓDIGO ORIGINAL</small><strong>${escapeHtml(entry.originalCode)}</strong></span>
            ${entry.alternativeCode ? `<span><small>CÓDIGO ALTERNATIVO</small><strong>${escapeHtml(entry.alternativeCode)}</strong></span>` : ""}
          </div>
          ${entry.notes ? `<p>${escapeHtml(entry.notes)}</p>` : '<p class="codice-entry-no-notes">Sin notas adicionales</p>'}
        </div>
        <div class="row-actions">
          <button class="icon-button" type="button" data-codice-entry-action="edit" data-id="${escapeHtml(entry.id)}" aria-label="Editar código ${escapeHtml(entry.partName)}" title="Editar">✎</button>
          <button class="icon-button delete" type="button" data-codice-entry-action="delete" data-id="${escapeHtml(entry.id)}" aria-label="Eliminar código ${escapeHtml(entry.partName)}" title="Eliminar">×</button>
        </div>
      </article>
    `).join("")
    : '<div class="codice-entry-empty">Todavía no hay códigos registrados para esta tarjeta.</div>';
}

function populateCodiceCardModels(brandId, selectedModelId = "", selectedYear = "") {
  const availableModels = models
    .filter((model) => model.brandId === brandId)
    .sort((first, second) => first.name.localeCompare(second.name, "es") || (first.year || 0) - (second.year || 0));
  populateSelect(
    codiceCardModelSelect,
    availableModels.map((model) => ({
      id: model.id,
      label: `${model.name}${model.year ? ` · ${model.year}` : ""}`,
    })),
    "Selecciona un modelo",
    selectedModelId
  );
  const selectedModel = availableModels.find((model) => model.id === (selectedModelId || codiceCardModelSelect.value));
  if (selectedModel) {
    codiceCardForm.elements.year.value = selectedYear || selectedModel.year || "";
  }
}

function openCodiceCardDialog() {
  if (!canEditData()) {
    showToast("Inicia sesión para crear tarjetas Códice.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  codiceCardForm.reset();
  codiceCardError.textContent = "";
  const sortedBrands = [...brands].sort((first, second) => first.name.localeCompare(second.name, "es"));
  populateSelect(codiceCardBrandSelect, sortedBrands.map((brand) => ({
    id: brand.id,
    label: brand.name,
  })), "Selecciona una marca");
  populateSelect(codiceCardModelSelect, [], "Selecciona una marca primero");
  codiceCardDialog.showModal();
  codiceCardBrandSelect.focus();
}

codiceCardBrandSelect.addEventListener("change", () => {
  populateCodiceCardModels(codiceCardBrandSelect.value);
});

codiceCardModelSelect.addEventListener("change", () => {
  const model = models.find((item) => item.id === codiceCardModelSelect.value);
  if (model) codiceCardForm.elements.year.value = model.year || "";
});

codiceCardForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const brand = brands.find((item) => item.id === codiceCardBrandSelect.value);
  const model = models.find((item) => item.id === codiceCardModelSelect.value);
  const year = Number(codiceCardForm.elements.year.value);
  if (!brand || !model || !Number.isInteger(year) || year < 1886 || year > 2200) {
    codiceCardError.textContent = "Selecciona marca, modelo y un año válido.";
    return;
  }
  const duplicate = codiceCards.some((card) =>
    card.brandName.toLocaleLowerCase("es") === brand.name.toLocaleLowerCase("es") &&
    card.modelName.toLocaleLowerCase("es") === model.name.toLocaleLowerCase("es") &&
    Number(card.year) === year
  );
  if (duplicate) {
    codiceCardError.textContent = "Ya existe una tarjeta Códice para esta marca, modelo y año.";
    return;
  }
  const now = new Date().toISOString();
  const card = {
    id: createId(),
    brandName: brand.name,
    modelName: model.name,
    year,
    entries: [],
    createdAt: now,
    updatedAt: now,
  };
  if (writeLocalState({
    clients,
    brands,
    models,
    vehicles,
    appointments,
    stockItems,
    codiceCards: [card, ...codiceCards],
  })) {
    codiceCardDialog.close();
    renderCodice();
    showToast(`Tarjeta Códice creada.${localSaveNote()}`);
  }
});

function openCodiceEntryDialog(entry = null) {
  const card = codiceCards.find((item) => item.id === activeCodiceVehicleId);
  if (!card) return;
  editingCodiceEntryId = entry ? entry.id : null;
  codiceEntryForm.reset();
  codiceEntryError.textContent = "";
  document.querySelector("#codice-entry-dialog-title").textContent =
    entry ? "Editar repuesto" : "Agregar repuesto";
  document.querySelector("#save-codice-entry").textContent =
    entry ? "Guardar cambios" : "Guardar código";
  document.querySelector("#codice-entry-description").textContent =
    `${card.brandName} ${card.modelName} · ${card.year}`;
  if (entry) {
    codiceEntryForm.elements.partName.value = entry.partName;
    codiceEntryForm.elements.originalCode.value = entry.originalCode;
    codiceEntryForm.elements.alternativeCode.value = entry.alternativeCode || "";
    codiceEntryForm.elements.notes.value = entry.notes || "";
  }
  codiceEntryDialog.showModal();
  codiceEntryForm.elements.partName.focus();
}

codiceEntryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const card = codiceCards.find((item) => item.id === activeCodiceVehicleId);
  if (!card) {
    codiceEntryError.textContent = "Selecciona una tarjeta Códice válida.";
    return;
  }
  const partName = codiceEntryForm.elements.partName.value.trim();
  const originalCode = codiceEntryForm.elements.originalCode.value.trim();
  const alternativeCode = codiceEntryForm.elements.alternativeCode.value.trim();
  const notes = codiceEntryForm.elements.notes.value.trim();
  if (!partName || !originalCode) {
    codiceEntryError.textContent = "Completa la pieza y el código original.";
    return;
  }

  const entries = getCodiceCardEntries(card);
  const now = new Date().toISOString();
  const entry = {
    id: editingCodiceEntryId || createId(),
    partName,
    originalCode,
    alternativeCode,
    notes,
    createdAt: entries.find((item) => item.id === editingCodiceEntryId)?.createdAt || now,
    updatedAt: now,
  };
  const nextEntries = editingCodiceEntryId
    ? entries.map((item) => item.id === editingCodiceEntryId ? entry : item)
    : [entry, ...entries];
  const nextCards = codiceCards.map((item) =>
    item.id === card.id ? { ...item, entries: nextEntries, updatedAt: now } : item
  );
  if (writeLocalState({ clients, brands, models, vehicles, appointments, stockItems, codiceCards: nextCards })) {
    codiceEntryDialog.close();
    const wasEditing = Boolean(editingCodiceEntryId);
    editingCodiceEntryId = null;
    renderCodiceEntries();
    renderCodice();
    showToast(`${wasEditing ? "Código actualizado." : "Código agregado."}${localSaveNote()}`);
  }
});

function renderStock() {
  const query = stockSearchInput.value.trim().toLocaleLowerCase("es");
  const visibleItems = stockItems.filter((item) =>
    `${item.name} ${item.description || ""}`.toLocaleLowerCase("es").includes(query)
  );
  const lowCount = stockItems.filter((item) => item.quantity <= item.minimum).length;

  document.querySelector("#stock-products-total").textContent = String(stockItems.length);
  document.querySelector("#stock-low-total").textContent = String(lowCount);
  document.querySelector("#stock-nav-count").textContent = String(stockItems.length);
  document.querySelector("#stock-heading-count").textContent = String(stockItems.length);
  document.querySelector("#stock-results-label").textContent =
    `${visibleItems.length} ${visibleItems.length === 1 ? "producto" : "productos"}`;
  document.querySelector("#stock-footer-count").textContent =
    `Mostrando ${visibleItems.length} de ${stockItems.length} ${stockItems.length === 1 ? "producto" : "productos"}`;

  stockList.innerHTML = visibleItems.map((item) => {
    const low = item.quantity <= item.minimum;
    const price = item.price === null || item.price === undefined || item.price === ""
      ? ""
      : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 2 }).format(item.price);
    return `
      <article class="stock-card${low ? " stock-card-low" : ""}">
        <div class="stock-card-header">
          <div>
            <strong>${escapeHtml(item.name)}</strong>
            <small>${escapeHtml(item.description || "Sin descripción")}</small>
          </div>
          ${low ? '<span class="stock-low-label">Stock bajo</span>' : ""}
        </div>
        ${price ? `<div class="stock-card-price">${escapeHtml(price)}</div>` : '<div class="stock-card-price stock-card-no-price">Sin precio</div>'}
        <div class="stock-card-body">
          <span>Mínimo ${item.minimum}</span>
          <div class="stock-quantity-control">
            <button type="button" data-stock-action="decrease" data-id="${escapeHtml(item.id)}" aria-label="Reducir ${escapeHtml(item.name)}">−</button>
            <strong>${item.quantity}</strong>
            <button type="button" data-stock-action="increase" data-id="${escapeHtml(item.id)}" aria-label="Aumentar ${escapeHtml(item.name)}">+</button>
          </div>
        </div>
        <div class="stock-card-actions">
          <div class="row-actions">
            <button class="icon-button" type="button" data-stock-action="edit" data-id="${escapeHtml(item.id)}" aria-label="Editar ${escapeHtml(item.name)}" title="Editar">✎</button>
            <button class="icon-button delete" type="button" data-stock-action="delete" data-id="${escapeHtml(item.id)}" aria-label="Eliminar ${escapeHtml(item.name)}" title="Eliminar">×</button>
          </div>
        </div>
      </article>
    `;
  }).join("");

  const noMatches = stockItems.length > 0 && visibleItems.length === 0;
  document.querySelector("#stock-empty-state").classList.toggle("visible", visibleItems.length === 0);
  stockList.hidden = visibleItems.length === 0;
  const emptyTitle = document.querySelector("#stock-empty-state h3");
  const emptyCopy = document.querySelector("#stock-empty-state p");
  if (noMatches) {
    emptyTitle.textContent = "No encontramos coincidencias";
    emptyCopy.textContent = "Prueba con otro nombre o descripción.";
  } else {
    emptyTitle.textContent = "El inventario comienza aquí";
    emptyCopy.textContent = "Agrega tu primer producto para comenzar a controlar existencias.";
  }
}

function openStockDialog(item = null) {
  if (!canEditData()) {
    showToast("Inicia sesión para consultar o modificar el inventario.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  editingStockId = item ? item.id : null;
  stockForm.reset();
  stockError.textContent = "";
  document.querySelector("#stock-dialog-title").textContent = item ? "Editar producto" : "Agregar producto";
  document.querySelector("#save-stock").textContent = item ? "Guardar cambios" : "Guardar producto";
  if (item) {
    stockForm.elements.name.value = item.name;
    stockForm.elements.description.value = item.description || "";
    stockForm.elements.quantity.value = item.quantity;
    stockForm.elements.minimum.value = item.minimum;
    stockForm.elements.price.value =
      item.price === null || item.price === undefined ? "" : item.price;
  } else {
    stockForm.elements.quantity.value = "0";
    stockForm.elements.minimum.value = "0";
    stockForm.elements.price.value = "";
  }
  stockDialog.showModal();
  stockForm.elements.name.focus();
}

stockForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = stockForm.elements.name.value.trim();
  const description = stockForm.elements.description.value.trim();
  const quantity = Number(stockForm.elements.quantity.value);
  const minimum = Number(stockForm.elements.minimum.value);
  const priceValue = stockForm.elements.price.value.trim();
  const price = priceValue === "" ? null : Number(priceValue);
  if (!name) {
    stockError.textContent = "Ingresa el nombre del producto.";
    return;
  }
  const duplicateName = stockItems.some((item) =>
    item.id !== editingStockId &&
    item.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es")
  );
  if (duplicateName) {
    stockError.textContent = "Ya existe un producto registrado con ese nombre.";
    return;
  }
  if (!Number.isInteger(quantity) || quantity < 0 || !Number.isInteger(minimum) || minimum < 0) {
    stockError.textContent = "La cantidad y el mínimo deben ser números enteros iguales o mayores a cero.";
    return;
  }
  if (price !== null && (!Number.isFinite(price) || price < 0)) {
    stockError.textContent = "Ingresa un precio válido igual o mayor a cero.";
    return;
  }
  if (price !== null && workspaceId && !stockPriceSupported) {
    stockError.textContent = "La columna price todavía no existe en Supabase. Ejecuta la migración de stock para guardar precios.";
    return;
  }
  const existing = stockItems.find((item) => item.id === editingStockId);
  const now = new Date().toISOString();
  const item = {
    id: editingStockId || createId(),
    name,
    description,
    quantity,
    minimum,
    price,
    createdAt: existing ? existing.createdAt : now,
    updatedAt: now,
  };
  const nextItems = existing
    ? stockItems.map((current) => current.id === existing.id ? item : current)
    : [item, ...stockItems];
  if (writeLocalState({ clients, brands, models, vehicles, appointments, stockItems: nextItems })) {
    stockDialog.close();
    showToast(`${existing ? "Producto actualizado." : "Producto agregado."}${localSaveNote()}`);
  }
});

function populateSelect(select, options, placeholder, selectedId = "") {
  select.innerHTML = `<option value="">${escapeHtml(placeholder)}</option>${options.map((option) => `
    <option value="${escapeHtml(option.id)}">${escapeHtml(option.label)}</option>
  `).join("")}`;
  select.value = selectedId;
}

function populateVehicleModels(brandId, selectedModelId = "") {
  const availableModels = models
    .filter((model) => model.brandId === brandId)
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
  populateSelect(vehicleModelSelect, availableModels.map((model) => ({
    id: model.id,
    label: `${model.name}${model.year ? ` · ${model.year}` : ""}`,
  })), "Selecciona un modelo", selectedModelId);
  vehicleModelSelect.disabled = availableModels.length === 0;
  if (availableModels.length === 0) {
    vehicleModelSelect.innerHTML = '<option value="">Esta marca todavía no tiene modelos</option>';
  }
}

function populateVehicleForm(vehicle = null, clientId = "") {
  const sortedBrands = [...brands].sort((a, b) => a.name.localeCompare(b.name, "es"));
  const sortedClients = [...clients].sort((a, b) =>
    `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, "es")
  );
  const initialBrandId = vehicle ? vehicle.brandId : sortedBrands[0] ? sortedBrands[0].id : "";
  populateSelect(vehicleBrandSelect, sortedBrands.map((brand) => ({ id: brand.id, label: brand.name })), "Selecciona una marca", initialBrandId);
  populateVehicleModels(initialBrandId, vehicle ? vehicle.modelId : "");
  populateSelect(vehicleClientSelect, sortedClients.map((client) => ({
    id: client.id,
    label: `${client.firstName} ${client.lastName}`,
  })), "Selecciona un cliente", clientId || (vehicle ? vehicle.clientId : ""));
  vehicleForm.elements.licensePlate.value = vehicle ? vehicle.licensePlate : "";
}

function populateAppointmentVehicles(clientId, selectedVehicleId = "") {
  const availableVehicles = vehicles
    .filter((vehicle) => vehicle.clientId === clientId)
    .sort((first, second) => getVehicleTitle(first).localeCompare(getVehicleTitle(second), "es"));
  if (!clientId) {
    appointmentVehicleSelect.innerHTML = '<option value="">Selecciona un cliente primero</option>';
    appointmentVehicleSelect.disabled = true;
    return;
  }
  populateSelect(appointmentVehicleSelect, availableVehicles.map((vehicle) => ({
    id: vehicle.id,
    label: `${getVehicleTitle(vehicle)} · ${vehicle.licensePlate}`,
  })), availableVehicles.length ? "Sin vehículo asignado" : "Este cliente no tiene vehículos", selectedVehicleId);
  appointmentVehicleSelect.disabled = availableVehicles.length === 0;
}

function openAppointmentDialog(date = selectedAppointmentDate, appointment = null) {
  if (!canEditData()) {
    showToast("Inicia sesión para consultar o modificar los turnos.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  editingAppointmentId = appointment ? appointment.id : null;
  appointmentForm.reset();
  appointmentError.textContent = "";
  document.querySelector("#appointment-dialog-title").textContent = appointment ? "Editar turno" : "Agendar turno";
  document.querySelector("#save-appointment").textContent = appointment ? "Guardar cambios" : "Guardar turno";
  appointmentDateInput.value = appointment ? appointment.date : date;
  const sortedClients = [...clients].sort((first, second) =>
    `${first.lastName} ${first.firstName}`.localeCompare(`${second.lastName} ${second.firstName}`, "es")
  );
  populateSelect(appointmentClientSelect, sortedClients.map((client) => ({
    id: client.id,
    label: `${client.firstName} ${client.lastName}`,
  })), "Sin cliente asignado", appointment ? appointment.clientId || "" : "");
  populateAppointmentVehicles(appointmentClientSelect.value, appointment ? appointment.vehicleId || "" : "");
  appointmentForm.elements.description.value = appointment ? appointment.description : "";
  appointmentDialog.showModal();
  appointmentDateInput.focus();
}

function saveAppointment(event) {
  event.preventDefault();
  const date = appointmentDateInput.value;
  const clientId = appointmentClientSelect.value || null;
  const vehicleId = appointmentVehicleSelect.value || null;
  const description = appointmentForm.elements.description.value.trim();
  if (!date || !description) {
    appointmentError.textContent = "Selecciona un día e indica la descripción del trabajo.";
    return;
  }
  const parsedDate = parseDateKey(date);
  if (Number.isNaN(parsedDate.getTime()) || dateKey(parsedDate) !== date) {
    appointmentError.textContent = "Selecciona un día válido.";
    return;
  }
  if (clientId && !clients.some((client) => client.id === clientId)) {
    appointmentError.textContent = "Selecciona un cliente válido.";
    return;
  }
  const vehicle = vehicleId ? vehicles.find((item) => item.id === vehicleId) : null;
  if (vehicleId && (!clientId || !vehicle || vehicle.clientId !== clientId)) {
    appointmentError.textContent = "El vehículo debe pertenecer al cliente seleccionado.";
    return;
  }
  const existingAppointment = appointments.find((item) => item.id === editingAppointmentId);
  const appointment = {
    id: editingAppointmentId || createId(),
    date,
    clientId,
    vehicleId,
    description,
    createdAt: existingAppointment ? existingAppointment.createdAt : new Date().toISOString(),
  };
  let nextVehicles = vehicles;
  if (existingAppointment && existingAppointment.vehicleId && existingAppointment.vehicleId !== vehicleId) {
    nextVehicles = vehicles.map((item) => {
      if (item.id !== existingAppointment.vehicleId) return item;
      const entries = getRecordEntries(item).filter((entry) =>
        entry.appointmentId !== existingAppointment.id
      );
      return {
        ...item,
        technicalData: { ...(item.technicalData || {}), entries },
        updatedAt: new Date().toISOString(),
      };
    });
  }
  const nextAppointments = existingAppointment
    ? appointments.map((item) => item.id === existingAppointment.id ? appointment : item)
    : [appointment, ...appointments];
  if (writeLocalState({ clients, brands, models, vehicles: nextVehicles, appointments: nextAppointments })) {
    selectedAppointmentDate = date;
    calendarMonth = new Date(parsedDate.getFullYear(), parsedDate.getMonth(), 1);
    renderAppointments();
    appointmentDialog.close();
    showToast(`${existingAppointment ? "Turno actualizado." : "Turno agendado."}${localSaveNote()}`);
  }
}

function openVehicleDialog(vehicle = null, clientId = "") {
  if (!canEditData()) {
    showToast("Inicia sesión para consultar o modificar los vehículos.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  if (clients.length === 0) {
    showToast("Primero registra un cliente para poder asignarle un vehículo.", true);
    setActivePage("clients");
    return;
  }
  editingVehicleId = vehicle ? vehicle.id : null;
  vehicleError.textContent = "";
  document.querySelector("#vehicle-dialog-title").textContent = vehicle ? "Editar vehículo" : "Agregar vehículo";
  document.querySelector("#save-vehicle").textContent = vehicle ? "Guardar cambios" : "Guardar vehículo";
  populateVehicleForm(vehicle, clientId);
  vehicleDialog.showModal();
  vehicleBrandSelect.focus();
}

function closeDialogById(dialogId) {
  document.querySelector(`#${dialogId}`).close();
}

function openBrandDialog() {
  if (!canEditData()) {
    showToast("Inicia sesión para modificar el catálogo.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  brandForm.reset();
  brandError.textContent = "";
  brandDialog.showModal();
  brandForm.elements.name.focus();
}

function openModelDialog() {
  if (!canEditData()) {
    showToast("Inicia sesión para modificar el catálogo.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  if (brands.length === 0) {
    showToast("Primero agrega una marca al catálogo.", true);
    openBrandDialog();
    return;
  }
  modelForm.reset();
  modelError.textContent = "";
  const sortedBrands = [...brands].sort((a, b) => a.name.localeCompare(b.name, "es"));
  populateSelect(document.querySelector("#model-brand"), sortedBrands.map((brand) => ({ id: brand.id, label: brand.name })), "Selecciona una marca");
  modelDialog.showModal();
  modelForm.elements.name.focus();
}

async function saveBrand(name) {
  const duplicate = brands.some((brand) => brand.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es"));
  if (duplicate) {
    brandError.textContent = "Esa marca ya está registrada.";
    return;
  }
  const brand = { id: createId(), name, createdAt: new Date().toISOString() };
  if (writeLocalState({ clients, brands: [brand, ...brands], models, vehicles, appointments, stockItems, codiceCards })) {
    brandDialog.close();
    showToast(`Marca agregada al catálogo.${localSaveNote()}`);
  }
}

async function saveModel(brandId, name, year) {
  const duplicate = models.some((model) =>
    model.brandId === brandId &&
    model.name.toLocaleLowerCase("es") === name.toLocaleLowerCase("es") &&
    Number(model.year) === year
  );
  if (duplicate) {
    modelError.textContent = "Ese modelo ya está registrado para esta marca y año.";
    return;
  }
  const model = { id: createId(), brandId, name, year, createdAt: new Date().toISOString() };
  if (writeLocalState({ clients, brands, models: [model, ...models], vehicles, appointments, stockItems, codiceCards })) {
    modelDialog.close();
    showToast(`Modelo agregado al catálogo.${localSaveNote()}`);
  }
}

function deleteBrand(brand) {
  const linkedModels = models.filter((model) => model.brandId === brand.id);
  const linkedVehicles = vehicles.filter((vehicle) => vehicle.brandId === brand.id);
  if (linkedModels.length || linkedVehicles.length) {
    showToast(
      `No se puede eliminar ${brand.name}: todavía tiene ${linkedModels.length} modelo(s) o ${linkedVehicles.length} vehículo(s) asociado(s).`,
      true
    );
    return;
  }
  if (!window.confirm(`¿Eliminar la marca "${brand.name}" del catálogo?`)) return;
  addDeletedId(DELETED_BRANDS_KEY, brand.id);
  if (writeLocalState({
    clients,
    brands: brands.filter((item) => item.id !== brand.id),
    models,
    vehicles,
    appointments,
    stockItems,
    codiceCards,
  })) {
    showToast(`Marca eliminada.${localSaveNote()}`);
  }
}

function deleteModel(model) {
  const linkedVehicles = vehicles.filter((vehicle) => vehicle.modelId === model.id);
  if (linkedVehicles.length) {
    showToast(
      `No se puede eliminar ${model.name}${model.year ? ` ${model.year}` : ""}: todavía tiene ${linkedVehicles.length} vehículo(s) asociado(s).`,
      true
    );
    return;
  }
  if (!window.confirm(
    `¿Eliminar el modelo "${model.name}${model.year ? ` ${model.year}` : ""}" del catálogo?`
  )) return;
  addDeletedId(DELETED_MODELS_KEY, model.id);
  if (writeLocalState({
    clients,
    brands,
    models: models.filter((item) => item.id !== model.id),
    vehicles,
    appointments,
    stockItems,
    codiceCards,
  })) {
    showToast(`Modelo eliminado.${localSaveNote()}`);
  }
}

function saveLocalVehicle(vehicle, existingVehicle) {
  const nextVehicles = existingVehicle
    ? vehicles.map((item) => item.id === existingVehicle.id ? vehicle : item)
    : [vehicle, ...vehicles];
  const nextAppointments = existingVehicle
    ? appointments.map((appointment) =>
      appointment.vehicleId === vehicle.id ? { ...appointment, clientId: vehicle.clientId } : appointment
    )
    : appointments;
  if (writeLocalState({ clients, brands, models, vehicles: nextVehicles, appointments: nextAppointments })) {
    vehicleDialog.close();
    showToast(`${existingVehicle ? "Vehículo actualizado." : "Vehículo agregado al cliente."}${localSaveNote()}`);
  }
}

function openVehicleTransferDialog(vehicle) {
  if (!canEditData()) {
    showToast("Inicia sesión para transferir vehículos.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  if (clients.length < 2) {
    showToast("Necesitas al menos dos clientes registrados para realizar una transferencia.", true);
    return;
  }

  transferringVehicleId = vehicle.id;
  transferError.textContent = "";
  document.querySelector("#vehicle-transfer-description").textContent =
    `${getVehicleTitle(vehicle)} · ${vehicle.licensePlate}. Dueño actual: ${getClientName(vehicle.clientId)}.`;
  const availableClients = [...clients]
    .filter((client) => client.id !== vehicle.clientId)
    .sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, "es"));
  populateSelect(transferClientSelect, availableClients.map((client) => ({
    id: client.id,
    label: `${client.firstName} ${client.lastName}`,
  })), "Selecciona el nuevo dueño");
  transferDialog.showModal();
  transferClientSelect.focus();
}

function getRecordEntries(vehicle) {
  const technicalData = vehicle.technicalData || {};
  return Array.isArray(technicalData.entries) ? technicalData.entries : [];
}

function snapshotClient(clientId) {
  const client = clients.find((item) => item.id === clientId);
  return client
    ? {
        clientId: client.id,
        clientName: `${client.firstName} ${client.lastName}`,
        phone: client.phone,
      }
    : { clientId: clientId || null, clientName: "Cliente no disponible", phone: "" };
}

function openVehicleRecord(vehicleId) {
  const vehicle = vehicles.find((item) => item.id === vehicleId);
  if (!vehicle) return;
  activeRecordVehicleId = vehicleId;
  document.querySelector("#vehicle-record-dialog-title").textContent =
    `Ficha técnica · ${vehicle.licensePlate}`;
  document.querySelector("#vehicle-record-description").textContent =
    `${getVehicleTitle(vehicle)}${vehicle.year ? ` · ${vehicle.year}` : ""} · Dueño actual: ${getClientName(vehicle.clientId)}`;
  document.querySelector("#vehicle-record-summary").innerHTML = `
    <span><small>PATENTE</small><strong>${escapeHtml(vehicle.licensePlate)}</strong></span>
    <span><small>VEHÍCULO</small><strong>${escapeHtml(getVehicleTitle(vehicle))}</strong></span>
    <span><small>DUEÑO ACTUAL</small><strong>${escapeHtml(getClientName(vehicle.clientId))}</strong></span>
  `;
  renderVehicleRecord();
  recordDialog.showModal();
}

function renderVehicleRecord() {
  const vehicle = vehicles.find((item) => item.id === activeRecordVehicleId);
  if (!vehicle) return;
  const entries = getRecordEntries(vehicle)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  recordList.innerHTML = entries.length
    ? entries.map((entry) => `
      <article class="service-record-entry">
        <div class="service-record-date">
          <strong>${escapeHtml(formatAppointmentDate(entry.date, { day: "2-digit", month: "short", year: "numeric" }))}</strong>
          <small>${escapeHtml(entry.source === "appointment" ? "Desde turno" : "Entrada manual")}</small>
        </div>
        <div class="service-record-details">
          <span><small>CLIENTE</small><strong>${escapeHtml(entry.clientName)}</strong></span>
          ${entry.phone ? `<span><small>TELÉFONO</small><strong>${escapeHtml(entry.phone)}</strong></span>` : ""}
          <span class="service-record-diagnosis"><small>DIAGNÓSTICO</small><p>${escapeHtml(entry.diagnosis)}</p></span>
          ${entry.budget ? `<span><small>PRESUPUESTO</small><strong>${escapeHtml(entry.budget)}</strong></span>` : ""}
        </div>
      </article>
    `).join("")
    : '<div class="service-record-empty">Todavía no hay consultas registradas para esta patente.</div>';
}

function openRecordEntryDialog() {
  const vehicle = vehicles.find((item) => item.id === activeRecordVehicleId);
  if (!vehicle) return;
  recordEntryForm.reset();
  recordEntryError.textContent = "";
  recordEntryForm.elements.date.value = dateKey(new Date());
  document.querySelector("#record-entry-description").textContent =
    `${vehicle.licensePlate} · ${getVehicleTitle(vehicle)}`;
  const sortedClients = [...clients].sort((a, b) =>
    `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`, "es")
  );
  populateSelect(recordEntryClientSelect, sortedClients.map((client) => ({
    id: client.id,
    label: `${client.firstName} ${client.lastName}`,
  })), "Selecciona un cliente", vehicle.clientId);
  recordEntryDialog.showModal();
  recordEntryForm.elements.date.focus();
}

recordEntryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const vehicle = vehicles.find((item) => item.id === activeRecordVehicleId);
  const date = recordEntryForm.elements.date.value;
  const clientId = recordEntryClientSelect.value;
  const diagnosis = recordEntryForm.elements.diagnosis.value.trim();
  const budget = recordEntryForm.elements.budget.value.trim();
  if (!vehicle || !date || !clientId || !diagnosis) {
    recordEntryError.textContent = "Completa la fecha, el cliente y el diagnóstico.";
    return;
  }
  const parsedDate = parseDateKey(date);
  if (Number.isNaN(parsedDate.getTime()) || dateKey(parsedDate) !== date) {
    recordEntryError.textContent = "Selecciona una fecha válida.";
    return;
  }

  const entry = {
    id: createId(),
    licensePlate: vehicle.licensePlate,
    date,
    source: "manual",
    diagnosis,
    budget,
    createdAt: new Date().toISOString(),
    ...snapshotClient(clientId),
  };
  const technicalData = {
    ...(vehicle.technicalData || {}),
    entries: [...getRecordEntries(vehicle), entry],
  };
  const nextVehicles = vehicles.map((item) =>
    item.id === vehicle.id ? { ...item, technicalData, updatedAt: new Date().toISOString() } : item
  );
  if (writeLocalState({ clients, brands, models, vehicles: nextVehicles, appointments })) {
    recordEntryDialog.close();
    renderVehicleRecord();
    showToast(`Entrada agregada a la ficha de ${vehicle.licensePlate}.${localSaveNote()}`);
  }
});

transferForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const vehicle = vehicles.find((item) => item.id === transferringVehicleId);
  const newClientId = transferClientSelect.value;
  if (!vehicle || !newClientId) {
    transferError.textContent = "Selecciona el nuevo dueño.";
    return;
  }
  const newClient = clients.find((client) => client.id === newClientId);
  if (!newClient) {
    transferError.textContent = "Selecciona un cliente válido.";
    return;
  }
  if (!window.confirm(`¿Transferir ${getVehicleTitle(vehicle)} (${vehicle.licensePlate}) a ${newClient.firstName} ${newClient.lastName}?`)) {
    return;
  }

  const now = new Date().toISOString();
  const transferredVehicle = { ...vehicle, clientId: newClientId, updatedAt: now };
  const nextVehicles = vehicles.map((item) => item.id === vehicle.id ? transferredVehicle : item);
  const nextAppointments = appointments.map((appointment) =>
    appointment.vehicleId === vehicle.id ? { ...appointment, clientId: newClientId } : appointment
  );
  if (writeLocalState({ clients, brands, models, vehicles: nextVehicles, appointments: nextAppointments })) {
    transferDialog.close();
    transferringVehicleId = null;
    showToast(`Vehículo transferido a ${newClient.firstName} ${newClient.lastName}.${localSaveNote()}`);
  }
});

async function deleteVehicle(vehicle) {
  if (!window.confirm(`¿Eliminar el vehículo ${getVehicleTitle(vehicle)} (${vehicle.licensePlate})?`)) return;
  const nextVehicles = vehicles.filter((item) => item.id !== vehicle.id);
  const nextAppointments = appointments.map((appointment) =>
    appointment.vehicleId === vehicle.id ? { ...appointment, vehicleId: null } : appointment
  );
  if (writeLocalState({ clients, brands, models, vehicles: nextVehicles, appointments: nextAppointments })) {
    showToast(`Vehículo eliminado.${localSaveNote()}`);
  }
}

function deleteAppointment(appointment) {
  const confirmed = window.confirm(
    `¿Eliminar el turno del ${formatAppointmentDate(appointment.date)} para "${appointment.description}"?`
  );
  if (!confirmed) return;
  let nextVehicles = vehicles;
  if (appointment.vehicleId) {
    nextVehicles = vehicles.map((vehicle) => {
      if (vehicle.id !== appointment.vehicleId) return vehicle;
      const entries = getRecordEntries(vehicle).filter((entry) =>
        entry.appointmentId !== appointment.id
      );
      return {
        ...vehicle,
        technicalData: { ...(vehicle.technicalData || {}), entries },
        updatedAt: new Date().toISOString(),
      };
    });
  }
  if (writeLocalState({
    clients,
    brands,
    models,
    vehicles: nextVehicles,
    appointments: appointments.filter((item) => item.id !== appointment.id),
  })) {
    showToast(`Turno eliminado.${localSaveNote()}`);
  }
}

function openCloseAppointmentDialog(appointment) {
  if (!canEditData()) {
    showToast("Inicia sesión para cerrar turnos.", true);
    if (supabaseClient && !workspaceId) openAuthDialog();
    return;
  }
  const vehicle = vehicles.find((item) => item.id === appointment.vehicleId);

  closingAppointmentId = appointment.id;
  closeAppointmentError.textContent = "";
  closeAppointmentForm.reset();
  closeAppointmentForm.elements.diagnosis.value = appointment.description || "";
  document.querySelector("#close-appointment-description").textContent = vehicle
    ? `${vehicle.licensePlate} · ${getVehicleTitle(vehicle)} · ${formatAppointmentDate(appointment.date)}`
    : `Turno sin vehículo asignado · ${formatAppointmentDate(appointment.date)}`;
  closeAppointmentDialog.showModal();
  closeAppointmentForm.elements.diagnosis.focus();
}

closeAppointmentForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const appointment = appointments.find((item) => item.id === closingAppointmentId);
  if (!appointment) {
    closeAppointmentError.textContent = "El turno ya no existe.";
    return;
  }
  const vehicle = appointment.vehicleId
    ? vehicles.find((item) => item.id === appointment.vehicleId)
    : null;
  const diagnosis = closeAppointmentForm.elements.diagnosis.value.trim();
  const budget = closeAppointmentForm.elements.budget.value.trim();
  if (!diagnosis) {
    closeAppointmentError.textContent = "Ingresa el diagnóstico o trabajo final.";
    return;
  }
  const confirmationText = vehicle
    ? `¿Cerrar el turno y registrar la entrada de ${vehicle.licensePlate}?`
    : "¿Cerrar este turno?";
  if (!window.confirm(confirmationText)) return;

  const closedAt = new Date().toISOString();
  let nextVehicles = vehicles;
  if (vehicle) {
    const entries = getRecordEntries(vehicle);
    const entry = {
      id: `appointment:${appointment.id}`,
      appointmentId: appointment.id,
      licensePlate: vehicle.licensePlate,
      date: appointment.date,
      source: "closed-appointment",
      diagnosis,
      budget,
      createdAt: closedAt,
      ...snapshotClient(appointment.clientId),
    };
    const entryIndex = entries.findIndex((item) => item.appointmentId === appointment.id);
    const nextEntries = entryIndex >= 0
      ? entries.map((item, index) => index === entryIndex ? entry : item)
      : [...entries, entry];
    nextVehicles = vehicles.map((item) =>
      item.id === vehicle.id
        ? {
            ...item,
            technicalData: { ...(item.technicalData || {}), entries: nextEntries },
            updatedAt: closedAt,
          }
        : item
    );
  }

  if (writeLocalState({
    clients,
    brands,
    models,
    vehicles: nextVehicles,
    appointments: appointments.filter((item) => item.id !== appointment.id),
  })) {
    closingAppointmentId = null;
    closeAppointmentDialog.close();
    renderAppointments();
    showToast(vehicle
      ? `Turno cerrado y cargado en la ficha de ${vehicle.licensePlate}.${localSaveNote()}`
      : `Turno cerrado.${localSaveNote()}`
    );
  }
});

document.querySelector("#add-client-top").addEventListener("click", () => openDialog());
document.querySelector("#add-client").addEventListener("click", () => openDialog());
document.querySelector("#empty-add").addEventListener("click", () => openDialog());
document.querySelector("#close-dialog").addEventListener("click", closeDialog);
document.querySelector("#cancel-dialog").addEventListener("click", closeDialog);
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) closeDialog();
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const firstName = form.elements.firstName.value.trim();
  const lastName = form.elements.lastName.value.trim();
  const phone = form.elements.phone.value.trim();
  if (!firstName || !lastName || !phone) {
    formError.textContent = "Completa el nombre, el apellido y el número telefónico.";
    return;
  }
  if (!canEditClients()) {
    formError.textContent = "Inicia sesión para guardar en la base sincronizada.";
    return;
  }

  const now = new Date().toISOString();
  const existingClient = clients.find((client) => client.id === editingId);
  const client = {
    id: editingId || createId(),
    firstName,
    lastName,
    phone,
    createdAt: existingClient ? existingClient.createdAt : now,
    updatedAt: now,
  };

  saveLocalClient(client, existingClient);
});

clientList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "toggle-vehicles") {
    if (expandedClientIds.has(button.dataset.id)) expandedClientIds.delete(button.dataset.id);
    else expandedClientIds.add(button.dataset.id);
    renderClients();
    return;
  }
  if (action === "assign-vehicle") {
    openVehicleDialog(null, button.dataset.clientId);
    return;
  }
  if (action === "open-record") {
    openVehicleRecord(button.dataset.id);
    return;
  }
  if (action === "transfer-vehicle") {
    const vehicle = vehicles.find((item) => item.id === button.dataset.id);
    if (vehicle) openVehicleTransferDialog(vehicle);
    return;
  }
  if (action === "edit-vehicle" || action === "delete-vehicle") {
    const vehicle = vehicles.find((item) => item.id === button.dataset.id);
    if (!vehicle) return;
    if (action === "edit-vehicle") openVehicleDialog(vehicle);
    else await deleteVehicle(vehicle);
    return;
  }

  const client = clients.find((item) => item.id === button.dataset.id);
  if (!client) return;

  if (action === "edit") {
    openDialog(client);
    return;
  }
  if (action === "delete") {
    const clientVehicleCount = vehicles.filter((vehicle) => vehicle.clientId === client.id).length;
    const vehicleNotice = clientVehicleCount
      ? ` También se eliminarán sus ${clientVehicleCount} ${clientVehicleCount === 1 ? "vehículo registrado" : "vehículos registrados"}.`
      : "";
    const confirmed = window.confirm(`¿Eliminar a ${client.firstName} ${client.lastName} de la base de clientes?${vehicleNotice}`);
    if (!confirmed) return;
    if (writeLocalState({
      clients: clients.filter((item) => item.id !== client.id),
      brands,
      models,
      vehicles: vehicles.filter((vehicle) => vehicle.clientId !== client.id),
      appointments: appointments.map((appointment) =>
        appointment.clientId === client.id
          ? { ...appointment, clientId: null, vehicleId: null }
          : appointment
      ),
    })) {
      showToast(`Cliente eliminado.${localSaveNote()}`);
    }
  }
});

vehicleList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const vehicle = vehicles.find((item) => item.id === button.dataset.id);
  if (!vehicle) return;
  if (button.dataset.action === "open-record") {
    openVehicleRecord(vehicle.id);
    return;
  }
  if (button.dataset.action === "edit-vehicle") openVehicleDialog(vehicle);
  else if (button.dataset.action === "transfer-vehicle") openVehicleTransferDialog(vehicle);
  else if (button.dataset.action === "delete-vehicle") await deleteVehicle(vehicle);
});

vehicleSearchInput.addEventListener("input", renderVehiclePage);
vehicleBrandSelect.addEventListener("change", () => populateVehicleModels(vehicleBrandSelect.value));

vehicleForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  vehicleError.textContent = "";
  const brandId = vehicleBrandSelect.value;
  const modelId = vehicleModelSelect.value;
  const clientId = vehicleClientSelect.value;
  const licensePlate = vehicleForm.elements.licensePlate.value.trim().toLocaleUpperCase("es");
  const brand = brands.find((item) => item.id === brandId);
  const model = models.find((item) => item.id === modelId && item.brandId === brandId);
  const client = clients.find((item) => item.id === clientId);

  if (!brand || !model || !client) {
    vehicleError.textContent = "Selecciona una marca, un modelo y el cliente propietario.";
    return;
  }
  if (!Number.isInteger(model.year) || model.year < 1886 || model.year > 2200) {
    vehicleError.textContent = "El modelo seleccionado no tiene un año válido. Actualízalo en Marcas y modelos.";
    return;
  }
  if (!licensePlate) {
    vehicleError.textContent = "Ingresa la patente del vehículo.";
    return;
  }
  const duplicatePlate = vehicles.some((item) =>
    item.id !== editingVehicleId && item.licensePlate.toLocaleUpperCase("es") === licensePlate
  );
  if (duplicatePlate) {
    vehicleError.textContent = "Ya hay un vehículo registrado con esa patente.";
    return;
  }
  if (!canEditData()) {
    vehicleError.textContent = "Inicia sesión para guardar en la base sincronizada.";
    return;
  }

  const now = new Date().toISOString();
  const existingVehicle = vehicles.find((item) => item.id === editingVehicleId);
  const vehicle = {
    id: editingVehicleId || createId(),
    clientId,
    brandId,
    modelId,
    year: model.year,
    licensePlate,
    technicalData: existingVehicle ? existingVehicle.technicalData || {} : {},
    createdAt: existingVehicle ? existingVehicle.createdAt : now,
    updatedAt: now,
  };
  saveLocalVehicle(vehicle, existingVehicle);
});

brandForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = brandForm.elements.name.value.trim();
  if (!name) {
    brandError.textContent = "Escribe el nombre de la marca.";
    return;
  }
  if (!canEditData()) {
    brandError.textContent = "Inicia sesión para guardar en el catálogo.";
    return;
  }
  await saveBrand(name);
});

modelForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const brandId = modelForm.elements.brandId.value;
  const name = modelForm.elements.name.value.trim();
  const year = Number(modelForm.elements.year.value);
  if (!brands.some((brand) => brand.id === brandId) || !name || !Number.isInteger(year)) {
    modelError.textContent = "Selecciona una marca, escribe el modelo e indica el año.";
    return;
  }
  if (year < 1886 || year > 2200) {
    modelError.textContent = "Ingresa un año válido entre 1886 y 2200.";
    return;
  }
  if (!canEditData()) {
    modelError.textContent = "Inicia sesión para guardar en el catálogo.";
    return;
  }
  await saveModel(brandId, name, year);
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    if (activePage !== "clients" && activePage !== "vehicles") return;
    event.preventDefault();
    (activePage === "vehicles" ? vehicleSearchInput : clientSearchInput).focus();
  }
});

document.querySelector(".brand").addEventListener("click", (event) => {
  event.preventDefault();
  setActivePage("home");
});

document.querySelectorAll("[data-home-page]").forEach((card) => {
  card.addEventListener("click", () => setActivePage(card.dataset.homePage));
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    const section = item.dataset.section;
    if (section === "Inicio") setActivePage("home");
    else if (section === "Clientes") setActivePage("clients");
    else if (section === "Vehículos") showVehicleList();
    else if (section === "Existencias") setActivePage("stock");
    else if (section === "Códice") setActivePage("codice");
    else if (section === "Turnos") setActivePage("appointments");
    else showToast(`${section}: este módulo estará disponible próximamente.`);
  });
});

document.querySelector("#home-open-calendar").addEventListener("click", () => setActivePage("appointments"));
document.querySelector("#home-open-stock").addEventListener("click", () => setActivePage("stock"));
codiceSearchInput.addEventListener("input", renderCodice);
codiceGrid.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-codice-card-action='delete']");
  if (deleteButton) {
    const card = codiceCards.find((item) => item.id === deleteButton.dataset.id);
    if (!card) return;
    if (!window.confirm(`¿Eliminar la tarjeta Códice de ${card.brandName} ${card.modelName} ${card.year}?`)) return;
    if (writeLocalState({
      clients,
      brands,
      models,
      vehicles,
      appointments,
      stockItems,
      codiceCards: codiceCards.filter((item) => item.id !== card.id),
    })) {
      renderCodice();
      showToast(`Tarjeta Códice eliminada.${localSaveNote()}`);
    }
    return;
  }
  const button = event.target.closest("[data-codice-card-id]");
  if (button) openCodiceCard(button.dataset.codiceCardId);
});
document.querySelector("#add-codice-card").addEventListener("click", openCodiceCardDialog);
document.querySelector("#add-codice-entry").addEventListener("click", () => openCodiceEntryDialog());
document.querySelector("#codice-entry-list").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-codice-entry-action]");
  if (!button) return;
  const card = codiceCards.find((item) => item.id === activeCodiceVehicleId);
  if (!card) return;
  const entries = getCodiceCardEntries(card);
  const entry = entries.find((item) => item.id === button.dataset.id);
  if (!entry) return;
  if (button.dataset.codiceEntryAction === "edit") {
    openCodiceEntryDialog(entry);
  } else if (button.dataset.codiceEntryAction === "delete") {
    if (!window.confirm(`¿Eliminar el código registrado para "${entry.partName}"?`)) return;
    const now = new Date().toISOString();
    const nextCards = codiceCards.map((item) =>
      item.id === card.id
        ? { ...item, entries: entries.filter((current) => current.id !== entry.id), updatedAt: now }
        : item
    );
    if (writeLocalState({ clients, brands, models, vehicles, appointments, stockItems, codiceCards: nextCards })) {
      renderCodiceEntries();
      renderCodice();
      showToast(`Código eliminado.${localSaveNote()}`);
    }
  }
});
homeNextContent.addEventListener("click", (event) => {
  const dateButton = event.target.closest("[data-home-appointment-date]");
  if (dateButton) {
    selectedAppointmentDate = dateButton.dataset.homeAppointmentDate;
    const date = parseDateKey(selectedAppointmentDate);
    calendarMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    setActivePage("appointments");
    renderAppointments();
    return;
  }
  if (event.target.closest("[data-home-new-appointment]")) {
    setActivePage("appointments");
    openAppointmentDialog();
  }
});

document.querySelector("#add-appointment").addEventListener("click", () => openAppointmentDialog());
document.querySelector("#add-appointment-selected").addEventListener("click", () => openAppointmentDialog());
document.querySelector("#close-appointment-dialog").addEventListener("click", () => appointmentDialog.close());
document.querySelector("#cancel-appointment-dialog").addEventListener("click", () => appointmentDialog.close());
appointmentForm.addEventListener("submit", saveAppointment);
appointmentClientSelect.addEventListener("change", () => populateAppointmentVehicles(appointmentClientSelect.value));
document.querySelector("#calendar-previous-month").addEventListener("click", () => {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1);
  selectedAppointmentDate = dateKey(calendarMonth);
  renderAppointments();
});
document.querySelector("#calendar-next-month").addEventListener("click", () => {
  calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1);
  selectedAppointmentDate = dateKey(calendarMonth);
  renderAppointments();
});
calendarGrid.addEventListener("click", (event) => {
  const dayButton = event.target.closest("[data-calendar-date]");
  if (!dayButton) return;
  selectedAppointmentDate = dayButton.dataset.calendarDate;
  renderAppointments();
});
appointmentList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-appointment-action], [data-create-appointment]");
  if (!button) return;
  if (button.dataset.createAppointment !== undefined) {
    openAppointmentDialog(selectedAppointmentDate);
    return;
  }
  const appointment = appointments.find((item) => item.id === button.dataset.id);
  if (!appointment) return;
  if (button.dataset.appointmentAction === "edit") openAppointmentDialog(appointment.date, appointment);
  else if (button.dataset.appointmentAction === "close") openCloseAppointmentDialog(appointment);
  else if (button.dataset.appointmentAction === "delete") deleteAppointment(appointment);
});

document.querySelector("#add-vehicle-top").addEventListener("click", () => openVehicleDialog());
document.querySelector("#add-stock-top").addEventListener("click", () => openStockDialog());
document.querySelector("#add-stock").addEventListener("click", () => openStockDialog());
document.querySelector("#stock-empty-add").addEventListener("click", () => openStockDialog());
stockSearchInput.addEventListener("input", renderStock);
stockList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-stock-action]");
  if (!button) return;
  const item = stockItems.find((current) => current.id === button.dataset.id);
  if (!item) return;
  const action = button.dataset.stockAction;
  if (action === "edit") {
    openStockDialog(item);
    return;
  }
  if (action === "delete") {
    if (!window.confirm(`¿Eliminar el producto "${item.name}" del inventario?`)) return;
    if (writeLocalState({
      clients,
      brands,
      models,
      vehicles,
      appointments,
      stockItems: stockItems.filter((current) => current.id !== item.id),
    })) showToast(`Producto eliminado.${localSaveNote()}`);
    return;
  }
  const change = action === "increase" ? 1 : -1;
  if (item.quantity + change < 0) {
    showToast("La cantidad no puede ser negativa.", true);
    return;
  }
  const now = new Date().toISOString();
  const nextItems = stockItems.map((current) =>
    current.id === item.id
      ? { ...current, quantity: current.quantity + change, updatedAt: now }
      : current
  );
  if (writeLocalState({ clients, brands, models, vehicles, appointments, stockItems: nextItems })) {
    renderStock();
  }
});
document.querySelector("#add-record-entry").addEventListener("click", openRecordEntryDialog);
document.querySelector("#print-record").addEventListener("click", () => {
  if (!activeRecordVehicleId) return;
  window.print();
});
document.querySelector("#add-vehicle").addEventListener("click", () => openVehicleDialog());
document.querySelector("#vehicle-empty-add").addEventListener("click", () => openVehicleDialog());
document.querySelector("#open-catalog").addEventListener("click", showVehicleCatalog);
document.querySelector("#back-to-vehicles").addEventListener("click", showVehicleList);
document.querySelector("#add-brand").addEventListener("click", openBrandDialog);
document.querySelector("#add-model").addEventListener("click", openModelDialog);
document.querySelector("#brand-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-catalog-action='delete-brand']");
  if (!button) return;
  const brand = brands.find((item) => item.id === button.dataset.id);
  if (brand) deleteBrand(brand);
});
document.querySelector("#model-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-catalog-action='delete-model']");
  if (!button) return;
  const model = models.find((item) => item.id === button.dataset.id);
  if (model) deleteModel(model);
});
document.querySelector("#vehicle-catalog-link").addEventListener("click", () => {
  vehicleDialog.close();
  showVehicleCatalog();
});
document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => closeDialogById(button.dataset.closeDialog));
});
for (const modal of [vehicleDialog, transferDialog, recordDialog, recordEntryDialog, closeAppointmentDialog, stockDialog, codiceCardDialog, codiceDialog, codiceEntryDialog, brandDialog, modelDialog]) {
  modal.addEventListener("click", (event) => {
    if (event.target === modal) modal.close();
  });
}

authButton.addEventListener("click", async () => {
  if (!supabaseClient) {
    openAuthDialog();
    return;
  }
  if (!activeUserId) {
    openAuthDialog();
    return;
  }
  if (!window.confirm("¿Cerrar sesión en este dispositivo?")) return;
  const { error } = await supabaseClient.auth.signOut();
  if (error) {
    console.error("No se pudo cerrar la sesión.", error);
    showToast(`No se pudo cerrar la sesión: ${error.message}`, true);
  } else {
    await activateSession(null);
    showToast("Sesión cerrada en este dispositivo.");
  }
});

cloudSaveButton.addEventListener("click", () => void saveCloudChanges());
cloudReloadButton.addEventListener("click", () => void reloadCloudData());
presenceButton.addEventListener("click", () => {
  const willOpen = presencePanel.hidden;
  presencePanel.hidden = !willOpen;
  presenceButton.setAttribute("aria-expanded", String(willOpen));
});
document.addEventListener("click", (event) => {
  if (!presenceWrap.contains(event.target) && !presencePanel.hidden) {
    presencePanel.hidden = true;
    presenceButton.setAttribute("aria-expanded", "false");
  }
});
authModeToggle.addEventListener("click", () => {
  setAuthMode(authMode === "sign-in" ? "sign-up" : "sign-in");
});
authForm.addEventListener("submit", submitAuth);
authJoinButton.addEventListener("click", () => void submitWorkspaceJoin());
workspaceInviteButton.addEventListener("click", openWorkspaceInviteDialog);
workspaceInviteGenerateButton.addEventListener("click", () => void generateWorkspaceInvite());
workspaceInviteCopyButton.addEventListener("click", () => void copyWorkspaceInvite());
workspaceInviteCloseButton.addEventListener("click", () => workspaceInviteDialog.close());
document.querySelector("#close-auth-dialog").addEventListener("click", () => authDialog.close());
clientSearchInput.addEventListener("input", renderClients);

if (hasCloudSettings) {
  clients = [];
  brands = [];
  models = [];
  vehicles = [];
  appointments = [];
  stockItems = [];
  renderAll();
  updateAuthButton();
  if (!cloudSettingsValid || !supabaseClient) {
    setConnectionStatus("Revisa la configuración de Supabase", "offline");
    showToast("La sincronización está configurada, pero Supabase no está listo. Revisa supabase-config.js.", true);
  } else {
    setConnectionStatus("Conectando con Supabase…", "offline");
    authButton.hidden = false;
    supabaseClient.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => {
        void activateSession(session);
      }, 0);
    });
    supabaseClient.auth.getSession().then(({ data, error }) => {
      if (error) throw error;
      if (data.session) {
        void activateSession(data.session);
      } else {
        setConnectionStatus("Inicia sesión para sincronizar este dispositivo", "offline");
        openAuthDialog();
      }
    }).catch((error) => {
      console.error("No se pudo recuperar la sesión de Supabase.", error);
      setConnectionStatus("No se pudo conectar con Supabase", "offline");
      showToast(`No se pudo conectar con Supabase: ${error.message}`, true);
    });
  }
} else {
  applyLocalState(readLocalState());
  renderAll();
  setConnectionStatus("Solo en este dispositivo · conecta Supabase para sincronizar", "local");
  updateAuthButton();
}

window.addEventListener("online", () => {
  if (workspaceId && !hasUnsavedCloudChanges()) {
    setConnectionStatus("Conexión disponible · pulsa Cargar nube para actualizar", "online");
  }
});
window.addEventListener("offline", () => {
  if (workspaceId) setConnectionStatus("Sin conexión · borrador guardado en este dispositivo", "offline");
});
