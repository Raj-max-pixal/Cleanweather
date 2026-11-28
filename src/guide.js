export const DEFAULT_PROFILE = Object.freeze({
  location: 'New Delhi, India',
  commute: 'car',
  household: 'family'
});

export const OPTIONS = Object.freeze({
  commute: ['walk', 'car', 'transit'],
  household: ['family', 'sensitive', 'general']
});

const PLANS = [
  { id: 'ventilate', icon: '⌂', tag: 'AT HOME', group: 'all', benefit: 'indoor air', title: 'Ventilate when outdoor air is cleaner', text: 'Check a trusted local AQI first. Open windows when outdoor pollution is lower, then close them when it rises.', impact: 'Can reduce indoor pollutant buildup when the air outside is cleaner.' },
  { id: 'cooking', icon: '♨', tag: 'AT HOME', group: 'all', benefit: 'indoor air', title: 'Run the kitchen exhaust while cooking', text: 'Use a vented range hood if available. Avoid candles and incense indoors, which can add particles.', impact: 'Helps remove cooking emissions at their source; a recirculating hood may not vent outdoors.' },
  { id: 'purifier', icon: '◈', tag: 'AT HOME', group: 'sensitive', benefit: 'indoor air', title: 'Create one cleaner-air room', text: 'On high-pollution days, keep windows closed. If available, use a correctly sized HEPA purifier and maintain its filter.', impact: 'A maintained HEPA purifier can reduce airborne particles in that room; it does not remove every pollutant.' },
  { id: 'shared-ride', icon: '↗', tag: 'GETTING AROUND', group: 'car', benefit: 'shared air', title: 'Share or skip one short car trip', text: 'Try a shared ride, public transport, or combine errands when the route is accessible and conditions feel safe.', impact: 'Fewer solo vehicle trips mean less tailpipe exhaust and fuel use; the effect depends on distance and vehicle.' },
  { id: 'transit', icon: '↗', tag: 'GETTING AROUND', group: 'transit', benefit: 'shared air', title: 'Combine errands into one outing', text: 'Group nearby tasks and choose a practical transit route when service, access, and air conditions work for you.', impact: 'Replacing separate car journeys can reduce vehicle exhaust; actual savings depend on the trip.' },
  { id: 'outdoor', icon: '☼', tag: 'OUTDOORS', group: 'family', benefit: 'exposure', title: 'Plan active play around the AQI', text: 'Check local AQI before outdoor exercise. When pollution is high, move vigorous play indoors or choose a gentler activity.', impact: 'Reduces time spent exercising in polluted outdoor air; follow local health advisories.' },
  { id: 'sensitive', icon: '☼', tag: 'OUTDOORS', group: 'sensitive', benefit: 'exposure', title: 'Keep a flexible outdoor plan', text: 'Check the local AQI before outdoor activity. On higher-pollution days, consider a cleaner time or an indoor option.', impact: 'Can reduce exposure during outdoor activity. Personal health needs vary; follow clinician and local guidance.' },
  { id: 'walk', icon: '⌁', tag: 'GETTING AROUND', group: 'walk', benefit: 'shared air', title: 'Keep short trips walkable when air allows', text: 'Choose a safe, accessible walking route for nearby errands on days when outdoor air and weather feel suitable.', impact: 'Avoids a vehicle trip and its exhaust; skip it when air quality, access, or safety is a concern.' }
];

const ANSWERS = [
  { terms: ['room', 'indoor', 'home', 'fresh', 'window', 'bedroom', 'ventilat'], title: 'A few practical indoor-air steps', body: 'Check your local AQI first. Ventilate when outdoor air is cleaner, close windows when pollution rises, and use a vented kitchen exhaust while cooking. If available, a correctly sized and maintained HEPA purifier can reduce particles in one room. Avoid indoor smoke from candles or incense.' },
  { terms: ['child', 'kid', 'family', 'school', 'play'], title: 'For children and outdoor plans', body: 'Check local AQI and public-health advice before outdoor play. When pollution is high, move vigorous activity indoors or choose a gentler time. For individual health concerns, follow a clinician’s advice.' },
  { terms: ['mask', 'outside', 'walk', 'run', 'exercise', 'aqi', 'pollution'], title: 'Before spending time outdoors', body: 'Check a trusted local AQI source and health advisories. On high-pollution days, reduce strenuous outdoor activity or consider a cleaner route or indoor option. A well-fitting particulate respirator may reduce inhaled particles, but fit matters and it does not protect against every pollutant.' },
  { terms: ['drive', 'car', 'commute', 'travel', 'transport', 'trip', 'emission'], title: 'Lower-emission ways to get around', body: 'For a short trip, consider a safe walk, accessible transit, or a shared ride. Combine errands where practical and avoid idling. Choose based on route safety, weather, accessibility, and current air conditions.' },
  { terms: ['purifier', 'filter', 'hepa'], title: 'Choosing an air-cleaning approach', body: 'A portable HEPA purifier can reduce particles when it is sized for the room and maintained according to its instructions. It does not remove every pollutant. Avoid ozone-generating air cleaners.' }
];

export function normalizeProfile(input = {}) {
  input = input && typeof input === 'object' && !Array.isArray(input) ? input : {};
  const location = typeof input.location === 'string'
    ? input.location.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80)
    : '';
  return {
    location: location || DEFAULT_PROFILE.location,
    commute: OPTIONS.commute.includes(input.commute) ? input.commute : DEFAULT_PROFILE.commute,
    household: OPTIONS.household.includes(input.household) ? input.household : DEFAULT_PROFILE.household
  };
}

export function getSuggestions(profileInput = {}) {
  const profile = normalizeProfile(profileInput);
  const common = PLANS.filter(item => item.group === 'all');
  const household = PLANS.filter(item => item.group === profile.household);
  const commute = PLANS.find(item => item.group === profile.commute);
  if (profile.household === 'sensitive') {
    return [common[0], ...household, commute].filter(Boolean);
  }
  return [...common, household[0], commute].filter(Boolean);
}

export function getFallbackAnswer(question, profileInput = {}) {
  const profile = normalizeProfile(profileInput);
  const normalized = String(question || '').toLocaleLowerCase();
  const answer = ANSWERS.find(item => item.terms.some(term => normalized.includes(term)));
  if (answer) return { title: answer.title, body: answer.body, source: 'Clearweather quick guide' };
  return {
    title: 'A helpful place to start',
    body: `For ${profile.location}, check a trusted local AQI source and public-health advisories. Reduce indoor particle sources, ventilate when outdoor air is cleaner, and consider a shared or combined trip when safe and practical.`,
    source: 'Clearweather quick guide'
  };
}

export function validateAssistantPayload(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Request body must be an object.' };
  }
  if (typeof input.question !== 'string') return { error: 'Add a question to continue.' };
  const question = input.question.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, '').trim();
  if (!question) return { error: 'Add a question to continue.' };
  if (question.length > 500) return { error: 'Keep your question under 500 characters.' };
  const profile = normalizeProfile(input.profile);
  const air = input.airQuality && typeof input.airQuality === 'object' ? input.airQuality : {};
  const pm25 = Number(air.pm2_5);
  return {
    question,
    profile,
    airQuality: Number.isFinite(pm25) && pm25 >= 0 && pm25 < 2000
      ? { pm2_5: Math.round(pm25 * 10) / 10, time: typeof air.time === 'string' ? air.time.slice(0, 40) : '' }
      : null
  };
}
