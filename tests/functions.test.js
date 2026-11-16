import test from 'node:test';
import assert from 'node:assert/strict';
import { handler as createCheckout } from '../netlify/functions/create-checkout-session.js';
import { handler as getCheckout } from '../netlify/functions/get-checkout-session.js';
import { handler as stripeWebhook } from '../netlify/functions/stripe-webhook.js';
import { STORE_MAINTENANCE_MESSAGE } from '../src/data/storeStatus.js';

test('checkout creation rejects unsupported methods', async () => {
  const response = await createCheckout({ httpMethod: 'GET' });
  assert.equal(response.statusCode, 405);
});

test('checkout maintenance rejects an empty cart before validation', async () => {
  const response = await createCheckout({ httpMethod: 'POST', body: JSON.stringify({ items: [] }) });
  assert.equal(response.statusCode, 503);
  assert.deepEqual(JSON.parse(response.body), { error: STORE_MAINTENANCE_MESSAGE });
});

test('checkout maintenance prevents a valid saved cart from receiving a payment URL', async () => {
  const response = await createCheckout({
    httpMethod: 'POST',
    body: JSON.stringify({ items: [{ id: 'together-tee', size: 'M', quantity: 1 }] }),
  });

  assert.equal(response.statusCode, 503);
  const body = JSON.parse(response.body);
  assert.equal(body.error, STORE_MAINTENANCE_MESSAGE);
  assert.equal(Object.hasOwn(body, 'url'), false);
  assert.equal(response.headers['Cache-Control'], 'no-store');
});

test('checkout maintenance responds before parsing a malformed request body', async () => {
  const response = await createCheckout({ httpMethod: 'POST', body: '{invalid-json' });
  assert.equal(response.statusCode, 503);
  assert.deepEqual(JSON.parse(response.body), { error: STORE_MAINTENANCE_MESSAGE });
});

test('checkout retrieval rejects malformed session IDs before contacting Stripe', async () => {
  const response = await getCheckout({
    httpMethod: 'GET',
    queryStringParameters: { session_id: 'not-a-session' },
  });
  assert.equal(response.statusCode, 400);
});

test('webhook rejects unsupported methods', async () => {
  const response = await stripeWebhook({ httpMethod: 'GET' });
  assert.equal(response.statusCode, 405);
});
