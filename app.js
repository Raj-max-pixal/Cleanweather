import { DEFAULT_PROFILE, getFallbackAnswer, getSuggestions, normalizeProfile } from './src/guide.js';

const profile = { ...DEFAULT_PROFILE };
const selectedChoices = new Set();
let airQuality = null;
let airRequest = 0;

const ui = {
  plan: document.querySelector('#plan-grid'),
  location: document.querySelector('#hero-location'),
  profileName: document.querySelector('#profile-name'),
  avatar: document.querySelector('#avatar'),
  locationInput: document.querySelector('#location-input'),
  commuteSelect: document.querySelector('#routine-select'),
  householdSelect: document.querySelector('#home-select'),
  choices: document.querySelector('#impact-choices'),
  benefits: document.querySelector('#impact-benefits'),
  dialog: document.querySelector('#profile-dialog'),
  questionInput: document.querySelector('#question-input'),
  questionButton: document.querySelector('#question-form button'),
  answer: document.querySelector('#answer'),
  aqiLink: document.querySelector('#aqi-link'),
  airLocation: document.querySelector('#air-location'),
  airReading: document.querySelector('#air-reading'),
  airUpdated: document.querySelector('#air-updated'),
  airStatus: document.querySelector('#air-status-label'),
  airGuidance: document.querySelector('#air-guidance')
};

function element(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  node.textContent = text;
  return node;
}

function renderCard(item) {
  const card = element('article', 'plan-card');
  const top = element('div', 'card-top');
  top.append(element('span', 'card-icon', item.icon), element('span', 'card-tag', item.tag));
  const effect = element('p', 'card-impact');
  effect.append(element('strong', '', 'Why it helps: '), document.createTextNode(item.impact));
  const active = selectedChoices.has(item.id);
  const action = element('button', 'choice-button', active ? '✓ I’ll try this' : '＋ I’ll try this');
  action.type = 'button';
  action.dataset.choiceId = item.id;
  action.setAttribute('aria-pressed', String(active));
  action.setAttribute('aria-label', `${active ? 'Remove' : 'Add'} “${item.title}” to your plan`);
  card.append(top, element('h3', '', item.title), element('p', '', item.text), effect, action);
  return card;
}

function renderPlan() {
  const suggestions = getSuggestions(profile);
  const cards = document.createDocumentFragment();
  for (const suggestion of suggestions) cards.append(renderCard(suggestion));
  ui.plan.replaceChildren(cards);

  const city = profile.location.split(',')[0].trim() || 'Your';
  ui.location.textContent = profile.location;
  ui.profileName.textContent = `${city} home`;
  ui.avatar.textContent = (city[0] || 'Y').toUpperCase();
  ui.aqiLink.href = `https://www.google.com/search?q=${encodeURIComponent(`${profile.location} official AQI`)}`;

  const selected = suggestions.filter(item => selectedChoices.has(item.id));
  ui.choices.textContent = String(selected.length);
  ui.benefits.textContent = String(new Set(selected.map(item => item.benefit)).size);
}

function openProfile() {
  ui.locationInput.value = profile.location;
  ui.commuteSelect.value = profile.commute;
  ui.householdSelect.value = profile.household;
  ui.dialog.showModal();
}

function renderAnswer(titleText, bodyText, source) {
  const title = element('strong', '', source ? `${titleText} · ${source}` : titleText);
  ui.answer.replaceChildren(title, document.createTextNode(bodyText));
  ui.answer.hidden = false;
  ui.answer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

async function loadAirQuality(location) {
  const request = ++airRequest;
  ui.airStatus.textContent = 'CHECKING NEARBY MODEL';
  ui.airLocation.textContent = 'Getting a nearby estimate…';
  ui.airReading.textContent = '—';
  ui.airUpdated.textContent = 'PM₂.₅ · updating';
  airQuality = null;

  try {
    const response = await fetch(`/api/air-quality?location=${encodeURIComponent(location)}`, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(12000)
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'Air data is unavailable.');
    if (request !== airRequest) return;

    airQuality = payload.current;
    ui.airStatus.textContent = 'MODELED PARTICLE ESTIMATE';
    ui.airLocation.textContent = `${payload.place} · regional model, not a station reading`;
    ui.airReading.textContent = Number.isFinite(payload.current.pm2_5)
      ? String(Math.round(payload.current.pm2_5 * 10) / 10)
      : '—';
    ui.airUpdated.textContent = `µg/m³ · model time ${payload.current.time || 'not available'}`;
  } catch {
    if (request !== airRequest) return;
    ui.airStatus.textContent = 'MODEL DATA UNAVAILABLE';
    ui.airLocation.textContent = 'No nearby modeled reading could be loaded.';
    ui.airUpdated.textContent = 'Use your local official AQI';
  }
}

document.querySelector('#today-date').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'short', month: 'short', day: 'numeric'
}).format(new Date()).toUpperCase();

document.querySelector('#edit-location').addEventListener('click', openProfile);
document.querySelector('#customize-button').addEventListener('click', openProfile);
document.querySelector('#profile-button').addEventListener('click', openProfile);

document.querySelector('#save-profile').addEventListener('click', () => {
  const updated = normalizeProfile({
    location: ui.locationInput.value,
    commute: ui.commuteSelect.value,
    household: ui.householdSelect.value
  });
  Object.assign(profile, updated);
  renderPlan();
  ui.dialog.close();
  void loadAirQuality(profile.location);
});

ui.plan.addEventListener('click', event => {
  const button = event.target.closest('[data-choice-id]');
  if (!button) return;
  if (selectedChoices.has(button.dataset.choiceId)) selectedChoices.delete(button.dataset.choiceId);
  else selectedChoices.add(button.dataset.choiceId);
  renderPlan();
});

document.querySelector('#question-form').addEventListener('submit', async event => {
  event.preventDefault();
  const question = ui.questionInput.value.trim();
  if (!question) return;

  ui.questionButton.disabled = true;
  ui.questionButton.textContent = '…';
  ui.questionInput.disabled = true;
  ui.answer.hidden = false;
  ui.answer.textContent = 'Putting together a practical answer…';

  try {
    const response = await fetch('/api/assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ question, profile, airQuality }),
      signal: AbortSignal.timeout(20000)
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || 'The AI guide is unavailable.');
    renderAnswer('Clearweather AI guide', payload.answer, 'Gemini · Vercel AI Gateway');
  } catch {
    const fallback = getFallbackAnswer(question, profile);
    renderAnswer(fallback.title, fallback.body, 'Quick guide · AI temporarily unavailable');
  } finally {
    ui.questionInput.value = '';
    ui.questionInput.disabled = false;
    ui.questionButton.disabled = false;
    ui.questionButton.textContent = '↑';
  }
});

renderPlan();
void loadAirQuality(profile.location);
