import { test } from 'node:test';
import assert from 'node:assert/strict';
import './public/legit.js';

const L = globalThis.Legit;
const ids = text => L.scanText(text).map(f => f.id);

test('an offer that asks for a fee, Aadhaar and WhatsApp is called a scam', () => {
  const flags = L.scanText('Congratulations! Pay a registration fee of Rs 1999 to confirm. Message me on WhatsApp and share your Aadhaar immediately.');
  assert.ok(flags.some(f => f.id === 'fee' && f.level === 'scam'));
  assert.ok(flags.some(f => f.id === 'ids'));
  assert.ok(flags.some(f => f.id === 'chat'));
  assert.equal(L.verdict(flags).level, 'bad');
});

test('asking for an OTP or PIN is a scam sign', () => {
  assert.ok(ids('Please share the OTP you receive to finish onboarding.').includes('bank'));
  assert.ok(ids('Send your UPI PIN to get your stipend.').includes('bank'));
});

test('pay per task or referral is a scam sign', () => {
  assert.ok(ids('Earn Rs 500 per task by liking videos.').includes('tasks'));
  assert.ok(ids('Refer 5 friends and get your certificate.').includes('tasks'));
});

test('a normal interview email raises nothing', () => {
  const flags = L.scanText('Thank you for applying. We would like to schedule a video interview next week. Please reply to this email with your availability.');
  assert.deepEqual(flags, []);
  assert.notEqual(L.verdict(flags).level, 'bad');
});

test('websites and emails are picked out of text', () => {
  assert.equal(L.domainOf('https://www.acme.co.in/careers'), 'acme.co.in');
  assert.deepEqual(L.emailsIn('write to hr@acme.co.in or x@gmail.com'), ['hr@acme.co.in', 'x@gmail.com']);
});
