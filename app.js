/* Clearweather is a self-contained guide; no question or profile leaves this page. */
'use strict';

const profile = {
  location: 'New Delhi, India',
  commute: 'car',
  household: 'family'
};

const suggestions = [
  {
    id: 'ventilate', icon: '⌂', tag: 'AT HOME', group: 'all', benefit: 'indoor air',
    title: 'Ventilate when outdoor air is cleaner',
    text: 'Check a trusted local AQI first. Open windows when outdoor pollution is lower, then close them when it rises.',
    impact: 'Can reduce indoor pollutant buildup when the air outside is cleaner.'
  },
  {
    id: 'cooking', icon: '♨', tag: 'AT HOME', group: 'all', benefit: 'indoor air',
    title: 'Run the kitchen exhaust while cooking',
    text: 'Use a vented range hood if available. Avoid candles and incense indoors, which can add particles.',
    impact: 'Helps remove cooking emissions at their source; a recirculating hood may not vent outdoors.'
  },
  {
    id: 'purifier', icon: '◈', tag: 'AT HOME', group: 'sensitive', benefit: 'indoor air',
    title: 'Create one cleaner-air room',
    text: 'On high-pollution days, keep windows closed. If available, use a correctly sized HEPA purifier and maintain its filter.',
    impact: 'A maintained HEPA purifier can reduce airborne particles in that room; it does not remove every pollutant.'
  },
  {
    id: 'shared-ride', icon: '↗', tag: 'GETTING AROUND', group: 'car', benefit: 'shared air',
    title: 'Share or skip one short car trip',
    text: 'Try a shared ride, public transport, or combine errands when the route is accessible and conditions feel safe.',
    impact: 'Fewer solo vehicle trips mean less tailpipe exhaust and fuel use; the effect depends on distance and vehicle.'
  },
  {
    id: 'transit', icon: '↗', tag: 'GETTING AROUND', group: 'transit', benefit: 'shared air',
    title: 'Combine errands into one outing',
    text: 'Group nearby tasks and choose a practical transit route when service, access, and air conditions work for you.',
    impact: 'Replacing separate car journeys can reduce vehicle exhaust; actual savings depend on the trip.'
  },
  {
    id: 'outdoor', icon: '☼', tag: 'OUTDOORS', group: 'family', benefit: 'exposure',
    title: 'Plan active play around the AQI',
    text: 'Check local AQI before outdoor exercise. When pollution is high, move vigorous play indoors or choose a gentler activity.',
    impact: 'Reduces time spent exercising in polluted outdoor air; follow local health advisories.'
  },
  {
    id: 'sensitive', icon: '☼', tag: 'OUTDOORS', group: 'sensitive', benefit: 'exposure',
    title: 'Keep a flexible outdoor plan',
    text: 'Check the local AQI before outdoor activity. On higher-pollution days, consider a cleaner time or an indoor option.',
    impact: 'Can reduce exposure during outdoor activity. Personal health needs vary; follow clinician and local guidance.'
  },
  {
    id: 'walk', icon: '⌁', tag: 'GETTING AROUND', group: 'walk', benefit: 'shared air',
    title: 'Keep short trips walkable when air allows',
    text: 'Choose a safe, accessible walking route for nearby errands on days when outdoor air and weather feel suitable.',
    impact: 'Avoids a vehicle trip and its exhaust; skip it when air quality, access, or safety is a concern.'
  }
];

const answers = [
  {
    terms: ['room', 'indoor', 'home', 'fresh', 'window', 'bedroom', 'ventilat'],
    title: 'A few practical indoor-air steps',
    body: 'Check your local AQI first. Ventilate when outdoor air is cleaner, close windows when pollution rises, and use a vented kitchen exhaust while cooking. If available, a correctly sized and maintained HEPA purifier can reduce particles in one room. Avoid indoor smoke from candles or incense.'
  },
  {
    terms: ['child', 'kid', 'family', 'school', 'play'],
    title: 'For children and outdoor plans',
    body: 'Check local AQI and public-health advice before outdoor play. When pollution is high, move vigorous activity indoors or choose a gentler time. For individual health concerns, follow a clinician’s advice.'
  },
  {
    terms: ['mask', 'outside', 'walk', 'run', 'exercise', 'aqi', 'pollution'],
    title: 'Before spending time outdoors',
    body: 'Check a trusted local AQI source and health advisories. On high-pollution days, reduce strenuous outdoor activity or consider a cleaner route or indoor option. A well-fitting particulate respirator may reduce inhaled particles, but fit matters and it does not protect against every pollutant.'
  },
  {
    terms: ['drive', 'car', 'commute', 'travel', 'transport', 'trip', 'emission'],
    title: 'Lower-emission ways to get around',
    body: 'For a short trip, consider a safe walk, accessible transit, or a shared ride. Combine errands where practical and avoid idling. Choose based on route safety, weather, accessibility, and current air conditions.'
  },
  {
    terms: ['purifier', 'filter', 'hepa'],
    title: 'Choosing an air-cleaning approach',
    body: 'A portable HEPA purifier can reduce particles when it is sized for the room and maintained according to its instructions. It does not remove every pollutant. Avoid ozone-generating air cleaners.'
  }
];

