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

test('sanitizePdfText and formatPdfFilename produce clean PDF-safe strings', () => {
  assert.equal(
    logic.sanitizePdfText('Area = π × r² → 180° — (a + b)²'),
    'Area = pi x r^2 -> 180 deg - (a + b)^2'
  );
  assert.equal(
    logic.formatPdfFilename('8', 'Science'),
    'RuralRise-Class-8-Science-Summary.pdf'
  );
  assert.equal(
    logic.formatPdfFilename('6', 'Social Studies'),
    'RuralRise-Class-6-Social-Studies-Summary.pdf'
  );
});

test('buildSubjectSummaryPdfBytes generates a valid multi-section PDF 1.4 document', () => {
  const bytes = logic.buildSubjectSummaryPdfBytes({
    selectedClass: '8',
    selectedSubject: 'Science',
    generatedDate: '2026-12-08',
    completedLessonIds: ['c8-sci-1'],
    lessons: [
      {
        id: 'c8-sci-1',
        chapterNum: 1,
        enTitle: 'Cell Structure & Organelles',
        enDesc: 'Compare plant and animal cells.',
        duration: '11 min',
      },
      {
        id: 'c8-sci-2',
        chapterNum: 2,
        enTitle: 'Force & Friction',
        enDesc: 'How pushes and pulls work.',
        duration: '12 min',
      },
    ],
    notes: [
      {
        enTitle: 'Cell Organelles Formula Sheet',
        enSummary: 'Quick summary of nucleus and mitochondria.',
        enPoints: ['Plant cells have a cell wall.', 'Mitochondria release energy.'],
        enFormula: '6CO2 + 6H2O → C6H12O6 + 6O2',
      },
    ],
  });

  assert.ok(bytes instanceof Uint8Array);
  assert.ok(bytes.length > 800);

  const text = Buffer.from(bytes).toString('latin1');
  assert.ok(text.startsWith('%PDF-1.4\n'));
  assert.ok(text.includes('xref\n'));
  assert.ok(text.includes('startxref\n'));
  assert.ok(text.trimEnd().endsWith('%%EOF'));
  assert.ok(text.includes('Class 8 - Science'));
  assert.ok(text.includes('1 of 2 Lessons Completed'));
  assert.ok(text.includes('6CO2 + 6H2O -> C6H12O6 + 6O2'));
  assert.ok(text.includes('[DONE] Chapter 1: Cell Structure & Organelles'));
  assert.ok(text.includes('[ ] Chapter 2: Force & Friction'));
});

test('resolveInitialTheme defaults to light and getNextTheme toggles cleanly', () => {
  assert.equal(logic.resolveInitialTheme('dark'), 'dark');
  assert.equal(logic.resolveInitialTheme('light'), 'light');
  assert.equal(logic.resolveInitialTheme(null), 'light');
  assert.equal(logic.resolveInitialTheme(undefined), 'light');
  assert.equal(logic.resolveInitialTheme('invalid'), 'light');

  assert.equal(logic.getNextTheme('light'), 'dark');
  assert.equal(logic.getNextTheme('dark'), 'light');
});

test('extractYouTubeVideoId extracts 11-character IDs from embed, watch, short URLs, and raw IDs', () => {
  assert.equal(
    logic.extractYouTubeVideoId('https://www.youtube.com/embed/NybHckSEQBI?rel=0'),
    'NybHckSEQBI'
  );
  assert.equal(
    logic.extractYouTubeVideoId('https://www.youtube.com/watch?v=52ZlXsFJULI&t=12s'),
    '52ZlXsFJULI'
  );
  assert.equal(
    logic.extractYouTubeVideoId('https://youtu.be/302eJ3TzJQU'),
    '302eJ3TzJQU'
  );
  assert.equal(logic.extractYouTubeVideoId('kpCJyQ2usJ4'), 'kpCJyQ2usJ4');
  assert.equal(logic.extractYouTubeVideoId(''), '');
  assert.equal(logic.extractYouTubeVideoId('not-a-valid-video'), '');
});

