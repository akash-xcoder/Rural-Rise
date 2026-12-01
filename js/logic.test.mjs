import test from 'node:test';
import assert from 'node:assert/strict';
import './logic.js';
const logic = globalThis.RuralRiseLogic;

test('isValidEmail accepts standard email formats and rejects invalid ones', () => {
  assert.equal(logic.isValidEmail('student@ruralrise.edu.in'), true);
  assert.equal(logic.isValidEmail('teacher.one@school.org'), true);
  assert.equal(logic.isValidEmail('not-an-email'), false);
  assert.equal(logic.isValidEmail('missing@domain'), false);
  assert.equal(logic.isValidEmail(''), false);
});

test('validateLoginForm catches empty and invalid inputs', () => {
  const emptyRes = logic.validateLoginForm({ email: '', password: '' });
  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.email.length > 0);
  assert.ok(emptyRes.errors.password.length > 0);

  const shortPass = logic.validateLoginForm({
    email: 'student@ruralrise.edu.in',
    password: '123',
  });
  assert.equal(shortPass.valid, false);
  assert.equal(shortPass.errors.email, '');
  assert.ok(shortPass.errors.password.includes('6 characters'));

  const validRes = logic.validateLoginForm({
    email: 'teacher@ruralrise.edu.in',
    password: 'password123',
  });
  assert.equal(validRes.valid, true);
});

test('validateContactForm validates name, email, and message length', () => {
  const invalidRes = logic.validateContactForm({
    name: 'A',
    email: 'bad',
    message: 'Hi',
  });
  assert.equal(invalidRes.valid, false);
  assert.ok(invalidRes.errors.name.length > 0);
  assert.ok(invalidRes.errors.email.length > 0);
  assert.ok(invalidRes.errors.message.length > 0);

  const validRes = logic.validateContactForm({
    name: 'Ananya Sharma',
    email: 'ananya@school.edu.in',
    message: 'We would love to pilot RuralRise in our village school.',
  });
  assert.equal(validRes.valid, true);
});

test('filterResources filters accurately by subject and savedOnly', () => {
  const sample = [
    { id: 'r1', subject: 'Mathematics' },
    { id: 'r2', subject: 'Science' },
    { id: 'r3', subject: 'Science' },
  ];

  assert.equal(logic.filterResources(sample, 'all', [], false).length, 3);
  assert.equal(logic.filterResources(sample, 'Science', [], false).length, 2);
  assert.equal(logic.filterResources(sample, 'Science', ['r2'], true).length, 1);
  assert.equal(logic.filterResources(sample, 'Mathematics', ['r2'], true).length, 0);
});

test('toggleSavedResource adds and removes IDs cleanly without mutating original array', () => {
  const original = ['r1'];
  const added = logic.toggleSavedResource(original, 'r2');
  assert.deepEqual(original, ['r1']);
  assert.deepEqual(added.savedIds, ['r1', 'r2']);
  assert.equal(added.isNowSaved, true);

  const removed = logic.toggleSavedResource(added.savedIds, 'r1');
  assert.deepEqual(removed.savedIds, ['r2']);
  assert.equal(removed.isNowSaved, false);
});

test('evaluateQuizAnswer checks selected index against correctIndex', () => {
  const q = { correctIndex: 1 };
  assert.equal(logic.evaluateQuizAnswer(q, 1).isCorrect, true);
  assert.equal(logic.evaluateQuizAnswer(q, 0).isCorrect, false);
});
