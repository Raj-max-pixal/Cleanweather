import test from 'node:test';
import assert from 'node:assert/strict';
import assistant from './assistant.js';
import airQuality from './air-quality.js';

function mockResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; }
  };
}

test('assistant endpoint rejects methods other than POST', async () => {
  const res = mockResponse();
  await assistant({ method: 'GET', headers: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'POST');
});

test('assistant endpoint blocks a cross-origin request', async () => {
  const res = mockResponse();
  await assistant({ method: 'POST', headers: { origin: 'https://attacker.example', host: 'clearweather.vercel.app' }, body: {} }, res);
  assert.equal(res.statusCode, 403);
});

test('assistant endpoint rejects an empty prompt before calling a model', async () => {
  const res = mockResponse();
  await assistant({ method: 'POST', headers: { host: 'clearweather.vercel.app' }, body: { question: '   ' } }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.error, /question/i);
});

test('air endpoint rejects unsupported methods', async () => {
  const res = mockResponse();
  await airQuality({ method: 'POST', query: {} }, res);
  assert.equal(res.statusCode, 405);
  assert.equal(res.headers.Allow, 'GET');
});

test('air endpoint requires a place before making upstream requests', async () => {
  const res = mockResponse();
  await airQuality({ method: 'GET', query: { location: ' ' } }, res);
  assert.equal(res.statusCode, 400);
  assert.match(res.body.error, /city|neighborhood/i);
});
