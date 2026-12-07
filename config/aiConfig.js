const fs = require('fs');
const path = require('path');

const AI_CONFIG_FILE = path.join(__dirname, '..', 'ai_config.json');
const DEFAULT_MODEL = process.env.DEFAULT_AI_MODEL || 'gemini-3.6-flash';
const DEFAULT_API_KEY = process.env.GOOGLE_AI_API_KEY || process.env.GEMINI_API_KEY || '';

const SUPPORTED_MODELS = [
  { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash (Engine Terbaru)', tag: 'Terbaru', badgeColor: 'emerald' },
  { id: 'gemini-3.6-flash', name: 'Gemini 3.6 Flash (Next-Gen Responsive Engine)', tag: 'Ultra-Fast', badgeColor: 'amber' },
  { id: 'gemma-4-31b-it', name: 'Gemma 4 31B Multimodal (Document Vision)', tag: 'Heavy Vision', badgeColor: 'blue' },
  { id: 'gemini-3.1-pro-preview', name: 'Gemini 3.1 Pro (Deep Academic Reasoning)', tag: 'Deep Reasoning', badgeColor: 'purple' }
];

function getAiConfig() {
  const defaults = {
    model: DEFAULT_MODEL,
    api_key: DEFAULT_API_KEY,
    provider: 'AI Multimodal Engine (Google AI Studio & Local Intelligent Parser)',
    status: 'ONLINE',
    last_tested: null,
    latency_ms: 180,
    supported_models: SUPPORTED_MODELS
  };

  if (fs.existsSync(AI_CONFIG_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(AI_CONFIG_FILE, 'utf8'));
      return { ...defaults, ...data, supported_models: SUPPORTED_MODELS };
    } catch (e) {
      console.warn('Failed to parse ai_config.json, using defaults:', e.message);
    }
  }
  return defaults;
}

function saveAiConfig({ model, api_key, latency_ms, status }) {
  const current = getAiConfig();
  if (model) current.model = model.trim();
  if (api_key) current.api_key = api_key.trim();
  if (latency_ms !== undefined) current.latency_ms = latency_ms;
  if (status) current.status = status;
  current.last_updated = new Date().toISOString();

  try {
    fs.writeFileSync(AI_CONFIG_FILE, JSON.stringify(current, null, 2), 'utf8');
  } catch (e) {
    console.error('Failed to write ai_config.json:', e.message);
  }
  return current;
}

module.exports = {
  getAiConfig,
  saveAiConfig,
  SUPPORTED_MODELS
};
