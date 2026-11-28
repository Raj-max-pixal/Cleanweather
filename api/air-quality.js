const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;
const MAX_CACHE_SIZE = 120;

function json(res, status, data, cacheable = false) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', cacheable ? 'public, max-age=60, s-maxage=600, stale-while-revalidate=300' : 'no-store');
  return res.status(status).json(data);
}

async function requestJson(url) {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error(`Upstream returned ${response.status}`);
  return response.json();
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return json(res, 405, { error: 'Use GET to request a local estimate.' });
  }

  const rawLocation = typeof req.query?.location === 'string' ? req.query.location : '';
  const location = rawLocation.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0, 80);
  if (location.length < 2) return json(res, 400, { error: 'Enter a city or neighborhood.' });

  const cacheKey = location.toLocaleLowerCase();
  const cached = cache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return json(res, 200, cached.value, true);

  try {
    const geocodeUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');
    geocodeUrl.search = new URLSearchParams({ name: location, count: '1', language: 'en', format: 'json' });
    const geocode = await requestJson(geocodeUrl);
    const place = geocode.results?.[0];
    if (!place) return json(res, 404, { error: 'No matching place was found.' });

    const airUrl = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
    airUrl.search = new URLSearchParams({
      latitude: String(place.latitude),
      longitude: String(place.longitude),
      current: 'pm2_5,pm10',
      timezone: 'auto',
      forecast_days: '1'
    });
    const air = await requestJson(airUrl);
    const value = {
      place: [place.name, place.admin1, place.country].filter(Boolean).join(', '),
      current: {
        pm2_5: Number.isFinite(air.current?.pm2_5) ? air.current.pm2_5 : null,
        pm10: Number.isFinite(air.current?.pm10) ? air.current.pm10 : null,
        time: typeof air.current?.time === 'string' ? air.current.time : null,
        timezone: typeof air.timezone === 'string' ? air.timezone : null
      },
      source: 'Open-Meteo Air Quality API',
      modelResolutionKm: 11
    };

    if (cache.size >= MAX_CACHE_SIZE) {
      for (const [key, entry] of cache) if (entry.expiresAt <= Date.now()) cache.delete(key);
      if (cache.size >= MAX_CACHE_SIZE) cache.delete(cache.keys().next().value);
    }
    cache.set(cacheKey, { value, expiresAt: Date.now() + CACHE_MS });
    return json(res, 200, value, true);
  } catch {
    return json(res, 502, { error: 'The modeled air-quality service is temporarily unavailable.' });
  }
}
