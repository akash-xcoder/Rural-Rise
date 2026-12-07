import test from 'node:test';
import assert from 'node:assert/strict';
import './script.js';

const logic = globalThis.RuralRiseLogic;

test('isValidEmail accepts valid emails and rejects invalid formats', () => {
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

test('calculateSubjectProgress computes completed count and rounded percentage', () => {
  const lessons = [
    { id: 'c6-math-1' },
    { id: 'c6-math-2' },
    { id: 'c6-math-3' },
    { id: 'c6-math-4' },
  ];

  assert.deepEqual(logic.calculateSubjectProgress(lessons, []), {
    completed: 0,
    total: 4,
    percent: 0,
  });

  assert.deepEqual(
    logic.calculateSubjectProgress(lessons, ['c6-math-1', 'c6-math-3', 'other-id']),
    {
      completed: 2,
      total: 4,
      percent: 50,
    }
  );

  assert.deepEqual(
    logic.calculateSubjectProgress(lessons, [
      'c6-math-1',
      'c6-math-2',
      'c6-math-3',
      'c6-math-4',
    ]),
    {
      completed: 4,
      total: 4,
      percent: 100,
    }
  );
});

test('toggleCompletedLesson adds and removes IDs without mutating original array', () => {
  const start = ['c8-science-1'];
  const afterAdd = logic.toggleCompletedLesson(start, 'c8-science-2', true);
  assert.deepEqual(start, ['c8-science-1']);
  assert.deepEqual(afterAdd, ['c8-science-1', 'c8-science-2']);

  const afterDup = logic.toggleCompletedLesson(afterAdd, 'c8-science-2', true);
  assert.deepEqual(afterDup, ['c8-science-1', 'c8-science-2']);

  const afterRemove = logic.toggleCompletedLesson(afterDup, 'c8-science-1', false);
  assert.deepEqual(afterRemove, ['c8-science-2']);
});

test('gradeChapterQuiz validates completeness and grades 5-question quizzes accurately', () => {
  const questions = [
    { correctIndex: 1 },
    { correctIndex: 2 },
    { correctIndex: 1 },
    { correctIndex: 0 },
    { correctIndex: 1 },
  ];

  const partial = logic.gradeChapterQuiz(questions, { 0: 1, 1: 2 });
  assert.equal(partial.complete, false);
  assert.equal(partial.unansweredCount, 3);

  const graded = logic.gradeChapterQuiz(questions, {
    0: 1,
    1: 2,
    2: 1,
    3: 0,
    4: 3, // wrong on Q5
  });
  assert.equal(graded.complete, true);
  assert.equal(graded.unansweredCount, 0);
  assert.equal(graded.score, 4);
  assert.equal(graded.total, 5);
  assert.equal(graded.percent, 80);
  assert.equal(graded.details[0].isCorrect, true);
  assert.equal(graded.details[4].isCorrect, false);
});

test('parseHubQueryParams reads valid class and subject params and falls back safely', () => {
  assert.deepEqual(logic.parseHubQueryParams('?class=8&subject=Science'), {
    selectedClass: '8',
    selectedSubject: 'Science',
  });

  assert.deepEqual(logic.parseHubQueryParams('?subject=social%20studies'), {
    selectedClass: '6',
    selectedSubject: 'Social Studies',
  });

  assert.deepEqual(logic.parseHubQueryParams('?class=99&subject=Unknown'), {
    selectedClass: '6',
    selectedSubject: 'Mathematics',
  });

  assert.deepEqual(logic.parseHubQueryParams(''), {
    selectedClass: '6',
    selectedSubject: 'Mathematics',
  });
});

