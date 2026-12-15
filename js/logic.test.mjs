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
    'VidyaNova-Class-8-Science-Summary.pdf'
  );
  assert.equal(
    logic.formatPdfFilename('6', 'Social Studies'),
    'VidyaNova-Class-6-Social-Studies-Summary.pdf'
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

test('getDemoTeacherForSubject returns subject-specific demo faculty credentials and falls back cleanly', () => {
  const math = logic.getDemoTeacherForSubject('Mathematics');
  assert.equal(math.name, 'Ramesh Kulkarni');
  assert.equal(math.email, 'teacher.math@vidyanova.edu.in');
  assert.equal(math.subject, 'Mathematics');

  const sci = logic.getDemoTeacherForSubject('Science');
  assert.equal(sci.name, 'Sunita Rao');
  assert.equal(sci.email, 'teacher.science@vidyanova.edu.in');

  const fallback = logic.getDemoTeacherForSubject('Unknown');
  assert.equal(fallback.subject, 'Mathematics');
});

test('getQuizPerformanceStatus classifies Excellent, On Track, Needs Help, and Pending scores', () => {
  assert.deepEqual(logic.getQuizPerformanceStatus(5, 5), {
    key: 'excellent',
    label: 'Excellent',
    percent: 100,
  });
  assert.deepEqual(logic.getQuizPerformanceStatus(4, 5), {
    key: 'excellent',
    label: 'Excellent',
    percent: 80,
  });
  assert.deepEqual(logic.getQuizPerformanceStatus(3, 5), {
    key: 'ontrack',
    label: 'On Track',
    percent: 60,
  });
  assert.deepEqual(logic.getQuizPerformanceStatus(2, 5), {
    key: 'help',
    label: 'Needs Help',
    percent: 40,
  });
  assert.deepEqual(logic.getQuizPerformanceStatus(null, 5), {
    key: 'pending',
    label: 'Not Taken',
    percent: 0,
  });
});

test('calculateOverallSubjectProgress combines video completion and quiz marks evenly', () => {
  assert.deepEqual(logic.calculateOverallSubjectProgress(4, 4, 4, 5), {
    videoPercent: 100,
    quizPercent: 80,
    overallPercent: 90,
    hasQuiz: true,
  });
  assert.deepEqual(logic.calculateOverallSubjectProgress(2, 4, null, 5), {
    videoPercent: 50,
    quizPercent: 0,
    overallPercent: 25,
    hasQuiz: false,
  });
});

test('buildLiveStudentSubjectRecord merges live completed videos and quiz scores for a subject', () => {
  const record = logic.buildLiveStudentSubjectRecord(
    { name: 'Aarav K. (Current Session)', studentClass: '8' },
    ['c8-science-1', 'c8-science-2', 'c8-science-3', 'c6-mathematics-1'],
    { '8-science': { score: 4, total: 5 } },
    'Science'
  );
  assert.equal(record.name, 'Aarav K. (Current Session)');
  assert.equal(record.studentClass, '8');
  assert.equal(record.isLiveSession, true);
  assert.equal(record.videosCompleted, 3);
  assert.equal(record.quizScore, 4);

  // If preferred class has no activity in Mathematics, automatically picks class 6 where activity exists
  const mathRecord = logic.buildLiveStudentSubjectRecord(
    { name: 'Aarav K. (Current Session)', studentClass: '8' },
    ['c6-mathematics-1', 'c6-mathematics-2'],
    {},
    'Mathematics'
  );
  assert.equal(mathRecord.studentClass, '6');
  assert.equal(mathRecord.videosCompleted, 2);
  assert.equal(mathRecord.quizScore, null);
});

test('buildTeacherDashboardMetrics filters by class and computes accurate KPI averages', () => {
  const sampleStudents = [
    {
      id: 's1',
      name: 'Kavya S.',
      studentClass: '8',
      subjects: {
        Mathematics: { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
      },
    },
    {
      id: 's2',
      name: 'Darshan M.',
      studentClass: '6',
      subjects: {
        Mathematics: { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
      },
    },
  ];

  const allMetrics = logic.buildTeacherDashboardMetrics(
    sampleStudents,
    'Mathematics',
    'all'
  );
  assert.equal(allMetrics.totalStudents, 2);
  assert.equal(allMetrics.avgVideoCompletion, 75);
  assert.equal(allMetrics.avgQuizScore, 4);
  assert.equal(allMetrics.avgQuizPercent, 80);
  assert.equal(allMetrics.statusCounts.excellent, 1);
  assert.equal(allMetrics.statusCounts.ontrack, 1);

  const class8Only = logic.buildTeacherDashboardMetrics(
    sampleStudents,
    'Mathematics',
    '8'
  );
  assert.equal(class8Only.totalStudents, 1);
  assert.equal(class8Only.rows[0].name, 'Kavya S.');
  assert.equal(class8Only.avgVideoCompletion, 100);
});

test('buildPersonalStudentAnalytics returns only the active student progress across all 5 subjects', () => {
  const summary = logic.buildPersonalStudentAnalytics(
    { name: 'Meera N. (Current Session)', email: 'meera@ruralrise.edu.in', studentClass: '7' },
    ['c7-mathematics-1', 'c7-mathematics-2', 'c7-science-1', 'c8-mathematics-1'],
    { '7-mathematics': { score: 4, total: 5 } },
    '7'
  );

  assert.equal(summary.studentName, 'Meera N.');
  assert.equal(summary.studentClass, '7');
  assert.equal(summary.subjects.length, 5);
  assert.equal(summary.totalVideosCompleted, 3); // Ignores c8-mathematics-1 when viewing Class 7
  assert.equal(summary.totalVideosAvailable, 20);
  assert.equal(summary.quizzesTaken, 1);
  assert.equal(summary.avgQuizScore, 4);
  assert.equal(summary.avgQuizPercent, 80);
  assert.equal(summary.strongestSubject, 'Mathematics');

  const mathRow = summary.subjects.find((s) => s.subject === 'Mathematics');
  assert.equal(mathRow.videosCompleted, 2);
  assert.equal(mathRow.videoPercent, 50);
  assert.equal(mathRow.quizScore, 4);
  assert.equal(mathRow.quizStatus.label, 'Excellent');
  assert.equal(mathRow.overallPercent, 65);
  assert.equal(mathRow.resumeUrl, 'learning-hub.html?class=7&subject=Mathematics');

  const englishRow = summary.subjects.find((s) => s.subject === 'English');
  assert.equal(englishRow.videosCompleted, 0);
  assert.equal(englishRow.quizScore, null);
  assert.equal(englishRow.quizStatus.label, 'Not Taken');
});