test('isYouTubeVideoEnded matches YT.PlayerState.ENDED (0) and rejects other playback states', () => {
  const mockPlayerState = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3 };
  assert.equal(logic.isYouTubeVideoEnded(0, mockPlayerState), true);
  assert.equal(logic.isYouTubeVideoEnded(1, mockPlayerState), false);
  assert.equal(logic.isYouTubeVideoEnded(2, mockPlayerState), false);
  assert.equal(logic.isYouTubeVideoEnded(-1, mockPlayerState), false);
  // Fallback when YT.PlayerState object is omitted
  assert.equal(logic.isYouTubeVideoEnded(0, null), true);
  assert.equal(logic.isYouTubeVideoEnded(1, null), false);
});

test('formatQuizTimer formats remaining seconds cleanly as MM:SS', () => {
  assert.equal(logic.formatQuizTimer(30), '00:30');
  assert.equal(logic.formatQuizTimer(5), '00:05');
  assert.equal(logic.formatQuizTimer(0), '00:00');
  assert.equal(logic.formatQuizTimer(-4), '00:00');
  assert.equal(logic.formatQuizTimer(125), '02:05');
});

test('getQuizTimerStatus computes normal, warning, and danger states with percentage', () => {
  assert.deepEqual(logic.getQuizTimerStatus(30, 30), { state: 'normal', percent: 100 });
  assert.deepEqual(logic.getQuizTimerStatus(15, 30), { state: 'normal', percent: 50 });
  assert.deepEqual(logic.getQuizTimerStatus(10, 30), { state: 'warning', percent: 33 });
  assert.deepEqual(logic.getQuizTimerStatus(6, 30), { state: 'warning', percent: 20 });
  assert.deepEqual(logic.getQuizTimerStatus(5, 30), { state: 'danger', percent: 17 });
  assert.deepEqual(logic.getQuizTimerStatus(0, 30), { state: 'danger', percent: 0 });
});

test('buildQuickNotesSpeechText builds spoken English and Kannada scripts with formula words', () => {
  const sampleNote = {
    enTitle: 'Geometry Sheet',
    enSummary: 'Essential triangle rules.',
    enPoints: ['Angles sum to 180 degrees.'],
    enFormula: 'Area = ½ × base × height | a² + b² = c²',
    knTitle: 'ರೇಖಾಗಣಿತ',
    knSummary: 'ತ್ರಿಭುಜದ ಮೂಲ ನಿಯಮಗಳು.',
    knPoints: ['ಕೋನಗಳ ಮೊತ್ತ 180 ಡಿಗ್ರಿ.'],
    knFormula: 'a² + b² = c²',
  };

  const enText = logic.buildQuickNotesSpeechText(sampleNote, 'en');
  assert.ok(enText.includes('Geometry Sheet'));
  assert.ok(enText.includes('Key points: Angles sum to 180 degrees'));
  assert.ok(enText.includes('equals'));
  assert.ok(enText.includes('times'));
  assert.ok(enText.includes('squared'));

  const knText = logic.buildQuickNotesSpeechText(sampleNote, 'kn');
  assert.ok(knText.includes('ರೇಖಾಗಣಿತ'));
  assert.ok(knText.includes('ಪ್ರಮುಖ ಅಂಶಗಳು:'));
  assert.ok(knText.includes('ಸೂತ್ರ:'));
});

test('selectPreferredSpeechVoice selects matching Indian English or Kannada voice safely', () => {
  const voices = [
    { name: 'US Voice', lang: 'en-US' },
    { name: 'Indian English', lang: 'en-IN' },
    { name: 'Kannada India', lang: 'kn-IN' },
  ];
  assert.equal(logic.selectPreferredSpeechVoice(voices, 'en').name, 'Indian English');
  assert.equal(logic.selectPreferredSpeechVoice(voices, 'kn').name, 'Kannada India');
  assert.equal(logic.selectPreferredSpeechVoice([], 'en'), null);
});