const elements = {
  planGrid: document.querySelector('#plan-grid'),
  location: document.querySelector('#hero-location'),
  profileName: document.querySelector('#profile-name'),
  avatar: document.querySelector('#avatar'),
  locationInput: document.querySelector('#location-input'),
  commuteSelect: document.querySelector('#routine-select'),
  householdSelect: document.querySelector('#home-select'),
  choices: document.querySelector('#impact-choices'),
  benefits: document.querySelector('#impact-benefits'),
  aqiLink: document.querySelector('#aqi-link'),
  dialog: document.querySelector('#profile-dialog'),
  questionInput: document.querySelector('#question-input'),
  answer: document.querySelector('#answer')
};

const chosenIds = new Set();

function getSuggestions() {
  const shared = suggestions.filter(item => item.group === 'all');
  const household = suggestions.find(item => item.group === profile.household);
  const commute = suggestions.find(item => item.group === profile.commute);
  return [...shared, household, commute].filter(Boolean).slice(0, 4);
}

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function renderCard(item) {
  const card = make('article', 'plan-card');
  const top = make('div', 'card-top');
  top.append(make('span', 'card-icon', item.icon), make('span', 'card-tag', item.tag));
  const title = make('h3', '', item.title);
  const detail = make('p', '', item.text);
  const effect = make('p', 'card-impact');
  const effectLabel = make('strong', '', 'Why it helps: ');
  effect.append(effectLabel, document.createTextNode(item.impact));
  const action = make('button', 'choice-button', chosenIds.has(item.id) ? '✓ I’ll try this' : '＋ I’ll try this');
  action.type = 'button';
  action.dataset.choiceId = item.id;
  action.setAttribute('aria-pressed', String(chosenIds.has(item.id)));
  action.setAttribute('aria-label', `${chosenIds.has(item.id) ? 'Remove' : 'Add'} “${item.title}” to your plan`);
  card.append(top, title, detail, effect, action);
  return card;
}

function render() {
  const items = getSuggestions();
  const cards = document.createDocumentFragment();
  for (const item of items) cards.append(renderCard(item));
  elements.planGrid.replaceChildren(cards);
  elements.location.textContent = profile.location;
  elements.aqiLink.href = `https://www.google.com/search?q=${encodeURIComponent(`${profile.location} AQI`)}`;
  elements.locationInput.value = profile.location;
  const city = profile.location.split(',')[0].trim() || 'Your';
  elements.profileName.textContent = `${city} home`;
  elements.avatar.textContent = (city[0] || 'Y').toUpperCase();
  const selected = items.filter(item => chosenIds.has(item.id));
  elements.choices.textContent = String(selected.length);
  elements.benefits.textContent = String(new Set(selected.map(item => item.benefit)).size);
}

function openProfile() {
  elements.locationInput.value = profile.location;
  elements.commuteSelect.value = profile.commute;
  elements.householdSelect.value = profile.household;
  elements.dialog.showModal();
}

function answerQuestion(question) {
  const normalized = question.toLocaleLowerCase();
  const match = answers.find(item => item.terms.some(term => normalized.includes(term)));
  if (match) return match;
  return {
    title: 'A helpful place to start',
    body: `For ${profile.location}, check a trusted local AQI source and public-health advisories. You can reduce indoor particle sources, ventilate when outdoor air is cleaner, and consider a shared or combined trip when safe and practical. Tell me whether you mean home, travel, or outdoor plans for more specific ideas.`
  };
}

document.querySelector('#today-date').textContent = new Intl.DateTimeFormat(undefined, {
  weekday: 'short', month: 'short', day: 'numeric'
}).format(new Date()).toUpperCase();

document.querySelector('#edit-location').addEventListener('click', openProfile);
document.querySelector('#customize-button').addEventListener('click', openProfile);
document.querySelector('#profile-button').addEventListener('click', openProfile);

document.querySelector('#save-profile').addEventListener('click', () => {
  profile.location = elements.locationInput.value.trim() || 'Your neighborhood';
  profile.commute = elements.commuteSelect.value;
  profile.household = elements.householdSelect.value;
  render();
  elements.dialog.close();
});

elements.planGrid.addEventListener('click', event => {
  const button = event.target.closest('[data-choice-id]');
  if (!button) return;
  const id = button.dataset.choiceId;
  if (chosenIds.has(id)) chosenIds.delete(id);
  else chosenIds.add(id);
  render();
});

document.querySelector('#question-form').addEventListener('submit', event => {
  event.preventDefault();
  const question = elements.questionInput.value.trim();
  if (!question) return;

  const response = answerQuestion(question);
  const title = make('strong', '', response.title);
  const body = document.createTextNode(response.body);
  elements.answer.replaceChildren(title, body);
  elements.answer.hidden = false;
  elements.questionInput.value = '';
  elements.answer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
});

render();
