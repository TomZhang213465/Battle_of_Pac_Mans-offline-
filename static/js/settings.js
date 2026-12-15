/** Saved game settings and validation limits. */
const DEFAULT_SETTINGS = Object.freeze({
  initialSpeed: 5,
  acceleration: 0.5,
  rockInterval: 14,
  initialRocks: 0,
  mapSize: 25,


});

const SETTING_RULES = Object.freeze({
  initialSpeed: { min: 1, max: 20, integer: false },
  acceleration: { min: 0, max: 5, integer: false },
  rockInterval: { min: 2, max: 120, integer: true },
  initialRocks: { min: 0, max: 20, integer: true },
  mapSize: { min: 10, max: 50, integer: true },


});

function validateSettings(values) {
  const errors = {};
  for (const [name, rule] of Object.entries(SETTING_RULES)) {
    const raw = values[name];
    const value = Number(raw);
    if (raw === "" || raw === null || raw === undefined || !Number.isFinite(value) || value < rule.min || value > rule.max || (rule.integer && !Number.isInteger(value))) {
      errors[name] = `请输入 ${rule.min}–${rule.max}${rule.integer ? " 的整数" : " 之间的数字"}`;
    }
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem("pacman-game-settings") || localStorage.getItem("snake-game-settings"));
    const candidate = { ...DEFAULT_SETTINGS, ...saved };
    return validateSettings(candidate).valid ? candidate : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(values) {
  try { localStorage.setItem("pacman-game-settings", JSON.stringify(values)); }
  catch { /* Settings remain active for the current browser session. */ }
}



