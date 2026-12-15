/* ==========================================================================
   RuralRise — Complete Frontend JavaScript (Pure Vanilla JS)
   Beginner-friendly, cleanly structured into two parts:
   PART 1: Pure helper functions (validation, progress math, quiz grading)
   PART 2: Interactive UI logic (Navigation, Learning Hub, Video Player,
           Bilingual English/Kannada Toggle, Revision Notes, 5-Question Quiz,
           Demo Login Modal, and Contact Form)
   ========================================================================== */

(function (globalScope) {
  'use strict';

  /* ========================================================================
     PART 1: PURE HELPER FUNCTIONS
     These functions do not touch the DOM, making them easy to read & test.
     ======================================================================== */

  /**
   * Checks whether an email address has a valid basic format.
   * @param {string} email
   * @returns {boolean}
   */
  function isValidEmail(email) {
    if (typeof email !== 'string') {
      return false;
    }
    var trimmed = email.trim();
    var pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return pattern.test(trimmed);
  }

  /**
   * Validates Student / Teacher Demo Login form fields.
   * @param {{ email: string, password: string }} values
   */
  function validateLoginForm(values) {
    var errors = { email: '', password: '' };
    var email = (values && values.email ? values.email : '').trim();
    var password = values && values.password ? values.password : '';

    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address (for example, name@school.edu.in).';
    }

    if (!password) {
      errors.password = 'Please enter your password.';
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters long.';
    }

    return {
      valid: !errors.email && !errors.password,
      errors: errors,
    };
  }

  /**
   * Validates Contact Us inquiry form fields.
   * @param {{ name: string, email: string, message: string }} values
   */
  function validateContactForm(values) {
    var errors = { name: '', email: '', message: '' };
    var name = (values && values.name ? values.name : '').trim();
    var email = (values && values.email ? values.email : '').trim();
    var message = (values && values.message ? values.message : '').trim();

    if (name.length < 2) {
      errors.name = 'Please enter your full name.';
    }

    if (!email) {
      errors.email = 'Please enter your email address.';
    } else if (!isValidEmail(email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (message.length < 10) {
      errors.message = 'Please write at least 10 characters so we know how to help.';
    }

    return {
      valid: !errors.name && !errors.email && !errors.message,
      errors: errors,
    };
  }

  /**
   * Calculates how many lessons in the selected subject are completed.
   * @param {Array<{ id: string }>} lessons
   * @param {Array<string>} completedIds
   * @returns {{ completed: number, total: number, percent: number }}
   */
  function calculateSubjectProgress(lessons, completedIds) {
    var safeLessons = Array.isArray(lessons) ? lessons : [];
    var safeCompleted = Array.isArray(completedIds) ? completedIds : [];
    var total = safeLessons.length;

    if (total === 0) {
      return { completed: 0, total: 0, percent: 0 };
    }

    var completed = 0;
    safeLessons.forEach(function (lesson) {
      if (safeCompleted.indexOf(lesson.id) !== -1) {
        completed += 1;
      }
    });

    var percent = Math.round((completed / total) * 100);
    return { completed: completed, total: total, percent: percent };
  }

  /**
   * Adds or removes a lesson ID in the completed list without mutating the input.
   * @param {Array<string>} completedIds
   * @param {string} lessonId
   * @param {boolean} isCompleted
   * @returns {Array<string>}
   */
  function toggleCompletedLesson(completedIds, lessonId, isCompleted) {
    var nextList = Array.isArray(completedIds) ? completedIds.slice() : [];
    var index = nextList.indexOf(lessonId);

    if (isCompleted && index === -1) {
      nextList.push(lessonId);
    } else if (!isCompleted && index !== -1) {
      nextList.splice(index, 1);
    }

    return nextList;
  }

  /**
   * Grades a 5-question chapter quiz against selected option indexes.
   * @param {Array<{ correctIndex: number }>} questions
   * @param {Object<number, number>} selectedAnswers - map of question index -> chosen option index
   * @returns {{ complete: boolean, unansweredCount: number, score: number, total: number, percent: number, details: Array }}
   */
  function gradeChapterQuiz(questions, selectedAnswers) {
    var safeQuestions = Array.isArray(questions) ? questions : [];
    var answers = selectedAnswers || {};
    var total = safeQuestions.length;
    var score = 0;
    var unansweredCount = 0;

    var details = safeQuestions.map(function (q, index) {
      var chosen = typeof answers[index] === 'number' ? answers[index] : -1;
      if (chosen === -1) {
        unansweredCount += 1;
      }
      var isCorrect = chosen === q.correctIndex;
      if (isCorrect) {
        score += 1;
      }
      return {
        questionIndex: index,
        selectedIndex: chosen,
        correctIndex: q.correctIndex,
        isCorrect: isCorrect,
      };
    });

    return {
      complete: unansweredCount === 0,
      unansweredCount: unansweredCount,
      score: score,
      total: total,
      percent: total > 0 ? Math.round((score / total) * 100) : 0,
      details: details,
    };
  }

  /**
   * Parses ?class= and ?subject= query parameters for learning-hub.html safely.
   * @param {string} searchString - e.g. "?class=8&subject=Science"
   * @returns {{ selectedClass: string, selectedSubject: string }}
   */
  function parseHubQueryParams(searchString) {
    var validClasses = ['6', '7', '8', '9', '10'];
    var validSubjects = ['Mathematics', 'Science', 'Social Studies', 'English', 'Kannada'];
    var result = { selectedClass: '6', selectedSubject: 'Mathematics' };

    if (!searchString || typeof URLSearchParams === 'undefined') {
      return result;
    }

    var params = new URLSearchParams(searchString);
    var rawClass = (params.get('class') || '').trim();
    var rawSubject = (params.get('subject') || '').trim();

    if (validClasses.indexOf(rawClass) !== -1) {
      result.selectedClass = rawClass;
    }

    validSubjects.forEach(function (subj) {
      if (subj.toLowerCase() === rawSubject.toLowerCase()) {
        result.selectedSubject = subj;
      }
    });

    return result;
  }

  /**
   * Maps common mathematical & typographic Unicode characters into clean
   * ASCII equivalents for built-in PDF Type1 Helvetica font compatibility.
   * @param {string} text
   * @returns {string}
   */
  function sanitizePdfText(text) {
    if (typeof text !== 'string') {
      return '';
    }
    var mapped = text
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/\u00B7/g, ' | ')
      .replace(/\u00D7/g, 'x')
      .replace(/\u00F7/g, '/')
      .replace(/\u00B2/g, '^2')
      .replace(/\u00B3/g, '^3')
      .replace(/\u00B0/g, ' deg')
      .replace(/\u03C0/g, 'pi')
      .replace(/\u2192/g, '->')
      .replace(/\u2264/g, '<=')
      .replace(/\u2265/g, '>=')
      .replace(/\u2260/g, '!=')
      .replace(/\u221A/g, 'sqrt')
      .replace(/\u2026/g, '...')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    return mapped;
  }

  /**
   * Escapes parentheses and backslashes inside a PDF string literal.
   * @param {string} text
   * @returns {string}
   */
  function escapePdfLiteral(text) {
    return sanitizePdfText(text)
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  /**
   * Word-wraps text into lines that fit comfortably within an A4 PDF margin.
   * @param {string} text
   * @param {number} maxChars
   * @returns {Array<string>}
   */
  function wrapPdfLines(text, maxChars) {
    var clean = sanitizePdfText(text);
    var limit = maxChars || 84;
    if (!clean) {
      return [];
    }
    var words = clean.split(' ');
    var lines = [];
    var current = '';

    words.forEach(function (word) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= limit) {
        current += ' ' + word;
      } else {
        lines.push(current);
        current = word;
      }
    });
    if (current) {
      lines.push(current);
    }
    return lines;
  }

  /**
   * Generates a clean, filesystem-safe PDF filename for the selected Class & Subject.
   * @param {string} selectedClass
   * @param {string} selectedSubject
   * @returns {string}
   */
  function formatPdfFilename(selectedClass, selectedSubject) {
    var cls = String(selectedClass || '6').replace(/[^0-9A-Za-z]/g, '');
    var subj = String(selectedSubject || 'Mathematics')
      .trim()
      .replace(/[^0-9A-Za-z]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return 'VidyaNova-Class-' + cls + '-' + subj + '-Summary.pdf';
  }

  /**
   * Builds a genuine, multi-page A4 PDF 1.4 document (Uint8Array) in pure Vanilla JS
   * with zero external libraries. Contains RuralRise branding, selected Class + Subject
   * metadata, Revision Notes with key points & formulas, and Chapter Video Lesson checklist.
   *
   * @param {{
   *   selectedClass: string,
   *   selectedSubject: string,
   *   lessons: Array,
   *   completedLessonIds: Array<string>,
   *   notes: Array,
   *   generatedDate?: string
   * }} pack
   * @returns {Uint8Array}
   */
  function buildSubjectSummaryPdfBytes(pack) {
    var selectedClass = String((pack && pack.selectedClass) || '6');
    var selectedSubject = String((pack && pack.selectedSubject) || 'Mathematics');
    var lessons = Array.isArray(pack && pack.lessons) ? pack.lessons : [];
    var completedIds = Array.isArray(pack && pack.completedLessonIds)
      ? pack.completedLessonIds
      : [];
    var notes = Array.isArray(pack && pack.notes) ? pack.notes : [];
    var generatedDate =
      (pack && pack.generatedDate) || new Date().toISOString().slice(0, 10);

    var progress = calculateSubjectProgress(lessons, completedIds);

    // A4 page dimensions in PDF points (72 pt = 1 inch)
    var PAGE_W = 595;
    var PAGE_H = 842;
    var MARGIN_X = 48;
    var CONTENT_W = PAGE_W - MARGIN_X * 2;
    var BOTTOM_LIMIT = 68;

    var pages = [];
    var ops = [];
    var cursorY = PAGE_H - 48;

    function startNewPage(isFirstPage) {
      if (ops.length > 0) {
        pages.push(ops.slice());
      }
      ops = [];

      if (isFirstPage) {
        // Branded Forest Green (#153B2D) top header banner
        ops.push('0.082 0.231 0.176 rg');
        ops.push('0 ' + (PAGE_H - 96) + ' ' + PAGE_W + ' 96 re f');
        // Fresh Lime (#D8F5A5) accent stripe along bottom of banner
        ops.push('0.847 0.961 0.647 rg');
        ops.push('0 ' + (PAGE_H - 101) + ' ' + PAGE_W + ' 5 re f');

        // Header title & tagline in white / lime
        ops.push('1 1 1 rg');
        ops.push('BT /F2 20 Tf ' + MARGIN_X + ' ' + (PAGE_H - 46) + ' Td (VidyaNova - Offline Summary Notes) Tj ET');
        ops.push('0.847 0.961 0.647 rg');
        ops.push('BT /F1 10 Tf ' + MARGIN_X + ' ' + (PAGE_H - 66) + ' Td (Learning Today. Rising Tomorrow. | Rural Government Schools Digital Study Pack) Tj ET');

        // Subject Overview summary box (Soft Cream #F7F8F3 with subtle border)
        var boxTop = PAGE_H - 118;
        var boxH = 56;
        var boxY = boxTop - boxH;
        ops.push('0.969 0.973 0.953 rg');
        ops.push(MARGIN_X + ' ' + boxY + ' ' + CONTENT_W + ' ' + boxH + ' re f');
        ops.push('0.83 0.86 0.84 RG 0.7 w');
        ops.push(MARGIN_X + ' ' + boxY + ' ' + CONTENT_W + ' ' + boxH + ' re S');

        ops.push('0.082 0.231 0.176 rg');
        ops.push(
          'BT /F2 14 Tf ' +
            (MARGIN_X + 14) +
            ' ' +
            (boxTop - 22) +
            ' Td (' +
            escapePdfLiteral('Class ' + selectedClass + ' - ' + selectedSubject) +
            ') Tj ET'
        );
        ops.push('0.145 0.208 0.180 rg');
        ops.push(
          'BT /F1 9.5 Tf ' +
            (MARGIN_X + 14) +
            ' ' +
            (boxTop - 41) +
            ' Td (' +
            escapePdfLiteral(
              'Progress: ' +
                progress.completed +
                ' of ' +
                progress.total +
                ' Lessons Completed (' +
                progress.percent +
                '%)  |  Generated: ' +
                generatedDate +
                '  |  Offline PDF'
            ) +
            ') Tj ET'
        );

        cursorY = boxY - 26;
      } else {
        // Slim continuation header on subsequent pages
        ops.push('0.082 0.231 0.176 rg');
        ops.push(
          'BT /F2 10 Tf ' +
            MARGIN_X +
            ' ' +
            (PAGE_H - 42) +
            ' Td (' +
            escapePdfLiteral(
              'VidyaNova Offline Summary Notes - Class ' +
                selectedClass +
                ' ' +
                selectedSubject
            ) +
            ') Tj ET'
        );
        ops.push('0.83 0.86 0.84 RG 0.6 w');
        ops.push(MARGIN_X + ' ' + (PAGE_H - 50) + ' m ' + (PAGE_W - MARGIN_X) + ' ' + (PAGE_H - 50) + ' l S');
        cursorY = PAGE_H - 74;
      }
    }

    function ensureSpace(requiredHeight) {
      if (cursorY - requiredHeight < BOTTOM_LIMIT) {
        startNewPage(false);
      }
    }

    function drawTextLine(text, fontKey, fontSize, rgb, indentX, lineStep) {
      ensureSpace(lineStep || fontSize + 5);
      ops.push(rgb + ' rg');
      ops.push(
        'BT /' +
          fontKey +
          ' ' +
          fontSize +
          ' Tf ' +
          (MARGIN_X + (indentX || 0)) +
          ' ' +
          cursorY +
          ' Td (' +
          escapePdfLiteral(text) +
          ') Tj ET'
      );
      cursorY -= lineStep || fontSize + 5;
    }

    function drawSectionHeading(title) {
      ensureSpace(34);
      ops.push('0.082 0.231 0.176 rg');
      ops.push(
        'BT /F2 13 Tf ' +
          MARGIN_X +
          ' ' +
          cursorY +
          ' Td (' +
          escapePdfLiteral(title) +
          ') Tj ET'
      );
      ops.push('0.847 0.961 0.647 RG 2 w');
      ops.push(
        MARGIN_X +
          ' ' +
          (cursorY - 6) +
          ' m ' +
          (MARGIN_X + 140) +
          ' ' +
          (cursorY - 6) +
          ' l S'
      );
      cursorY -= 24;
    }

    // Begin Page 1
    startNewPage(true);

    // SECTION 1: Revision Notes, Key Points & Formulas
    drawSectionHeading('1. Key Revision Notes & Formulas');

    notes.forEach(function (note, idx) {
      var titleText = idx + 1 + '. ' + (note.enTitle || 'Revision Note');
      var summaryLines = wrapPdfLines(note.enSummary || '', 84);
      var points = Array.isArray(note.enPoints) ? note.enPoints : [];
      var formulaLines = wrapPdfLines(
        'Key Formula / Rule: ' + (note.enFormula || ''),
        78
      );

      // Estimate top block so title never orphans at bottom of a page
      ensureSpace(56);

      drawTextLine(titleText, 'F2', 11, '0.082 0.231 0.176', 0, 16);

      summaryLines.forEach(function (line) {
        drawTextLine(line, 'F1', 10, '0.145 0.208 0.180', 0, 14);
      });

      cursorY -= 3;

      points.forEach(function (pt) {
        var wrappedPt = wrapPdfLines(pt, 80);
        wrappedPt.forEach(function (line, lineIdx) {
          var prefix = lineIdx === 0 ? '- ' : '  ';
          drawTextLine(prefix + line, 'F1', 9.5, '0.20 0.26 0.23', 10, 13.5);
        });
      });

      // Highlighted Formula / Rule Callout Box with Warm Amber (#E8A83E) left stripe
      if (formulaLines.length > 0) {
        var calloutH = formulaLines.length * 14 + 14;
        ensureSpace(calloutH + 10);
        var calloutY = cursorY - calloutH + 8;

        ops.push('0.969 0.973 0.953 rg');
        ops.push(MARGIN_X + ' ' + calloutY + ' ' + CONTENT_W + ' ' + calloutH + ' re f');
        ops.push('0.910 0.659 0.243 rg');
        ops.push(MARGIN_X + ' ' + calloutY + ' 4 ' + calloutH + ' re f');

        var textY = cursorY - 6;
        ops.push('0.082 0.231 0.176 rg');
        formulaLines.forEach(function (fLine) {
          ops.push(
            'BT /F2 9.5 Tf ' +
              (MARGIN_X + 12) +
              ' ' +
              textY +
              ' Td (' +
              escapePdfLiteral(fLine) +
              ') Tj ET'
          );
          textY -= 14;
        });

        cursorY = calloutY - 16;
      } else {
        cursorY -= 10;
      }
    });

    // SECTION 2: Chapter Video Lesson Study Checklist
    cursorY -= 6;
    drawSectionHeading('2. Chapter Video Lesson Checklist');

    lessons.forEach(function (lesson) {
      var isDone = completedIds.indexOf(lesson.id) !== -1;
      var statusTag = isDone ? '[DONE]' : '[ ]';
      var chapterHeading =
        statusTag +
        ' Chapter ' +
        lesson.chapterNum +
        ': ' +
        (lesson.enTitle || '') +
        ' (' +
        (lesson.duration || '') +
        ')';
      var descLines = wrapPdfLines(lesson.enDesc || '', 82);

      ensureSpace(16 + descLines.length * 13 + 8);
      drawTextLine(
        chapterHeading,
        'F2',
        10,
        isDone ? '0.082 0.231 0.176' : '0.145 0.208 0.180',
        0,
        14
      );
      descLines.forEach(function (line) {
        drawTextLine(line, 'F1', 9.2, '0.32 0.38 0.35', 14, 13);
      });
      cursorY -= 6;
    });

    // Commit final page
    pages.push(ops.slice());

    // Add consistent footer with page numbers to every page
    var totalPages = pages.length;
    pages.forEach(function (pageOps, pageIdx) {
      var footerLineY = 44;
      pageOps.push('0.83 0.86 0.84 RG 0.6 w');
      pageOps.push(
        MARGIN_X +
          ' ' +
          footerLineY +
          ' m ' +
          (PAGE_W - MARGIN_X) +
          ' ' +
          footerLineY +
          ' l S'
      );
      pageOps.push('0.40 0.45 0.42 rg');
      pageOps.push(
        'BT /F1 8.5 Tf ' +
          MARGIN_X +
          ' 30 Td (' +
          escapePdfLiteral(
            'VidyaNova Digital Learning Platform - Offline Low-Bandwidth Study Summary'
          ) +
          ') Tj ET'
      );
      pageOps.push(
        'BT /F1 8.5 Tf ' +
          (PAGE_W - MARGIN_X - 52) +
          ' 30 Td (' +
          escapePdfLiteral('Page ' + (pageIdx + 1) + ' of ' + totalPages) +
          ') Tj ET'
      );
    });

    // Assemble PDF 1.4 objects with exact xref byte offsets
    var objects = [];
    // 1: Catalog, 2: Pages, 3: Helvetica, 4: Helvetica-Bold
    var pageObjIds = [];
    var nextObjId = 5;

    pages.forEach(function () {
      pageObjIds.push(nextObjId + 1); // content is nextObjId, page is nextObjId + 1
      nextObjId += 2;
    });

    objects.push('<< /Type /Catalog /Pages 2 0 R >>');
    objects.push(
      '<< /Type /Pages /Kids [' +
        pageObjIds
          .map(function (id) {
            return id + ' 0 R';
          })
          .join(' ') +
        '] /Count ' +
        totalPages +
        ' >>'
    );
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');

    pages.forEach(function (pageOps, idx) {
      var streamText = pageOps.join('\n') + '\n';
      var contentObjId = 5 + idx * 2;
      objects.push(
        '<< /Length ' + streamText.length + ' >>\nstream\n' + streamText + 'endstream'
      );
      objects.push(
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' +
          PAGE_W +
          ' ' +
          PAGE_H +
          '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' +
          contentObjId +
          ' 0 R >>'
      );
    });

    var pdfStr = '%PDF-1.4\n';
    var offsets = [0]; // Object 0 is always free

    objects.forEach(function (objBody, idx) {
      offsets.push(pdfStr.length);
      pdfStr += idx + 1 + ' 0 obj\n' + objBody + '\nendobj\n';
    });

    var xrefOffset = pdfStr.length;
    pdfStr += 'xref\n0 ' + (objects.length + 1) + '\n';
    pdfStr += '0000000000 65535 f \n';

    for (var i = 1; i < offsets.length; i += 1) {
      var padded = String(offsets[i]);
      while (padded.length < 10) {
        padded = '0' + padded;
      }
      pdfStr += padded + ' 00000 n \n';
    }

    pdfStr +=
      'trailer\n<< /Size ' +
      (objects.length + 1) +
      ' /Root 1 0 R >>\nstartxref\n' +
      xrefOffset +
      '\n%%EOF\n';

    var bytes = new Uint8Array(pdfStr.length);
    for (var b = 0; b < pdfStr.length; b += 1) {
      bytes[b] = pdfStr.charCodeAt(b) & 0xff;
    }
    return bytes;
  }

  /**
   * Resolves the active theme ('light' or 'dark') from saved storage.
   * Always defaults to 'light' unless the user explicitly selected 'dark'.
   * @param {string|null|undefined} savedTheme
   * @returns {'light' | 'dark'}
   */
  function resolveInitialTheme(savedTheme) {
    return savedTheme === 'dark' ? 'dark' : 'light';
  }

  /**
   * Flips between 'light' and high-contrast 'dark' theme.
   * @param {string} currentTheme
   * @returns {'light' | 'dark'}
   */
  function getNextTheme(currentTheme) {
    return currentTheme === 'dark' ? 'light' : 'dark';
  }

  /**
   * Extracts a clean YouTube videoId from an embed URL, watch URL, short URL, or raw ID.
   * Example: "https://www.youtube.com/embed/NybHckSEQBI?rel=0" -> "NybHckSEQBI"
   * @param {string} videoUrlOrId
   * @returns {string}
   */
  function extractYouTubeVideoId(videoUrlOrId) {
    if (typeof videoUrlOrId !== 'string') {
      return '';
    }
    var trimmed = videoUrlOrId.trim();
    if (!trimmed) {
      return '';
    }

    // Match /embed/<ID>, youtu.be/<ID>, or ?v=<ID>
    var match = trimmed.match(
      /(?:youtube\.com\/(?:embed\/|watch\?.*v=)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    if (match && match[1]) {
      return match[1];
    }

    // If a plain 11-character YouTube video ID was passed directly
    if (/^[A-Za-z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }

    return '';
  }

  /**
   * Checks whether a YouTube player onStateChange state code means the video ended.
   * In YouTube's IFrame Player API, YT.PlayerState.ENDED is 0.
   * @param {number} stateCode - event.data from onStateChange
   * @param {{ ENDED?: number } | null | undefined} ytPlayerState - window.YT.PlayerState
   * @returns {boolean}
   */
  function isYouTubeVideoEnded(stateCode, ytPlayerState) {
    var endedCode =
      ytPlayerState && typeof ytPlayerState.ENDED === 'number'
        ? ytPlayerState.ENDED
        : 0;
    return stateCode === endedCode;
  }

  /**
   * Formats remaining quiz seconds into a clean MM:SS string (e.g. 30 -> "00:30").
   * @param {number} seconds
   * @returns {string}
   */
  function formatQuizTimer(seconds) {
    var safeSeconds =
      typeof seconds === 'number' && !isNaN(seconds) && seconds > 0
        ? Math.floor(seconds)
        : 0;
    var mins = Math.floor(safeSeconds / 60);
    var secs = safeSeconds % 60;
    var mm = mins < 10 ? '0' + mins : String(mins);
    var ss = secs < 10 ? '0' + secs : String(secs);
    return mm + ':' + ss;
  }

  /**
   * Computes visual urgency level ('normal', 'warning', 'danger') and remaining %
   * for the per-question quiz countdown timer bar.
   * @param {number} secondsLeft
   * @param {number} totalSeconds
   * @returns {{ state: 'normal' | 'warning' | 'danger', percent: number }}
   */
  function getQuizTimerStatus(secondsLeft, totalSeconds) {
    var total = totalSeconds > 0 ? totalSeconds : 30;
    var clamped = Math.max(0, Math.min(total, Number(secondsLeft) || 0));
    var percent = Math.round((clamped / total) * 100);
    var state = 'normal';
    if (clamped <= 5) {
      state = 'danger';
    } else if (clamped <= 10) {
      state = 'warning';
    }
    return { state: state, percent: percent };
  }

  /**
   * Builds a clean, natural read-aloud script from a Quick Revision Note card
   * in either English ('en') or Kannada ('kn') for Web Speech API synthesis.
   * @param {Object} note
   * @param {'en' | 'kn'} lang
   * @returns {string}
   */
  function buildQuickNotesSpeechText(note, lang) {
    if (!note) {
      return '';
    }
    var isKn = lang === 'kn';
    var title = (isKn ? note.knTitle : note.enTitle) || '';
    var summary = (isKn ? note.knSummary : note.enSummary) || '';
    var points = Array.isArray(isKn ? note.knPoints : note.enPoints)
      ? isKn
        ? note.knPoints
        : note.enPoints
      : [];
    var formula = (isKn ? note.knFormula : note.enFormula) || '';

    var parts = [];
    if (title) {
      parts.push(title);
    }
    if (summary) {
      parts.push(summary);
    }
    if (points.length > 0) {
      parts.push((isKn ? 'ಪ್ರಮುಖ ಅಂಶಗಳು: ' : 'Key points: ') + points.join('. '));
    }
    if (formula) {
      var spokenFormula = isKn
        ? formula.replace(/\s*\|\s*/g, '. ')
        : formula
            .replace(/\s*\|\s*/g, '. ')
            .replace(/\u00B2/g, ' squared')
            .replace(/\u00B3/g, ' cubed')
            .replace(/\u00BD/g, 'half')
            .replace(/\u00D7/g, ' times ')
            .replace(/\u00F7/g, ' divided by ')
            .replace(/\u2192/g, ' produces ')
            .replace(/=/g, ' equals ');
      parts.push((isKn ? 'ಸೂತ್ರ: ' : 'Key formula: ') + spokenFormula);
    }

    return parts
      .join('. ')
      .replace(/\.\s*\./g, '.')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Picks the most suitable browser SpeechSynthesis voice for English or Kannada.
   * @param {Array<{ lang?: string, name?: string }>} voices
   * @param {'en' | 'kn'} lang
   */
  function selectPreferredSpeechVoice(voices, lang) {
    if (!Array.isArray(voices) || voices.length === 0) {
      return null;
    }
    var preferences =
      lang === 'kn' ? ['kn-in', 'kn'] : ['en-in', 'en-gb', 'en-us', 'en'];

    for (var i = 0; i < preferences.length; i += 1) {
      var target = preferences[i];
      for (var j = 0; j < voices.length; j += 1) {
        var v = voices[j];
        var voiceLang = (v && v.lang ? String(v.lang) : '').toLowerCase();
        if (voiceLang === target || voiceLang.indexOf(target + '-') === 0) {
          return v;
        }
      }
    }
    return null;
  }

  /* ========================================================================
     TEACHER LOGIN DEMO DIRECTORY & ANALYTICS DASHBOARD PURE LOGIC
     Kept pure so Node.js unit tests can verify every calculation directly.
     ======================================================================== */

  var DEMO_TEACHERS = {
    Mathematics: {
      name: 'Ramesh Kulkarni',
      email: 'teacher.math@vidyanova.edu.in',
      password: 'vidyanova123',
      subject: 'Mathematics',
      department: 'Mathematics Department · Grades 6–10',
    },
    Science: {
      name: 'Sunita Rao',
      email: 'teacher.science@vidyanova.edu.in',
      password: 'vidyanova123',
      subject: 'Science',
      department: 'Science Department · Grades 6–10',
    },
    'Social Studies': {
      name: 'Prakash Gowda',
      email: 'teacher.social@vidyanova.edu.in',
      password: 'vidyanova123',
      subject: 'Social Studies',
      department: 'Social Studies Department · Grades 6–10',
    },
    English: {
      name: 'Meera Nair',
      email: 'teacher.english@vidyanova.edu.in',
      password: 'vidyanova123',
      subject: 'English',
      department: 'English Department · Grades 6–10',
    },
    Kannada: {
      name: 'Shivaraj Patil',
      email: 'teacher.kannada@vidyanova.edu.in',
      password: 'vidyanova123',
      subject: 'Kannada',
      department: 'Kannada Department · Grades 6–10',
    },
  };

  /**
   * Returns pre-filled demo teacher credentials for a given subject.
   * Falls back to Mathematics if an unrecognized subject is passed.
   * @param {string} subjectName
   */
  function getDemoTeacherForSubject(subjectName) {
    var key =
      typeof subjectName === 'string' && DEMO_TEACHERS[subjectName]
        ? subjectName
        : 'Mathematics';
    var entry = DEMO_TEACHERS[key];
    return {
      name: entry.name,
      email: entry.email,
      password: entry.password,
      subject: entry.subject,
      department: entry.department,
    };
  }

  /**
   * Maps a RuralRise subject name to its color-coded CSS badge class.
   * @param {string} subjectName
   * @returns {string}
   */
  function getSubjectBadgeClass(subjectName) {
    var map = {
      Mathematics: 'subject-badge-math',
      Science: 'subject-badge-science',
      'Social Studies': 'subject-badge-social',
      English: 'subject-badge-english',
      Kannada: 'subject-badge-kannada',
    };
    return map[subjectName] || 'subject-badge-math';
  }

  /**
   * Classifies a chapter quiz score into a color-coded status badge.
   * Excellent: >= 80%, On Track: 60–79%, Needs Help: < 60%, Pending: not attempted.
   * @param {number|null} score
   * @param {number} total
   */
  function getQuizPerformanceStatus(score, total) {
    var maxScore = typeof total === 'number' && total > 0 ? total : 5;
    if (typeof score !== 'number' || isNaN(score) || score < 0) {
      return { key: 'pending', label: 'Not Taken', percent: 0 };
    }
    var safeScore = Math.min(score, maxScore);
    var percent = Math.round((safeScore / maxScore) * 100);
    if (percent >= 80) {
      return { key: 'excellent', label: 'Excellent', percent: percent };
    }
    if (percent >= 60) {
      return { key: 'ontrack', label: 'On Track', percent: percent };
    }
    return { key: 'help', label: 'Needs Help', percent: percent };
  }

  /**
   * Computes video completion %, quiz score %, and overall combined subject progress %.
   * Overall progress weights video completion (50%) + chapter quiz performance (50%).
   * @param {number} videosCompleted
   * @param {number} totalVideos
   * @param {number|null} quizScore
   * @param {number} quizTotal
   */
  function calculateOverallSubjectProgress(
    videosCompleted,
    totalVideos,
    quizScore,
    quizTotal
  ) {
    var safeTotalVideos =
      typeof totalVideos === 'number' && totalVideos > 0 ? totalVideos : 4;
    var safeVideos =
      typeof videosCompleted === 'number' && videosCompleted > 0
        ? Math.min(videosCompleted, safeTotalVideos)
        : 0;
    var videoPercent = Math.round((safeVideos / safeTotalVideos) * 100);

    var safeQuizTotal =
      typeof quizTotal === 'number' && quizTotal > 0 ? quizTotal : 5;
    var hasQuiz = typeof quizScore === 'number' && !isNaN(quizScore) && quizScore >= 0;
    var quizPercent = hasQuiz
      ? Math.round((Math.min(quizScore, safeQuizTotal) / safeQuizTotal) * 100)
      : 0;

    var overallPercent = Math.round(videoPercent * 0.5 + quizPercent * 0.5);
    return {
      videoPercent: videoPercent,
      quizPercent: quizPercent,
      overallPercent: overallPercent,
      hasQuiz: hasQuiz,
    };
  }

  /**
   * Converts the active student's localStorage lesson IDs and quiz scores
   * into a subject-specific record ready to merge into the Teacher Dashboard.
   * @param {{ name?: string, studentClass?: string }} profile
   * @param {string[]} completedLessonIds
   * @param {Record<string, { score: number, total: number }>} quizScoresMap
   * @param {string} subjectName
   */
  function buildLiveStudentSubjectRecord(
    profile,
    completedLessonIds,
    quizScoresMap,
    subjectName
  ) {
    var safeProfile = profile && typeof profile === 'object' ? profile : {};
    var studentName =
      typeof safeProfile.name === 'string' && safeProfile.name.trim()
        ? safeProfile.name.trim()
        : 'Aarav K. (Current Session)';
    var preferredClass =
      typeof safeProfile.studentClass === 'string' &&
      ['6', '7', '8', '9', '10'].indexOf(safeProfile.studentClass) !== -1
        ? safeProfile.studentClass
        : '6';

    var subjectKey = String(subjectName || 'Mathematics')
      .toLowerCase()
      .replace(/\s+/g, '-');
    var ids = Array.isArray(completedLessonIds) ? completedLessonIds : [];
    var scores = quizScoresMap && typeof quizScoresMap === 'object' ? quizScoresMap : {};

    // Count completed lessons per class for this subject
    var classVideoCounts = {};
    ids.forEach(function (lessonId) {
      if (typeof lessonId !== 'string') {
        return;
      }
      var match = lessonId.match(/^c(6|7|8|9|10)-([a-z-]+)-\d+$/);
      if (match && match[2] === subjectKey) {
        var cls = match[1];
        classVideoCounts[cls] = (classVideoCounts[cls] || 0) + 1;
      }
    });

    // Pick the preferred class if it has activity, or another class that has live activity for this subject
    var activeClass = preferredClass;
    var prefKey = preferredClass + '-' + subjectKey;
    var hasPreferredActivity =
      (classVideoCounts[preferredClass] || 0) > 0 || Boolean(scores[prefKey]);

    if (!hasPreferredActivity) {
      var candidateClasses = ['6', '7', '8', '9', '10'];
      for (var i = 0; i < candidateClasses.length; i += 1) {
        var c = candidateClasses[i];
        if ((classVideoCounts[c] || 0) > 0 || Boolean(scores[c + '-' + subjectKey])) {
          activeClass = c;
          break;
        }
      }
    }

    var videosCompleted = Math.min(classVideoCounts[activeClass] || 0, 4);
    var savedQuiz = scores[activeClass + '-' + subjectKey] || null;
    var quizScore =
      savedQuiz && typeof savedQuiz.score === 'number' ? savedQuiz.score : null;
    var quizTotal =
      savedQuiz && typeof savedQuiz.total === 'number' && savedQuiz.total > 0
        ? savedQuiz.total
        : 5;

    return {
      id: 'live-student-session',
      name: studentName,
      studentClass: activeClass,
      isLiveSession: true,
      videosCompleted: videosCompleted,
      totalVideos: 4,
      quizScore: quizScore,
      quizTotal: quizTotal,
    };
  }

  /**
   * Filters enrolled students for a specific subject & optional class filter,
   * and computes overview KPI averages for the Teacher Analytics Dashboard.
   * @param {Array} studentsList
   * @param {string} subjectName
   * @param {string} classFilter - 'all' or '6'..'10'
   */
  function buildTeacherDashboardMetrics(studentsList, subjectName, classFilter) {
    var list = Array.isArray(studentsList) ? studentsList : [];
    var filterVal = classFilter && classFilter !== 'all' ? String(classFilter) : 'all';

    var rows = [];
    var totalVideoPct = 0;
    var totalOverallPct = 0;
    var quizScoreSum = 0;
    var quizTotalSum = 0;
    var quizAttemptsCount = 0;
    var statusCounts = { excellent: 0, ontrack: 0, help: 0, pending: 0 };

    list.forEach(function (student) {
      var cls = String(student.studentClass || '6');
      if (filterVal !== 'all' && cls !== filterVal) {
        return;
      }

      // Support both pre-resolved live records and multi-subject demo roster records
      var subjData =
        student.subjects && student.subjects[subjectName]
          ? student.subjects[subjectName]
          : student;

      var videosCompleted =
        typeof subjData.videosCompleted === 'number' ? subjData.videosCompleted : 0;
      var totalVideos =
        typeof subjData.totalVideos === 'number' && subjData.totalVideos > 0
          ? subjData.totalVideos
          : 4;
      var quizScore =
        typeof subjData.quizScore === 'number' ? subjData.quizScore : null;
      var quizTotal =
        typeof subjData.quizTotal === 'number' && subjData.quizTotal > 0
          ? subjData.quizTotal
          : 5;

      var progress = calculateOverallSubjectProgress(
        videosCompleted,
        totalVideos,
        quizScore,
        quizTotal
      );
      var quizStatus = getQuizPerformanceStatus(quizScore, quizTotal);

      totalVideoPct += progress.videoPercent;
      totalOverallPct += progress.overallPercent;
      if (progress.hasQuiz) {
        quizScoreSum += Math.min(quizScore, quizTotal);
        quizTotalSum += quizTotal;
        quizAttemptsCount += 1;
      }
      statusCounts[quizStatus.key] = (statusCounts[quizStatus.key] || 0) + 1;

      rows.push({
        id: student.id || student.name,
        name: student.name,
        studentClass: cls,
        isLiveSession: Boolean(student.isLiveSession),
        videosCompleted: Math.min(videosCompleted, totalVideos),
        totalVideos: totalVideos,
        videoPercent: progress.videoPercent,
        quizScore: progress.hasQuiz ? Math.min(quizScore, quizTotal) : null,
        quizTotal: quizTotal,
        quizPercent: quizStatus.percent,
        quizStatus: quizStatus,
        overallPercent: progress.overallPercent,
      });
    });

    var count = rows.length;
    var avgVideoCompletion = count > 0 ? Math.round(totalVideoPct / count) : 0;
    var avgOverallProgress = count > 0 ? Math.round(totalOverallPct / count) : 0;
    var avgQuizScore =
      quizAttemptsCount > 0
        ? Math.round((quizScoreSum / quizAttemptsCount) * 10) / 10
        : 0;
    var avgQuizPercent =
      quizTotalSum > 0 ? Math.round((quizScoreSum / quizTotalSum) * 100) : 0;

    return {
      subject: subjectName,
      classFilter: filterVal,
      rows: rows,
      totalStudents: count,
      avgVideoCompletion: avgVideoCompletion,
      avgOverallProgress: avgOverallProgress,
      avgQuizScore: avgQuizScore,
      avgQuizPercent: avgQuizPercent,
      quizAttemptsCount: quizAttemptsCount,
      statusCounts: statusCounts,
    };
  }

  /**
   * Builds a personal, privacy-safe subject-by-subject analytics summary for ONLY
   * the currently active student (no other students included).
   * @param {{ name?: string, email?: string, studentClass?: string }} profile
   * @param {string[]} completedLessonIds
   * @param {Record<string, { score: number, total: number }>} quizScoresMap
   * @param {string} [selectedClass]
   */
  function buildPersonalStudentAnalytics(
    profile,
    completedLessonIds,
    quizScoresMap,
    selectedClass
  ) {
    var safeProfile = profile && typeof profile === 'object' ? profile : {};
    var rawName =
      typeof safeProfile.name === 'string' && safeProfile.name.trim()
        ? safeProfile.name.trim()
        : 'Aarav K.';
    var studentName =
      rawName.replace(/\s*\(Current Session\)\s*$/i, '').trim() || 'Aarav K.';

    var validClasses = ['6', '7', '8', '9', '10'];
    var activeClass =
      typeof selectedClass === 'string' && validClasses.indexOf(selectedClass) !== -1
        ? selectedClass
        : typeof safeProfile.studentClass === 'string' &&
            validClasses.indexOf(safeProfile.studentClass) !== -1
          ? safeProfile.studentClass
          : '6';

    var ids = Array.isArray(completedLessonIds) ? completedLessonIds : [];
    var scores =
      quizScoresMap && typeof quizScoresMap === 'object' ? quizScoresMap : {};

    var subjectList = [
      'Mathematics',
      'Science',
      'Social Studies',
      'English',
      'Kannada',
    ];

    var totalVideosCompleted = 0;
    var totalVideosAvailable = subjectList.length * 4;
    var quizzesTaken = 0;
    var quizScoreSum = 0;
    var quizTotalSum = 0;
    var overallSum = 0;
    var strongestSubject = null;
    var strongestPercent = 0;

    var subjects = subjectList.map(function (subjectName) {
      var subjectKey = subjectName.toLowerCase().replace(/\s+/g, '-');
      var prefix = 'c' + activeClass + '-' + subjectKey + '-';
      var matchedCount = 0;

      ids.forEach(function (lessonId) {
        if (typeof lessonId === 'string' && lessonId.indexOf(prefix) === 0) {
          matchedCount += 1;
        }
      });

      var videosCompleted = Math.min(matchedCount, 4);
      var savedQuiz = scores[activeClass + '-' + subjectKey] || null;
      var quizScore =
        savedQuiz && typeof savedQuiz.score === 'number' ? savedQuiz.score : null;
      var quizTotal =
        savedQuiz && typeof savedQuiz.total === 'number' && savedQuiz.total > 0
          ? savedQuiz.total
          : 5;

      var progress = calculateOverallSubjectProgress(
        videosCompleted,
        4,
        quizScore,
        quizTotal
      );
      var quizStatus = getQuizPerformanceStatus(quizScore, quizTotal);

      totalVideosCompleted += videosCompleted;
      overallSum += progress.overallPercent;

      if (progress.hasQuiz) {
        quizzesTaken += 1;
        quizScoreSum += Math.min(quizScore, quizTotal);
        quizTotalSum += quizTotal;
      }

      if (progress.overallPercent > strongestPercent) {
        strongestPercent = progress.overallPercent;
        strongestSubject = subjectName;
      }

      return {
        subject: subjectName,
        badgeClass: getSubjectBadgeClass(subjectName),
        videosCompleted: videosCompleted,
        totalVideos: 4,
        videoPercent: progress.videoPercent,
        quizScore: progress.hasQuiz ? Math.min(quizScore, quizTotal) : null,
        quizTotal: quizTotal,
        quizPercent: quizStatus.percent,
        quizStatus: quizStatus,
        overallPercent: progress.overallPercent,
        resumeUrl:
          'learning-hub.html?class=' +
          encodeURIComponent(activeClass) +
          '&subject=' +
          encodeURIComponent(subjectName),
      };
    });

    var overallVideoPercent = Math.round(
      (totalVideosCompleted / totalVideosAvailable) * 100
    );
    var overallProgressPercent = Math.round(overallSum / subjectList.length);
    var avgQuizScore =
      quizzesTaken > 0
        ? Math.round((quizScoreSum / quizzesTaken) * 10) / 10
        : 0;
    var avgQuizPercent =
      quizTotalSum > 0 ? Math.round((quizScoreSum / quizTotalSum) * 100) : 0;

    return {
      studentName: studentName,
      studentEmail:
        typeof safeProfile.email === 'string' ? safeProfile.email.trim() : '',
      studentClass: activeClass,
      totalVideosCompleted: totalVideosCompleted,
      totalVideosAvailable: totalVideosAvailable,
      overallVideoPercent: overallVideoPercent,
      quizzesTaken: quizzesTaken,
      totalSubjects: subjectList.length,
      avgQuizScore: avgQuizScore,
      avgQuizPercent: avgQuizPercent,
      overallProgressPercent: overallProgressPercent,
      strongestSubject: strongestSubject,
      subjects: subjects,
    };
  }

  var RuralRiseLogic = {
    isValidEmail: isValidEmail,
    validateLoginForm: validateLoginForm,
    validateContactForm: validateContactForm,
    calculateSubjectProgress: calculateSubjectProgress,
    toggleCompletedLesson: toggleCompletedLesson,
    gradeChapterQuiz: gradeChapterQuiz,
    parseHubQueryParams: parseHubQueryParams,
    sanitizePdfText: sanitizePdfText,
    escapePdfLiteral: escapePdfLiteral,
    wrapPdfLines: wrapPdfLines,
    formatPdfFilename: formatPdfFilename,
    buildSubjectSummaryPdfBytes: buildSubjectSummaryPdfBytes,
    resolveInitialTheme: resolveInitialTheme,
    getNextTheme: getNextTheme,
    extractYouTubeVideoId: extractYouTubeVideoId,
    isYouTubeVideoEnded: isYouTubeVideoEnded,
    formatQuizTimer: formatQuizTimer,
    getQuizTimerStatus: getQuizTimerStatus,
    buildQuickNotesSpeechText: buildQuickNotesSpeechText,
    selectPreferredSpeechVoice: selectPreferredSpeechVoice,
    getDemoTeacherForSubject: getDemoTeacherForSubject,
    getSubjectBadgeClass: getSubjectBadgeClass,
    getQuizPerformanceStatus: getQuizPerformanceStatus,
    calculateOverallSubjectProgress: calculateOverallSubjectProgress,
    buildLiveStudentSubjectRecord: buildLiveStudentSubjectRecord,
    buildTeacherDashboardMetrics: buildTeacherDashboardMetrics,
    buildPersonalStudentAnalytics: buildPersonalStudentAnalytics,
  };

  /* Expose pure helpers for Node.js unit tests and browser scripts */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = RuralRiseLogic;
  }
  globalScope.RuralRiseLogic = RuralRiseLogic;

  /* Stop here if running inside Node.js (no DOM available) */
  if (typeof document === 'undefined') {
    return;
  }

  /* ========================================================================
     YOUTUBE IFRAME PLAYER API GLOBAL READY HOOK
     When https://www.youtube.com/iframe_api finishes loading, YouTube's
     script automatically looks for and calls window.onYouTubeIframeAPIReady().
     Defining it here at top level ensures it is always ready before the API
     script finishes downloading, even on fast or cached connections.
     ======================================================================== */
  var isYouTubeApiReady = Boolean(
    globalScope.YT && typeof globalScope.YT.Player === 'function'
  );
  var onYouTubeApiReadyHook = null;

  globalScope.onYouTubeIframeAPIReady = function () {
    isYouTubeApiReady = true;
    if (typeof onYouTubeApiReadyHook === 'function') {
      onYouTubeApiReadyHook();
    }
  };

  /* ========================================================================
     PART 2: LEARNING HUB DATA & INTERACTIVE DOM BEHAVIOR
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', function () {
    var COMPLETED_STORAGE_KEY = 'ruralrise_completed_lessons_v1';

    /* ----------------------------------------------------------------------
       1. BILINGUAL DICTIONARY (English <-> Kannada)
       Simple object translating all Learning Hub UI text dynamically
       ---------------------------------------------------------------------- */
    var HUB_TRANSLATIONS = {
      en: {
        breadcrumbHome: 'Home',
        breadcrumbCurrent: 'Learning Hub',
        kicker: 'Interactive Learning Hub',
        title: 'Choose Your Class, Subject & Start Learning',
        subtitle:
          'Watch structured chapter video lessons, track your completion progress, read lightweight revision notes, and test yourself with a 5-question chapter quiz.',
        langLabel: 'Language',
        step1Label: 'Step 1: Select Your Class',
        step2Label: 'Step 2: Select Subject',
        step3Label: 'Step 3: Video Lessons & Progress',
        classPrefix: 'Class',
        classMeta: {
          '6': 'Foundations',
          '7': 'Core Concepts',
          '8': 'Applied Skills',
          '9': 'Pre-Board Prep',
          '10': 'SSLC Board Focus',
        },
        subjects: {
          Mathematics: 'Mathematics',
          Science: 'Science',
          'Social Studies': 'Social Studies',
          English: 'English',
          Kannada: 'Kannada',
        },
        takeQuizBtn: 'Take Chapter Quiz',
        progressSavedHint: 'Saved automatically on this device',
        formatProgress: function (done, total, percent) {
          return done + ' of ' + total + ' Lessons Completed (' + percent + '%)';
        },
        playerReadyKicker: 'Ready to Watch',
        playerReadyTitle: 'Select any chapter lesson to play inside VidyaNova',
        watchFirstLesson: 'Watch First Lesson',
        lessonListHeading: 'Chapter Video Lessons',
        lessonsCountSuffix: 'Lessons',
        chapterPrefix: 'Chapter',
        watchLesson: 'Watch Lesson',
        nowPlaying: 'Now Playing',
        markCompleted: 'Watch to Complete',
        completedLabel: 'Completed',
        autoCompleteHint: 'Automatically checked when you finish watching the lesson video',
        lessonCompletedToast: 'Lesson completed! Progress saved.',
        notesKicker: 'Low-Bandwidth Friendly',
        notesTitle: 'Lightweight Revision Notes & Formula Cards',
        notesDesc:
          'Text-first study summaries designed to load quickly even on slow rural mobile networks.',
        bandwidthNote: 'Text-first \u00B7 ~12 KB per card',
        downloadPdfBtn: 'Download Offline PDF',
        downloadSubjectPdfShort: 'Download Subject PDF',
        formatPdfDownloaded: function (filename, sizeKb) {
          return (
            'Downloaded ' +
            filename +
            ' (' +
            sizeKb +
            ' KB) \u2014 ready for offline reading.'
          );
        },
        readQuickNotes: 'Read Quick Notes',
        closeNotes: 'Close Notes',
        quizModalMeta: 'Chapter Practice Quiz \u00B7 5 Questions',
        quizSubtitle:
          'Each question has a 30-second timer. Choose your answer and continue to see your score and explanations.',
        quizTimeLeftLabel: 'Time Left:',
        formatQuestionCounter: function (current, total) {
          return 'Question ' + current + ' of ' + total;
        },
        nextQuestionBtn: 'Next Question',
        selectAnswerAlert: 'Please choose an answer before continuing to the next question.',
        timedOutTag: "Time's up \u2014 unanswered",
        submitQuiz: 'Submit Quiz',
        retryQuiz: 'Retry Quiz',
        closeBtn: 'Close',
        correctTag: 'Correct',
        wrongTag: 'Incorrect',
        unansweredAlert: function (count) {
          return (
            'Please answer all 5 questions before submitting (' +
            count +
            ' remaining).'
          );
        },
        quizScoreTitle: function (score, total, percent) {
          return 'Your Score: ' + score + ' / ' + total + ' (' + percent + '%)';
        },
        quizGreatMsg: 'Well done! Review the explanations below or try another subject.',
        quizKeepGoingMsg: 'Good effort! Check the green answers and explanations below, then click Retry Quiz.',
      },
      kn: {
        breadcrumbHome: 'ಮುಖಪುಟ',
        breadcrumbCurrent: 'ಕಲಿಕಾ ಕೇಂದ್ರ',
        kicker: 'ಸಂವಾದಾತ್ಮಕ ಕಲಿಕಾ ಕೇಂದ್ರ',
        title: 'ನಿಮ್ಮ ತರಗತಿ ಮತ್ತು ವಿಷಯ ಆಯ್ಕೆಮಾಡಿ ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ',
        subtitle:
          'ಅಧ್ಯಾಯದ ವೀಡಿಯೊ ಪಾಠಗಳನ್ನು ವೀಕ್ಷಿಸಿ, ನಿಮ್ಮ ಪ್ರಗತಿಯನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ, ಹಗುರವಾದ ಪುನರಾವರ್ತನೆ ಟಿಪ್ಪಣಿಗಳನ್ನು ಓದಿ ಮತ್ತು 5-ಪ್ರಶ್ನೆಗಳ ರಸಪ್ರಶ್ನೆ ಪ್ರಯತ್ನಿಸಿ.',
        langLabel: 'ಭಾಷೆ',
        step1Label: 'ಹಂತ 1: ನಿಮ್ಮ ತರಗತಿಯನ್ನು ಆಯ್ಕೆಮಾಡಿ',
        step2Label: 'ಹಂತ 2: ವಿಷಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
        step3Label: 'ಹಂತ 3: ವೀಡಿಯೊ ಪಾಠಗಳು ಮತ್ತು ಪ್ರಗತಿ',
        classPrefix: 'ತರಗತಿ',
        classMeta: {
          '6': 'ಮೂಲಭೂತ ಕಲಿಕೆ',
          '7': 'ಮುಖ್ಯ ಪರಿಕಲ್ಪನೆಗಳು',
          '8': 'ಪ್ರಾಯೋಗಿಕ ಕೌಶಲ್ಯ',
          '9': 'ಪೂರ್ವ-ಬೋರ್ಡ್ ಸಿದ್ಧತೆ',
          '10': 'SSLC ಪರೀಕ್ಷಾ ಸಿದ್ಧತೆ',
        },
        subjects: {
          Mathematics: 'ಗಣಿತ',
          Science: 'ವಿಜ್ಞಾನ',
          'Social Studies': 'ಸಮಾಜ ವಿಜ್ಞಾನ',
          English: 'ಇಂಗ್ಲಿಷ್',
          Kannada: 'ಕನ್ನಡ',
        },
        takeQuizBtn: 'ಅಧ್ಯಾಯ ರಸಪ್ರಶ್ನೆ ತೆಗೆದುಕೊಳ್ಳಿ',
        progressSavedHint: 'ಈ ಸಾಧನದಲ್ಲಿ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ',
        formatProgress: function (done, total, percent) {
          return total + ' ಪಾಠಗಳಲ್ಲಿ ' + done + ' ಪೂರ್ಣಗೊಂಡಿವೆ (' + percent + '%)';
        },
        playerReadyKicker: 'ವೀಕ್ಷಿಸಲು ಸಿದ್ಧವಾಗಿದೆ',
        playerReadyTitle: 'VidyaNova ಒಳಗೆ ಪ್ಲೇ ಮಾಡಲು ಯಾವುದೇ ಅಧ್ಯಾಯ ಪಾಠವನ್ನು ಆಯ್ಕೆಮಾಡಿ',
        watchFirstLesson: 'ಮೊದಲ ಪಾಠ ವೀಕ್ಷಿಸಿ',
        lessonListHeading: 'ಅಧ್ಯಾಯ ವೀಡಿಯೊ ಪಾಠಗಳು',
        lessonsCountSuffix: 'ಪಾಠಗಳು',
        chapterPrefix: 'ಅಧ್ಯಾಯ',
        watchLesson: 'ಪಾಠ ವೀಕ್ಷಿಸಿ',
        nowPlaying: 'ಈಗ ಪ್ಲೇ ಆಗುತ್ತಿದೆ',
        markCompleted: 'ಪೂರ್ಣಗೊಳಿಸಲು ವೀಕ್ಷಿಸಿ',
        completedLabel: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
        autoCompleteHint: 'ಪಾಠದ ವೀಡಿಯೊವನ್ನು ಪೂರ್ಣವಾಗಿ ವೀಕ್ಷಿಸಿದಾಗ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಗುರುತಿಸಲಾಗುತ್ತದೆ',
        lessonCompletedToast: 'ಪಾಠ ಪೂರ್ಣಗೊಂಡಿದೆ! ಪ್ರಗತಿಯನ್ನು ಉಳಿಸಲಾಗಿದೆ.',
        notesKicker: 'ಕಡಿಮೆ ಇಂಟರ್ನೆಟ್‌ಗೆ ಸೂಕ್ತ',
        notesTitle: 'ಹಗುರವಾದ ಪುನರಾವರ್ತನೆ ಟಿಪ್ಪಣಿಗಳು ಮತ್ತು ಸೂತ್ರ ಕಾರ್ಡ್‌ಗಳು',
        notesDesc:
          'ನಿಧಾನಗತಿಯ ಗ್ರಾಮೀಣ ಮೊಬೈಲ್ ನೆಟ್‌ವರ್ಕ್‌ಗಳಲ್ಲಿಯೂ ವೇಗವಾಗಿ ಲೋಡ್ ಆಗುವ ಸರಳ ಪಠ್ಯ ಸಾರಾಂಶಗಳು.',
        bandwidthNote: 'ಪಠ್ಯ-ಆಧಾರಿತ \u00B7 ~12 KB',
        downloadPdfBtn: 'ಆಫ್‌ಲೈನ್ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ',
        downloadSubjectPdfShort: 'ವಿಷಯದ PDF ಡೌನ್‌ಲೋಡ್',
        formatPdfDownloaded: function (filename, sizeKb) {
          return (
            filename +
            ' (' +
            sizeKb +
            ' KB) ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ \u2014 ಆಫ್‌ಲೈನ್ ಓದಿಗೆ ಸಿದ್ಧವಾಗಿದೆ.'
          );
        },
        readQuickNotes: 'ತ್ವರಿತ ಟಿಪ್ಪಣಿಗಳನ್ನು ಓದಿ',
        closeNotes: 'ಟಿಪ್ಪಣಿ ಮುಚ್ಚಿ',
        quizModalMeta: 'ಅಧ್ಯಾಯ ಅಭ್ಯಾಸ ರಸಪ್ರಶ್ನೆ \u00B7 5 ಪ್ರಶ್ನೆಗಳು',
        quizSubtitle:
          'ಪ್ರತಿ ಪ್ರಶ್ನೆಗೆ 30 ಸೆಕೆಂಡುಗಳ ಸಮಯವಿದೆ. ಉತ್ತರವನ್ನು ಆಯ್ಕೆಮಾಡಿ ಮುಂದುವರಿಯಿರಿ ಮತ್ತು ಕೊನೆಯಲ್ಲಿ ಅಂಕ ಹಾಗೂ ವಿವರಣೆ ನೋಡಿ.',
        quizTimeLeftLabel: 'ಉಳಿದ ಸಮಯ:',
        formatQuestionCounter: function (current, total) {
          return 'ಪ್ರಶ್ನೆ ' + current + ' / ' + total;
        },
        nextQuestionBtn: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ',
        selectAnswerAlert: 'ಮುಂದಿನ ಪ್ರಶ್ನೆಗೆ ಹೋಗುವ ಮೊದಲು ದಯವಿಟ್ಟು ಒಂದು ಉತ್ತರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
        timedOutTag: 'ಸಮಯ ಮುಗಿದಿದೆ \u2014 ಉತ್ತರಿಸಿಲ್ಲ',
        submitQuiz: 'ರಸಪ್ರಶ್ನೆ ಸಲ್ಲಿಸಿ',
        retryQuiz: 'ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ',
        closeBtn: 'ಮುಚ್ಚಿ',
        correctTag: 'ಸರಿ',
        wrongTag: 'ತಪ್ಪು',
        unansweredAlert: function (count) {
          return 'ಸಲ್ಲಿಸುವ ಮೊದಲು ಎಲ್ಲಾ 5 ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸಿ (' + count + ' ಬಾಕಿ ಇವೆ).';
        },
        quizScoreTitle: function (score, total, percent) {
          return 'ನಿಮ್ಮ ಅಂಕ: ' + score + ' / ' + total + ' (' + percent + '%)';
        },
        quizGreatMsg: 'ಅತ್ಯುತ್ತಮ! ಕೆಳಗಿನ ವಿವರಣೆಗಳನ್ನು ಓದಿ ಅಥವಾ ಇನ್ನೊಂದು ವಿಷಯವನ್ನು ಪ್ರಯತ್ನಿಸಿ.',
        quizKeepGoingMsg: 'ಉತ್ತಮ ಪ್ರಯತ್ನ! ಕೆಳಗಿನ ಸರಿ ಉತ್ತರ ಮತ್ತು ವಿವರಣೆಗಳನ್ನು ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      },
    };

    /* ----------------------------------------------------------------------
       2. CURRICULUM VIDEO LESSON CATALOG (Classes 6-10 x 5 Subjects)
       Uses real educational YouTube embed URLs loaded lazily inside the page
       ---------------------------------------------------------------------- */
    var CLASS_TOPICS = {
      '6': {
        Mathematics: [
          {
            enTitle: 'Whole Numbers & Place Value Foundations',
            knTitle: 'ಪೂರ್ಣ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಸ್ಥಾನಬೆಲೆ ಮೂಲಭೂತಗಳು',
            enDesc: 'Understand Indian & international place value systems with easy everyday examples.',
            knDesc: 'ದೈನಂದಿನ ಉದಾಹರಣೆಗಳೊಂದಿಗೆ ಭಾರತೀಯ ಮತ್ತು ಅಂತರರಾಷ್ಟ್ರೀಯ ಸ್ಥಾನಬೆಲೆ ಪದ್ಧತಿಯನ್ನು ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/NybHckSEQBI?rel=0',
          },
          {
            enTitle: 'Fractions & Decimals in Daily Life',
            knTitle: 'ದೈನಂದಿನ ಜೀವನದಲ್ಲಿ ಭಿನ್ನರಾಶಿಗಳು ಮತ್ತು ದಶಮಾಂಶಗಳು',
            enDesc: 'Visualize halves, quarters, and tenths using market weights and measuring cups.',
            knDesc: 'ಮಾರುಕಟ್ಟೆ ತೂಕ ಮತ್ತು ಅಳತೆಗಳ ಮೂಲಕ ಭಿನ್ನರಾಶಿಗಳನ್ನು ಸುಲಭವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/52ZlXsFJULI?rel=0',
          },
          {
            enTitle: 'Basic Geometrical Ideas: Lines & Angles',
            knTitle: 'ಮೂಲಭೂತ ರೇಖಾಗಣಿತ: ರೇಖೆಗಳು ಮತ್ತು ಕೋನಗಳು',
            enDesc: 'Identify points, line segments, rays, and acute, right, and obtuse angles.',
            knDesc: 'ಬಿಂದುಗಳು, ರೇಖಾಖಂಡಗಳು, ಕಿರಣಗಳು ಮತ್ತು ವಿವಿಧ ಕೋನಗಳನ್ನು ಗುರುತಿಸಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/302eJ3TzJQU?rel=0',
          },
          {
            enTitle: 'Ratio & Proportion Made Simple',
            knTitle: 'ಅನುಪಾತ ಮತ್ತು ಸಮಾನುಪಾತ ಸರಳ ವಿವರಣೆ',
            enDesc: 'Compare quantities cleanly and solve unitary method word problems.',
            knDesc: 'ಪ್ರಮಾಣಗಳನ್ನು ಹೋಲಿಸಿ ಏಕಮಾನ ವಿಧಾನದ ಲೆಕ್ಕಗಳನ್ನು ಸುಲಭವಾಗಿ ಬಿಡಿಸಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/kpCJyQ2usJ4?rel=0',
          },
        ],
        Science: [
          {
            enTitle: 'Food Components & Balanced Nutrition',
            knTitle: 'ಆಹಾರದ ಘಟಕಗಳು ಮತ್ತು ಸಮತೋಲಿತ ಪೋಷಣೆ',
            enDesc: 'Learn how carbohydrates, proteins, vitamins, and minerals keep rural learners healthy.',
            knDesc: 'ಕಾರ್ಬೋಹೈಡ್ರೇಟ್, ಪ್ರೋಟೀನ್ ಮತ್ತು ವಿಟಮಿನ್‌ಗಳು ದೇಹಕ್ಕೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತವೆ ಎಂದು ತಿಳಿಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/UPBMG5EYydo?rel=0',
          },
          {
            enTitle: 'Getting to Know Plants: Roots & Leaves',
            knTitle: 'ಸಸ್ಯಗಳ ಪರಿಚಯ: ಬೇರುಗಳು ಮತ್ತು ಎಲೆಗಳು',
            enDesc: 'Explore taproots, fibrous roots, leaf venation, and how plants make food.',
            knDesc: 'ತಾಯಿಬೇರು, ತಂತುಬೇರು ಮತ್ತು ಎಲೆಗಳ ರಚನೆಯನ್ನು ಚಿತ್ರಗಳೊಂದಿಗೆ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8?rel=0',
          },
          {
            enTitle: 'Electricity & Simple Bulb Circuits',
            knTitle: 'ವಿದ್ಯುತ್ ಮತ್ತು ಸರಳ ವಿದ್ಯುತ್ ಮಂಡಲಗಳು',
            enDesc: 'Discover how cells, switches, conductors, and insulators complete a circuit.',
            knDesc: 'ವಿದ್ಯುತ್ ಕೋಶ, ಸ್ವಿಚ್, ವಾಹಕ ಮತ್ತು ಅವಾಹಕಗಳ ಕಾರ್ಯವನ್ನು ಕಲಿಯಿರಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/mc979OhitAg?rel=0',
          },
          {
            enTitle: 'Water Cycle & Saving Rainwater',
            knTitle: 'ಜಲಚಕ್ರ ಮತ್ತು ಮಳೆನೀರು ಕೊಯ್ಲು',
            enDesc: 'Follow evaporation, condensation, clouds, and groundwater recharge.',
            knDesc: 'ಆವೀಕರಣ, ಸಾಂದ್ರೀಕರಣ ಮತ್ತು ಅಂತರ್ಜಲ ಮರುಪೂರಣದ ಹಂತಗಳನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '8 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
        ],
        'Social Studies': [
          {
            enTitle: 'The Earth in Our Solar System',
            knTitle: 'ಸೌರವ್ಯೂಹದಲ್ಲಿ ನಮ್ಮ ಭೂಮಿ',
            enDesc: 'Explore planets, moons, orbits, and why Earth supports life.',
            knDesc: 'ಗ್ರಹಗಳು, ಉಪಗ್ರಹಗಳು ಮತ್ತು ಭೂಮಿಯಲ್ಲಿ ಜೀವನ ಸಾಧ್ಯವಾಗಿರುವ ಕಾರಣಗಳನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
          {
            enTitle: 'Indus Valley & Earliest Indian Cities',
            knTitle: 'ಸಿಂಧೂ ಕಣಿವೆ ಮತ್ತು ಪ್ರಾಚೀನ ನಗರಗಳು',
            enDesc: 'Study planned streets, drainage systems, and trade in Harappa and Mohenjo-daro.',
            knDesc: 'ಹರಪ್ಪ ಮತ್ತು ಮೊಹೆಂಜೊದಾರೊ ನಗರ ಯೋಜನೆ ಮತ್ತು ವ್ಯಾಪಾರವನ್ನು ಅಧ್ಯಯನ ಮಾಡಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Understanding Village Gram Panchayat',
            knTitle: 'ಗ್ರಾಮ ಪಂಚಾಯತ್ ವ್ಯವಸ್ಥೆಯ ಪರಿಚಯ',
            enDesc: 'See how Gram Sabha meetings plan clean water, roads, and rural schools.',
            knDesc: 'ಗ್ರಾಮ ಸಭೆ ಮತ್ತು ಪಂಚಾಯತ್ ಗ್ರಾಮೀಣ ಅಭಿವೃದ್ಧಿಯನ್ನು ಹೇಗೆ ನಡೆಸುತ್ತವೆ ಎಂದು ಕಲಿಯಿರಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Reading Maps, Directions & Symbols',
            knTitle: 'ನಕ್ಷೆಗಳು, ದಿಕ್ಕುಗಳು ಮತ್ತು ಚಿಹ್ನೆಗಳನ್ನು ಓದುವುದು',
            enDesc: 'Master scale, compass directions, and physical vs. political maps.',
            knDesc: 'ನಕ್ಷೆಯ ಅಳತೆ, ದಿಕ್ಕುಗಳು ಮತ್ತು ಭೌಗೋಳಿಕ ಚಿಹ್ನೆಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
        English: [
          {
            enTitle: 'Nouns, Pronouns & Everyday Sentences',
            knTitle: 'ನಾಮಪದಗಳು, ಸರ್ವನಾಮಗಳು ಮತ್ತು ದೈನಂದಿನ ವಾಕ್ಯಗಳು',
            enDesc: 'Build clear, confident sentences using people, places, and action words.',
            knDesc: 'ಸರಳ ಇಂಗ್ಲಿಷ್ ವಾಕ್ಯಗಳನ್ನು ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ರಚಿಸುವುದನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Simple Present & Past Tense Verbs',
            knTitle: 'ವರ್ತಮಾನ ಮತ್ತು ಭೂತಕಾಲದ ಕ್ರಿಯಾಪದಗಳು',
            enDesc: 'Talk about daily school routines and yesterday’s stories without confusion.',
            knDesc: 'ದೈನಂದಿನ ಚಟುವಟಿಕೆಗಳು ಮತ್ತು ಹಿಂದಿನ ಘಟನೆಗಳನ್ನು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಹೇಳುವುದು ಹೇಗೆ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Reading Comprehension & New Vocabulary',
            knTitle: 'ಓದುವ ಗ್ರಹಿಕೆ ಮತ್ತು ಹೊಸ ಶಬ್ದಕೋಶ',
            enDesc: 'Practice finding main ideas and context clues in short stories.',
            knDesc: 'ಸಣ್ಣ ಕಥೆಗಳಿಂದ ಮುಖ್ಯ ಅಂಶಗಳನ್ನು ಮತ್ತು ಹೊಸ ಪದಗಳ ಅರ್ಥವನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Writing Short Paragraphs & School Letters',
            knTitle: 'ಸಣ್ಣ ಪ್ಯಾರಾಗ್ರಾಫ್ ಮತ್ತು ಶಾಲಾ ಪತ್ರ ಲೇಖನ',
            enDesc: 'Write neat leave applications and five-sentence descriptive paragraphs.',
            knDesc: 'ರಜಾ ಅರ್ಜಿ ಮತ್ತು ಸರಳ ಇಂಗ್ಲಿಷ್ ಪ್ಯಾರಾಗ್ರಾಫ್ ಬರೆಯುವ ಕ್ರಮವನ್ನು ಕಲಿಯಿರಿ.',
            duration: '8 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
        ],
        Kannada: [
          {
            enTitle: 'Kannada Varnamale: Swaragalu & Vyanjanagalu',
            knTitle: 'ಕನ್ನಡ ವರ್ಣಮಾಲೆ: ಸ್ವರಗಳು ಮತ್ತು ವ್ಯಂಜನಗಳು',
            enDesc: 'Review Kannada vowels, consonants, and clear pronunciation for reading fluency.',
            knDesc: 'ಸ್ವರಗಳು, ವ್ಯಂಜನಗಳು ಮತ್ತು ಶುದ್ಧ ಉಚ್ಚಾರಣೆಯ ಮೂಲಭೂತ ಅಭ್ಯಾಸ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Ottakshara & Kagunita Word Building',
            knTitle: 'ಒತ್ತಕ್ಷರ ಮತ್ತು ಕಾಗುಣಿತ ಪದ ರಚನೆ',
            enDesc: 'Practice combining letters accurately for mistake-free Kannada writing.',
            knDesc: 'ತಪ್ಪಿಲ್ಲದೆ ಕನ್ನಡ ಬರೆಯಲು ಒತ್ತಕ್ಷರ ಮತ್ತು ಕಾಗುಣಿತಗಳ ಸರಳ ವಿಧಾನ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Naamapada & Kriyapada (Grammar Basics)',
            knTitle: 'ನಾಮಪದ ಮತ್ತು ಕ್ರಿಯಾಪದ (ವ್ಯಾಕರಣ ಮೂಲಭೂತಗಳು)',
            enDesc: 'Identify naming words and action words in textbook stories and poems.',
            knDesc: 'ಪಠ್ಯದ ಕಥೆ ಮತ್ತು ಪದ್ಯಗಳಲ್ಲಿ ನಾಮಪದ ಹಾಗೂ ಕ್ರಿಯಾಪದಗಳನ್ನು ಗುರುತಿಸಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Simple Story Summary & Letter Writing',
            knTitle: 'ಕಥಾ ಸಾರಾಂಶ ಮತ್ತು ಸರಳ ಪತ್ರ ಲೇಖನ',
            enDesc: 'Summarize rural folk tales and write formal letters in Kannada.',
            knDesc: 'ಜನಪದ ಕಥೆಗಳ ಸಾರಾಂಶ ಮತ್ತು ಔಪಚಾರಿಕ ಕನ್ನಡ ಪತ್ರ ಬರೆಯುವುದನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
      },
      '7': {
        Mathematics: [
          {
            enTitle: 'Integers & Number Line Operations',
            knTitle: 'ಪೂರ್ಣಾಂಕಗಳು ಮತ್ತು ಸಂಖ್ಯಾರೇಖೆಯ ಲೆಕ್ಕಗಳು',
            enDesc: 'Add, subtract, and multiply positive and negative numbers with confidence.',
            knDesc: 'ಧನ ಮತ್ತು ಋಣ ಸಂಖ್ಯೆಗಳ ಸಂಕಲನ, ವ್ಯವಕಲನ ಮತ್ತು ಗುಣಾಕಾರ ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/NybHckSEQBI?rel=0',
          },
          {
            enTitle: 'Simple Linear Equations',
            knTitle: 'ಸರಳ ರೇಖೀಯ ಸಮೀಕರಣಗಳು',
            enDesc: 'Balance equations step by step to find unknown values in puzzles.',
            knDesc: 'ಅಜ್ಞಾತ ಮೌಲ್ಯವನ್ನು ಕಂಡುಹಿಡಿಯಲು ಸರಳ ಸಮೀಕರಣಗಳನ್ನು ಬಿಡಿಸಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/kpCJyQ2usJ4?rel=0',
          },
          {
            enTitle: 'Triangles & Angle Sum Property',
            knTitle: 'ತ್ರಿಭುಜಗಳು ಮತ್ತು ಕೋನಗಳ ಮೊತ್ತದ ಗುಣಲಕ್ಷಣ',
            enDesc: 'Prove why angles in every triangle add up to 180 degrees.',
            knDesc: 'ತ್ರಿಭುಜದ ಒಳಕೋನಗಳ ಮೊತ್ತ 180 ಡಿಗ್ರಿ ಹೇಗೆ ಆಗುತ್ತದೆ ಎಂಬುದನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/302eJ3TzJQU?rel=0',
          },
          {
            enTitle: 'Percentages, Profit & Simple Interest',
            knTitle: 'ಶೇಕಡಾವಾರು, ಲಾಭ ಮತ್ತು ಸರಳ ಬಡ್ಡಿ',
            enDesc: 'Apply percentages to everyday savings, discounts, and crop sales.',
            knDesc: 'ಉಳಿತಾಯ, ರಿಯಾಯಿತಿ ಮತ್ತು ವ್ಯಾಪಾರದಲ್ಲಿ ಶೇಕಡಾವಾರು ಲೆಕ್ಕಾಚಾರ ಕಲಿಯಿರಿ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/52ZlXsFJULI?rel=0',
          },
        ],
        Science: [
          {
            enTitle: 'Nutrition in Plants & Photosynthesis',
            knTitle: 'ಸಸ್ಯಗಳಲ್ಲಿ ಪೋಷಣೆ ಮತ್ತು ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ',
            enDesc: 'See how chlorophyll captures sunlight to produce food and oxygen.',
            knDesc: 'ಪತ್ರಹರಿತ್ತು ಸೂರ್ಯನ ಬೆಳಕನ್ನು ಬಳಸಿ ಆಹಾರ ತಯಾರಿಸುವ ವಿಧಾನ ತಿಳಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/UPBMG5EYydo?rel=0',
          },
          {
            enTitle: 'Heat Transfer: Conduction & Convection',
            knTitle: 'ಉಷ್ಣ ವರ್ಗಾವಣೆ: ವಹನ ಮತ್ತು ಸಂವಹನ',
            enDesc: 'Understand sea breeze, land breeze, and why cooking pans have wooden handles.',
            knDesc: 'ಸಮುದ್ರದ ಗಾಳಿ, ಭೂಗಾಳಿ ಮತ್ತು ಉಷ್ಣ ವಾಹಕಗಳ ಉದಾಹರಣೆಗಳನ್ನು ಕಲಿಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/kKKM8Y-u7ds?rel=0',
          },
          {
            enTitle: 'Acids, Bases & Natural Indicators',
            knTitle: 'ಆಮ್ಲಗಳು, ಪ್ರತ್ಯಾಮ್ಲಗಳು ಮತ್ತು ನೈಸರ್ಗಿಕ ಸೂಚಕಗಳು',
            enDesc: 'Test lemon juice and soap water using turmeric and litmus indicators.',
            knDesc: 'ಅರಿಶಿನ ಮತ್ತು ಲಿಟ್ಮಸ್ ಬಳಸಿ ಆಮ್ಲ ಮತ್ತು ಪ್ರತ್ಯಾಮ್ಲಗಳನ್ನು ಗುರುತಿಸಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8?rel=0',
          },
          {
            enTitle: 'Electric Current & Its Magnetic Effect',
            knTitle: 'ವಿದ್ಯುತ್ ಪ್ರವಾಹ ಮತ್ತು ಅದರ ಕಾಂತೀಯ ಪರಿಣಾಮ',
            enDesc: 'Explore electromagnets, fuses, and how an electric bell rings.',
            knDesc: 'ವಿದ್ಯುತ್ ಕಾಂತ, ಫ್ಯೂಸ್ ಮತ್ತು ವಿದ್ಯುತ್ ಗಂಟೆಯ ಕಾರ್ಯವಿಧಾನ ಕಲಿಯಿರಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/mc979OhitAg?rel=0',
          },
        ],
        'Social Studies': [
          {
            enTitle: 'Our Environment & Ecosystems',
            knTitle: 'ನಮ್ಮ ಪರಿಸರ ಮತ್ತು ಪರಿಸರ ವ್ಯವಸ್ಥೆ',
            enDesc: 'Understand lithosphere, hydrosphere, atmosphere, and human interdependence.',
            knDesc: 'ಶಿಲಾಗೋಳ, ಜಲಗೋಳ ಮತ್ತು ವಾಯುಗೋಳದ ಪರಸ್ಪರ ಸಂಬಂಧವನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
          {
            enTitle: 'Medieval Indian Kingdoms & Architecture',
            knTitle: 'ಮಧ್ಯಕಾಲೀನ ಭಾರತೀಯ ಸಾಮ್ರಾಜ್ಯಗಳು ಮತ್ತು ವಾಸ್ತುಶಿಲ್ಪ',
            enDesc: 'Discover the Chalukyas, Vijayanagara Empire, and Hampi heritage.',
            knDesc: 'ಚಾಲುಕ್ಯರು, ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ ಮತ್ತು ಹಂಪಿಯ ಇತಿಹಾಸವನ್ನು ಅಧ್ಯಯನ ಮಾಡಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'How State Government Works',
            knTitle: 'ರಾಜ್ಯ ಸರ್ಕಾರ ಹೇಗೆ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತದೆ',
            enDesc: 'Learn the roles of MLAs, Chief Minister, and public healthcare services.',
            knDesc: 'ಶಾಸಕರು, ಮುಖ್ಯಮಂತ್ರಿ ಮತ್ತು ಸಾರ್ವಜನಿಕ ಸೇವೆಗಳ ಪಾತ್ರವನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Inside Our Earth: Rocks & Minerals',
            knTitle: 'ಭೂಮಿಯ ಒಳಭಾಗ: ಶಿಲೆಗಳು ಮತ್ತು ಖನಿಜಗಳು',
            enDesc: 'Compare igneous, sedimentary, and metamorphic rocks with local examples.',
            knDesc: 'ಅಗ್ನಿಶಿಲೆ, ಪದರಶಿಲೆ ಮತ್ತು ರೂಪಾಂತರ ಶಿಲೆಗಳ ವ್ಯತ್ಯಾಸವನ್ನು ಕಲಿಯಿರಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
        English: [
          {
            enTitle: 'Adjectives, Adverbs & Better Descriptions',
            knTitle: 'ಗುಣವಾಚಕಗಳು ಮತ್ತು ಕ್ರಿಯಾವಿಶೇಷಣಗಳು',
            enDesc: 'Make stories vivid using comparative adjectives and clear adverbs.',
            knDesc: 'ಕಥೆ ಮತ್ತು ವಾಕ್ಯಗಳನ್ನು ಆಕರ್ಷಕವಾಗಿ ಬರೆಯಲು ಗುಣವಾಚಕಗಳನ್ನು ಬಳಸಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Active & Passive Voice Basics',
            knTitle: 'ಕರ್ತರಿ ಮತ್ತು ಕರ್ಮಣಿ ಪ್ರಯೋಗದ ಮೂಲಭೂತಗಳು',
            enDesc: 'Transform everyday English sentences smoothly between active and passive voice.',
            knDesc: 'ಸರಳ ವಾಕ್ಯಗಳನ್ನು Active ನಿಂದ Passive voice ಗೆ ಬದಲಿಸುವ ವಿಧಾನ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Prepositions & Conjunctions in Practice',
            knTitle: 'ಉಪಸರ್ಗಗಳು ಮತ್ತು ಸಂಯೋಜಕ ಪದಗಳು',
            enDesc: 'Connect ideas using in, on, at, because, although, and while.',
            knDesc: 'ವಾಕ್ಯಗಳನ್ನು ಜೋಡಿಸುವ ಮುಖ್ಯ ಇಂಗ್ಲಿಷ್ ಪದಗಳ ಸರಿಯಾದ ಬಳಕೆ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Dialogue Writing & Spoken Confidence',
            knTitle: 'ಸಂಭಾಷಣೆ ಬರವಣಿಗೆ ಮತ್ತು ಮಾತಿನ ಆತ್ಮವಿಶ್ವಾಸ',
            enDesc: 'Practice polite school, library, and travel conversations in English.',
            knDesc: 'ಶಾಲೆ ಮತ್ತು ದೈನಂದಿನ ಸಂಭಾಷಣೆಗಳನ್ನು ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
        ],
        Kannada: [
          {
            enTitle: 'Kannada Sandhi Basics (Lopa & Agama)',
            knTitle: 'ಕನ್ನಡ ಸಂಧಿಗಳು (ಲೋಪ ಮತ್ತು ಆಗಮ ಸಂಧಿ)',
            enDesc: 'Learn how two Kannada words join naturally with clear textbook examples.',
            knDesc: 'ಲೋಪ ಸಂಧಿ ಮತ್ತು ಆಗಮ ಸಂಧಿಗಳನ್ನು ಉದಾಹರಣೆಗಳೊಂದಿಗೆ ಸುಲಭವಾಗಿ ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Vachana Sahitya & Simple Moral Lessons',
            knTitle: 'ವಚನ ಸಾಹಿತ್ಯ ಮತ್ತು ನೀತಿ ಪಾಠಗಳು',
            enDesc: 'Understand the timeless social values in Basavanna and Akka Mahadevi vachanas.',
            knDesc: 'ಬಸವಣ್ಣ ಮತ್ತು ಅಕ್ಕಮಹಾದೇವಿ ಅವರ ವಚನಗಳ ಸರಳ ಅರ್ಥವನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Tatsama & Tadbhava Word Pairs',
            knTitle: 'ತತ್ಸಮ ಮತ್ತು ತದ್ಭವ ಪದಗಳು',
            enDesc: 'Remember the most frequently tested word pairs for school exams.',
            knDesc: 'ಶಾಲಾ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಹೆಚ್ಚು ಕೇಳುವ ತತ್ಸಮ-ತದ್ಭವ ಪದಗಳ ಅಭ್ಯಾಸ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Essay Writing: Nature & Village Life',
            knTitle: 'ಪ್ರಬಂಧ ಲೇಖನ: ಪರಿಸರ ಮತ್ತು ಗ್ರಾಮೀಣ ಜೀವನ',
            enDesc: 'Organize introduction, main points, and conclusion clearly in Kannada.',
            knDesc: 'ಪೀಠಿಕೆ, ವಿಷಯ ವಿವರಣೆ ಮತ್ತು ಉಪಸಂಹಾರದೊಂದಿಗೆ ಉತ್ತಮ ಪ್ರಬಂಧ ಬರೆಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
      },
      '8': {
        Mathematics: [
          {
            enTitle: 'Rational Numbers & Properties',
            knTitle: 'ಭಾಗಲಬ್ಧ ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಗುಣಲಕ್ಷಣಗಳು',
            enDesc: 'Master closure, commutative, and distributive laws with fractions.',
            knDesc: 'ಭಾಗಲಬ್ಧ ಸಂಖ್ಯೆಗಳ ಆವೃತ ಮತ್ತು ಪರಿವರ್ತನೀಯ ನಿಯಮಗಳನ್ನು ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/52ZlXsFJULI?rel=0',
          },
          {
            enTitle: 'Algebraic Expressions & Identities',
            knTitle: 'ಬೀಜಗಣಿತೀಯ ಪದಗಳು ಮತ್ತು ನಿತ್ಯಸಮೀಕರಣಗಳು',
            enDesc: 'Expand (a + b)² and (a - b)² quickly with visual area models.',
            knDesc: '(a + b)² ಮತ್ತು (a - b)² ಸೂತ್ರಗಳನ್ನು ಚಿತ್ರಗಳ ಮೂಲಕ ಸುಲಭವಾಗಿ ನೆನಪಿಡಿ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/NybHckSEQBI?rel=0',
          },
          {
            enTitle: 'Mensuration: Area of Polygons & Cylinders',
            knTitle: 'ಕ್ಷೇತ್ರಗಣಿತ: ಬಹುಭುಜಾಕೃತಿ ಮತ್ತು ಸಿಲಿಂಡರ್ ವಿಸ್ತೀರ್ಣ',
            enDesc: 'Compute surface area and volume for water tanks and classroom boxes.',
            knDesc: 'ನೀರಿನ ಟ್ಯಾಂಕ್ ಮತ್ತು ಪೆಟ್ಟಿಗೆಗಳ ವಿಸ್ತೀರ್ಣ ಹಾಗೂ ಘನಫಲ ಕಂಡುಹಿಡಿಯಿರಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/302eJ3TzJQU?rel=0',
          },
          {
            enTitle: 'Squares, Square Roots & Pythagoras',
            knTitle: 'ವರ್ಗಗಳು, ವರ್ಗಮೂಲಗಳು ಮತ್ತು ಪೈಥಾಗೊರಸ್',
            enDesc: 'Find square roots by prime factorization and division methods.',
            knDesc: 'ಅವಿಭಾಜ್ಯ ಅಪವರ್ತನ ವಿಧಾನದಿಂದ ವರ್ಗಮೂಲ ಕಂಡುಹಿಡಿಯುವುದನ್ನು ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/AA6RfgP-AHU?rel=0',
          },
        ],
        Science: [
          {
            enTitle: 'Cell Structure & Organelles',
            knTitle: 'ಜೀವಕೋಶದ ರಚನೆ ಮತ್ತು ಅಂಗಾಂಶಗಳು',
            enDesc: 'Compare plant and animal cells, nucleus, mitochondria, and chloroplasts.',
            knDesc: 'ಸಸ್ಯ ಮತ್ತು ಪ್ರಾಣಿ ಜೀವಕೋಶಗಳ ನಡುವಿನ ವ್ಯತ್ಯಾಸಗಳನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8?rel=0',
          },
          {
            enTitle: 'Force, Friction & Atmospheric Pressure',
            knTitle: 'ಬಲ, ಘರ್ಷಣೆ ಮತ್ತು ವಾಯುಮಂಡಲದ ಒತ್ತಡ',
            enDesc: 'See how pushes, pulls, and friction work in cycling and farming tools.',
            knDesc: 'ಸೈಕಲ್ ಮತ್ತು ಕೃಷಿ ಉಪಕರಣಗಳಲ್ಲಿ ಬಲ ಹಾಗೂ ಘರ್ಷಣೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/kKKM8Y-u7ds?rel=0',
          },
          {
            enTitle: 'Crop Production & Soil Management',
            knTitle: 'ಬೆಳೆ ಉತ್ಪಾದನೆ ಮತ್ತು ಮಣ್ಣಿನ ನಿರ್ವಹಣೆ',
            enDesc: 'Study kharif vs. rabi crops, drip irrigation, and organic manure.',
            knDesc: 'ಖಾರಿಫ್ ಮತ್ತು ರಬಿ ಬೆಳೆಗಳು, ಹನಿ ನೀರಾವರಿ ಮತ್ತು ಸಾವಯವ ಗೊಬ್ಬರದ ಮಹತ್ವ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/UPBMG5EYydo?rel=0',
          },
          {
            enTitle: 'Chemical Effects of Electric Current',
            knTitle: 'ವಿದ್ಯುತ್ ಪ್ರವಾಹದ ರಾಸಾಯನಿಕ ಪರಿಣಾಮಗಳು',
            enDesc: 'Learn electroplating and why salt water conducts electricity safely in labs.',
            knDesc: 'ವಿದ್ಯುತ್ ಲೇಪನ ಮತ್ತು ದ್ರಾವಣಗಳಲ್ಲಿ ವಿದ್ಯುತ್ ವಹನವನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/mc979OhitAg?rel=0',
          },
        ],
        'Social Studies': [
          {
            enTitle: 'Natural Resources: Land, Soil & Water',
            knTitle: 'ನೈಸರ್ಗಿಕ ಸಂಪನ್ಮೂಲಗಳು: ಭೂಮಿ, ಮಣ್ಣು ಮತ್ತು ನೀರು',
            enDesc: 'Explore soil conservation, terrace farming, and sustainable water harvesting.',
            knDesc: 'ಮಣ್ಣಿನ ಸಂರಕ್ಷಣೆ ಮತ್ತು ಸುಸ್ಥಿರ ನೀರಿನ ಬಳಕೆಯ ವಿಧಾನಗಳನ್ನು ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
          {
            enTitle: 'The Indian Constitution & Fundamental Rights',
            knTitle: 'ಭಾರತದ ಸಂವಿಧಾನ ಮತ್ತು ಮೂಲಭೂತ ಹಕ್ಕುಗಳು',
            enDesc: 'Understand equality, right to education, and democratic values.',
            knDesc: 'ಸಮಾನತೆ, ಶಿಕ್ಷಣದ ಹಕ್ಕು ಮತ್ತು ಪ್ರಜಾಪ್ರಭುತ್ವದ ಮೌಲ್ಯಗಳನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Indian Freedom Movement Highlights',
            knTitle: 'ಭಾರತದ ಸ್ವಾತಂತ್ರ್ಯ ಚಳವಳಿಯ ಪ್ರಮುಖ ಘಟ್ಟಗಳು',
            enDesc: 'Trace key events from 1857 to 1947 including Karnataka’s freedom fighters.',
            knDesc: '1857 ರಿಂದ 1947 ರವರೆಗಿನ ಸ್ವಾತಂತ್ರ್ಯ ಹೋರಾಟ ಮತ್ತು ಕರ್ನಾಟಕದ ಕೊಡುಗೆ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Agriculture & Rural Industries in India',
            knTitle: 'ಭಾರತದಲ್ಲಿ ಕೃಷಿ ಮತ್ತು ಗ್ರಾಮೀಣ ಕೈಗಾರಿಕೆಗಳು',
            enDesc: 'Compare food crops, cash crops, and cottage industries.',
            knDesc: 'ಆಹಾರ ಬೆಳೆಗಳು, ವಾಣಿಜ್ಯ ಬೆಳೆಗಳು ಮತ್ತು ಗುಡಿ ಕೈಗಾರಿಕೆಗಳ ಪರಿಚಯ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
        English: [
          {
            enTitle: 'Direct & Indirect Speech Made Easy',
            knTitle: 'ಪ್ರತ್ಯಕ್ಷ ಮತ್ತು ಪರೋಕ್ಷ ಕಥನ ಸರಳ ವಿಧಾನ',
            enDesc: 'Convert quoted conversations into reported speech accurately.',
            knDesc: 'Direct speech ವಾಕ್ಯಗಳನ್ನು Indirect speech ಆಗಿ ಬದಲಿಸುವ ನಿಯಮಗಳು.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Modals: Can, Should, Must & Might',
            knTitle: 'ಸಹಾಯಕ ಕ್ರಿಯಾಪದಗಳು (Modals) ಬಳಕೆ',
            enDesc: 'Express ability, polite requests, and advice naturally.',
            knDesc: 'ವಿನಂತಿ, ಸಲಹೆ ಮತ್ತು ಸಾಮರ್ಥ್ಯವನ್ನು ಸೂಚಿಸುವ ಇಂಗ್ಲಿಷ್ ಪದಗಳ ಅಭ್ಯಾಸ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Clauses & Complex Sentence Building',
            knTitle: 'ಉಪವಾಕ್ಯಗಳು ಮತ್ತು ಸಂಕೀರ್ಣ ವಾಕ್ಯ ರಚನೆ',
            enDesc: 'Combine short sentences cleanly for stronger exam essays.',
            knDesc: 'ಪರೀಕ್ಷಾ ಪ್ರಬಂಧಗಳಿಗೆ ಉತ್ತಮ ವಾಕ್ಯಗಳನ್ನು ಜೋಡಿಸುವ ಕಲೆ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Notice & Formal Letter Writing Format',
            knTitle: 'ಸೂಚನಾ ಪತ್ರ ಮತ್ತು ಔಪಚಾರಿಕ ಪತ್ರ ಲೇಖನ',
            enDesc: 'Follow exact school-exam layouts for full marks in writing tasks.',
            knDesc: 'ಶಾಲಾ ಪರೀಕ್ಷೆಯಲ್ಲಿ ಪೂರ್ಣ ಅಂಕ ಪಡೆಯಲು ಪತ್ರ ಲೇಖನದ ಸರಿಯಾದ ಕ್ರಮ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
        ],
        Kannada: [
          {
            enTitle: 'Samasa Types (Tatpurusha & Karmadharaya)',
            knTitle: 'ಸಮಾಸಗಳ ವಿಧಗಳು (ತತ್ಪುರುಷ ಮತ್ತು ಕರ್ಮಧಾರಯ)',
            enDesc: 'Break compound Kannada words cleanly and identify samasa types.',
            knDesc: 'ವಿಗ್ರಹವಾಕ್ಯ ರಚಿಸಿ ಸಮಾಸದ ವಿಧಗಳನ್ನು ಸುಲಭವಾಗಿ ಗುರುತಿಸುವುದು.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Vibhakti Pratyayagalu (Case Endings)',
            knTitle: 'ವಿಭಕ್ತಿ ಪ್ರತ್ಯಯಗಳ ಸರಳ ಕೋಷ್ಟಕ',
            enDesc: 'Master all seven Kannada vibhaktis with easy memory cues.',
            knDesc: 'ಏಳು ವಿಭಕ್ತಿ ಪ್ರತ್ಯಯಗಳನ್ನು ಉದಾಹರಣೆಗಳೊಂದಿಗೆ ಸುಲಭವಾಗಿ ನೆನಪಿಡಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Kannada Prose & Poetry Appreciation',
            knTitle: 'ಕನ್ನಡ ಗದ್ಯ ಮತ್ತು ಪದ್ಯ ಭಾವಾರ್ಥ',
            enDesc: 'Write clear context explanations (ಸಂದರ್ಭ ಸಹಿತ ಸ್ವಾರಸ್ಯ) for exams.',
            knDesc: 'ಪರೀಕ್ಷೆಯಲ್ಲಿ ಸಂದರ್ಭ ಸಹಿತ ಸ್ವಾರಸ್ಯ ಬರೆಯುವ ಸರಳ ವಿಧಾನ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Proverbs (Gadematugalu) Expansion',
            knTitle: 'ಗಾದೆಮಾತುಗಳ ವಿಸ್ತರಣೆ',
            enDesc: 'Explain popular Kannada proverbs with real-life rural examples.',
            knDesc: 'ಜನಪ್ರಿಯ ಕನ್ನಡ ಗಾದೆಮಾತುಗಳನ್ನು ಉದಾಹರಣೆ ಸಹಿತ ವಿವರಿಸುವುದು.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
      },
      '9': {
        Mathematics: [
          {
            enTitle: 'Number Systems: Irrational & Real Numbers',
            knTitle: 'ಸಂಖ್ಯಾ ಪದ್ಧತಿ: ಅಭಾಗಲಬ್ಧ ಮತ್ತು ವಾಸ್ತವ ಸಂಖ್ಯೆಗಳು',
            enDesc: 'Locate √2 on the number line and simplify laws of exponents.',
            knDesc: 'ಸಂಖ್ಯಾರೇಖೆಯಲ್ಲಿ √2 ಗುರುತಿಸುವುದು ಮತ್ತು ಘಾತಾಂಕ ನಿಯಮಗಳ ಅಭ್ಯಾಸ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/NybHckSEQBI?rel=0',
          },
          {
            enTitle: 'Polynomials & Remainder Theorem',
            knTitle: 'ಬಹುಪದೋಕ್ತಿಗಳು ಮತ್ತು ಶೇಷ ಪ್ರಮೇಯ',
            enDesc: 'Factorize quadratic polynomials and verify zeros step by step.',
            knDesc: 'ವರ್ಗ ಬಹುಪದೋಕ್ತಿಗಳ ಅಪವರ್ತನ ಮತ್ತು ಶೂನ್ಯತೆಗಳನ್ನು ಕಂಡುಹಿಡಿಯಿರಿ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/kpCJyQ2usJ4?rel=0',
          },
          {
            enTitle: 'Coordinate Geometry & Plotting Graphs',
            knTitle: 'ನಿರ್ದೇಶಾಂಕ ರೇಖಾಗಣಿತ ಮತ್ತು ನಕ್ಷೆ ರಚನೆ',
            enDesc: 'Read quadrants, x-axis, y-axis, and plot ordered pairs accurately.',
            knDesc: 'ಚತುರ್ಥಕಗಳು ಮತ್ತು (x, y) ಬಿಂದುಗಳನ್ನು ಗ್ರಾಫ್‌ನಲ್ಲಿ ಗುರುತಿಸುವುದು.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?rel=0',
          },
          {
            enTitle: 'Triangles Congruence & Heron’s Formula',
            knTitle: 'ತ್ರಿಭುಜಗಳ ಸರ್ವಸಮತೆ ಮತ್ತು ಹೆರಾನ್ ಸೂತ್ರ',
            enDesc: 'Apply SSS, SAS, ASA criteria and calculate triangle area from 3 sides.',
            knDesc: 'ತ್ರಿಭುಜದ ಮೂರು ಬಾಹುಗಳಿಂದ ವಿಸ್ತೀರ್ಣ ಕಂಡುಹಿಡಿಯುವ ಹೆರಾನ್ ಸೂತ್ರ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/302eJ3TzJQU?rel=0',
          },
        ],
        Science: [
          {
            enTitle: 'Laws of Motion & Inertia',
            knTitle: 'ಚಲನೆಯ ನಿಯಮಗಳು ಮತ್ತು ಜಡತ್ವ',
            enDesc: 'Master Newton’s three laws and momentum with clear visual experiments.',
            knDesc: 'ನ್ಯೂಟನ್‌ನ ಮೂರು ಚಲನೆಯ ನಿಯಮಗಳನ್ನು ಉದಾಹರಣೆಗಳೊಂದಿಗೆ ಕಲಿಯಿರಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/kKKM8Y-u7ds?rel=0',
          },
          {
            enTitle: 'The Fundamental Unit of Life: Cells',
            knTitle: 'ಜೀವದ ಮೂಲ ಘಟಕ: ಜೀವಕೋಶ',
            enDesc: 'Study plasma membrane, osmosis, Golgi apparatus, and cell division.',
            knDesc: 'ಕೋಶಪೊರೆ, ಅಭಿಸರಣೆ ಮತ್ತು ಜೀವಕೋಶದ ಅಂಗಗಳ ಕಾರ್ಯವನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8?rel=0',
          },
          {
            enTitle: 'Work, Energy & Conservation Principle',
            knTitle: 'ಕೆಲಸ, ಶಕ್ತಿ ಮತ್ತು ಶಕ್ತಿ ಸಂರಕ್ಷಣಾ ನಿಯಮ',
            enDesc: 'Distinguish kinetic and potential energy and solve formula numericals.',
            knDesc: 'ಚಲನ ಶಕ್ತಿ ಮತ್ತು ಪ್ರಚ್ಛನ್ನ ಶಕ್ತಿಯ ಸೂತ್ರಗಳು ಹಾಗೂ ಲೆಕ್ಕಗಳು.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/mc979OhitAg?rel=0',
          },
          {
            enTitle: 'Natural Biogeochemical Cycles',
            knTitle: 'ನೈಸರ್ಗಿಕ ಜೈವಿಕ-ಭೂರಾಸಾಯನಿಕ ಚಕ್ರಗಳು',
            enDesc: 'Follow water, carbon, nitrogen, and oxygen cycles in nature.',
            knDesc: 'ಪ್ರಕೃತಿಯಲ್ಲಿ ಜಲ, ಕಾರ್ಬನ್ ಮತ್ತು ಆಮ್ಲಜನಕ ಚಕ್ರಗಳ ಮಹತ್ವ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
        ],
        'Social Studies': [
          {
            enTitle: 'Physical Features of India & Karnataka',
            knTitle: 'ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕದ ಭೌಗೋಳಿಕ ಲಕ್ಷಣಗಳು',
            enDesc: 'Study Western Ghats, Deccan Plateau, coastal plains, and major rivers.',
            knDesc: 'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳು, ದಖನ್ ಪ್ರಸ್ಥಭೂಮಿ ಮತ್ತು ಪ್ರಮುಖ ನದಿಗಳ ಅಧ್ಯಯನ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
          {
            enTitle: 'Democracy, Elections & Citizen Rights',
            knTitle: 'ಪ್ರಜಾಪ್ರಭುತ್ವ, ಚುನಾವಣೆ ಮತ್ತು ನಾಗರಿಕ ಹಕ್ಕುಗಳು',
            enDesc: 'Understand free elections, Election Commission, and parliamentary democracy.',
            knDesc: 'ಚುನಾವಣಾ ಆಯೋಗ ಮತ್ತು ಸಂಸದೀಯ ಪ್ರಜಾಪ್ರಭುತ್ವದ ಕಾರ್ಯವಿಧಾನ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Modern World Revolutions & Ideas',
            knTitle: 'ಆಧುನಿಕ ಜಗತ್ತಿನ ಕ್ರಾಂತಿಗಳು ಮತ್ತು ವಿಚಾರಗಳು',
            enDesc: 'See how liberty, equality, and fraternity shaped modern constitutions.',
            knDesc: 'ಸ್ವಾತಂತ್ರ್ಯ, ಸಮಾನತೆ ಮತ್ತು ಭ್ರಾತೃತ್ವದ ವಿಚಾರಗಳು ಸಂವಿಧಾನಗಳಿಗೆ ನೀಡಿದ ಸ್ಫೂರ್ತಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Rural Economy, Farming & Self-Help Groups',
            knTitle: 'ಗ್ರಾಮೀಣ ಆರ್ಥಿಕತೆ ಮತ್ತು ಸ್ವಸಹಾಯ ಸಂಘಗಳು',
            enDesc: 'Explore sectors of the economy, credit, and rural livelihoods.',
            knDesc: 'ಕೃಷಿ, ಸಾಲ ವ್ಯವಸ್ಥೆ ಮತ್ತು ಗ್ರಾಮೀಣ ಜೀವನೋಪಾಯದ ಪರಿಚಯ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
        ],
        English: [
          {
            enTitle: 'Tenses Mastery for High School Exams',
            knTitle: 'ಪ್ರೌಢಶಾಲಾ ಪರೀಕ್ಷೆಗಳಿಗೆ ಕಾಲಗಳ (Tenses) ಪೂರ್ಣ ಅಭ್ಯಾಸ',
            enDesc: 'Use perfect and continuous tenses accurately in grammar exercises.',
            knDesc: 'ವ್ಯಾಕರಣ ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಎಲ್ಲಾ ಕಾಲಗಳನ್ನು ಸರಿಯಾಗಿ ಬಳಸುವ ವಿಧಾನ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Reading Unseen Passages Effectively',
            knTitle: 'ಅಪರಿಚಿತ ಗದ್ಯಭಾಗದ ಪ್ರಶ್ನೋತ್ತರ ತಂತ್ರಗಳು',
            enDesc: 'Skim, scan, and answer inference questions quickly in exams.',
            knDesc: 'ಪರೀಕ್ಷೆಯಲ್ಲಿ ಗದ್ಯಭಾಗವನ್ನು ವೇಗವಾಗಿ ಓದಿ ಸರಿ ಉತ್ತರ ಬರೆಯುವ ಕಲೆ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Figures of Speech in Poetry',
            knTitle: 'ಕವಿತೆಗಳಲ್ಲಿ ಅಲಂಕಾರಗಳು (Figures of Speech)',
            enDesc: 'Recognize simile, metaphor, personification, and alliteration.',
            knDesc: 'ಉಪಮೆ, ರೂಪಕ ಮತ್ತು ಅನುಪ್ರಾಸಗಳನ್ನು ಇಂಗ್ಲಿಷ್ ಪದ್ಯಗಳಲ್ಲಿ ಗುರುತಿಸಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Essay & Profile Writing Skills',
            knTitle: 'ಪ್ರಬಂಧ ಮತ್ತು ವ್ಯಕ್ತಿಚಿತ್ರಣ ಬರವಣಿಗೆ',
            enDesc: 'Turn short biographical hints into a fluent English paragraph.',
            knDesc: 'ಕೊಟ್ಟಿರುವ ಸುಳಿವುಗಳಿಂದ ಸುಂದರ ವ್ಯಕ್ತಿಚಿತ್ರಣ ಬರೆಯುವ ಅಭ್ಯಾಸ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
        ],
        Kannada: [
          {
            enTitle: 'Alankara: Upama & Rupaka Basics',
            knTitle: 'ಅಲಂಕಾರಗಳು: ಉಪಮಾಲಂಕಾರ ಮತ್ತು ರೂಪಕಾಲಂಕಾರ',
            enDesc: 'Identify lakshana, upameya, and upamana clearly for board prep.',
            knDesc: 'ಉಪಮೇಯ, ಉಪಮಾನ ಮತ್ತು ಲಕ್ಷಣಗಳೊಂದಿಗೆ ಅಲಂಕಾರ ವಿವರಣೆ ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Chandassu: Prastara & Gana Division',
            knTitle: 'ಛಂದಸ್ಸು: ಪ್ರಸ್ತಾರ ಮತ್ತು ಗಣ ವಿಭಾಗ',
            enDesc: 'Mark laghu and guru syllables accurately in Kannada poetry lines.',
            knDesc: 'ಲಘು ಮತ್ತು ಗುರು ಚಿಹ್ನೆಗಳನ್ನು ಹಾಕಿ ಗಣ ವಿಭಾಗ ಮಾಡುವ ಸರಳ ಕ್ರಮ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Sanskrit & Kannada Sandhi Revision',
            knTitle: 'ಸಂಸ್ಕೃತ ಮತ್ತು ಕನ್ನಡ ಸಂಧಿಗಳ ಪುನರಾವರ್ತನೆ',
            enDesc: 'Compare Savarna Deergha, Guna, and Kannada sandhis side by side.',
            knDesc: 'ಸವರ್ಣದೀರ್ಘ, ಗುಣ ಮತ್ತು ಕನ್ನಡ ಸಂಧಿಗಳ ವ್ಯತ್ಯಾಸವನ್ನು ನೆನಪಿಡಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Formal Applications & Report Writing',
            knTitle: 'ವ್ಯವಹಾರಿಕ ಪತ್ರ ಮತ್ತು ವರದಿ ಲೇಖನ',
            enDesc: 'Draft neat letters to Gram Panchayat officers and school principals.',
            knDesc: 'ಅಧಿಕಾರಿಗಳಿಗೆ ಮತ್ತು ಮುಖ್ಯೋಪಾಧ್ಯಾಯರಿಗೆ ಶುದ್ಧ ಕನ್ನಡದಲ್ಲಿ ಪತ್ರ ಬರೆಯಿರಿ.',
            duration: '9 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
      },
      '10': {
        Mathematics: [
          {
            enTitle: 'Quadratic Equations & Formula Method',
            knTitle: 'ವರ್ಗ ಸಮೀಕರಣಗಳು ಮತ್ತು ಸೂತ್ರ ವಿಧಾನ',
            enDesc: 'Solve board-exam quadratic equations using factorization and quadratic formula.',
            knDesc: 'ಅಪವರ್ತನ ಮತ್ತು ವರ್ಗ ಸೂತ್ರ ಬಳಸಿ SSLC ವರ್ಗ ಸಮೀಕರಣಗಳನ್ನು ಬಿಡಿಸಿ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/NybHckSEQBI?rel=0',
          },
          {
            enTitle: 'Triangles & Pythagoras Theorem Proof',
            knTitle: 'ತ್ರಿಭುಜಗಳು ಮತ್ತು ಪೈಥಾಗೊರಸ್ ಪ್ರಮೇಯ ಸಾಧನೆ',
            enDesc: 'Master the 4-mark SSLC theorem proof with clean diagram steps.',
            knDesc: 'SSLC ಪರೀಕ್ಷೆಯ ಪ್ರಮುಖ 4 ಅಂಕದ ಪ್ರಮೇಯವನ್ನು ಹಂತ ಹಂತವಾಗಿ ಕಲಿಯಿರಿ.',
            duration: '14 min',
            videoUrl: 'https://www.youtube.com/embed/AA6RfgP-AHU?rel=0',
          },
          {
            enTitle: 'Introduction to Trigonometry Ratios',
            knTitle: 'ತ್ರಿಕೋನಮಿತಿ ಪ್ರಸ್ತಾವನೆ ಮತ್ತು ಅನುಪಾತಗಳು',
            enDesc: 'Remember sin, cos, tan values for 0°, 30°, 45°, 60°, and 90° effortlessly.',
            knDesc: 'sin, cos, tan ಕೋಷ್ಟಕ ಮತ್ತು ತ್ರಿಕೋನಮಿತಿ ನಿತ್ಯಸಮೀಕರಣಗಳ ಸರಳ ತಂತ್ರ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/302eJ3TzJQU?rel=0',
          },
          {
            enTitle: 'Statistics: Mean, Median & Mode',
            knTitle: 'ಸಂಖ್ಯಾಶಾಸ್ತ್ರ: ಸರಾಸರಿ, ಮಧ್ಯಾಂಕ ಮತ್ತು ಬಹುಲಕ',
            enDesc: 'Calculate grouped data mean and median accurately for guaranteed marks.',
            knDesc: 'ವರ್ಗೀಕೃತ ದತ್ತಾಂಶಗಳ ಸರಾಸರಿ ಮತ್ತು ಮಧ್ಯಾಂಕವನ್ನು ಸುಲಭವಾಗಿ ಲೆಕ್ಕಹಾಕಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/fNk_zzaMoSs?rel=0',
          },
        ],
        Science: [
          {
            enTitle: 'Electricity: Ohm’s Law & Resistors',
            knTitle: 'ವಿದ್ಯುಚ್ಛಕ್ತಿ: ಓಮನ ನಿಯಮ ಮತ್ತು ರೋಧಕಗಳು',
            enDesc: 'Solve series & parallel resistance problems and electric power formulas.',
            knDesc: 'ಸರಣಿ ಮತ್ತು ಸಮಾಂತರ ಜೋಡಣೆ ಹಾಗೂ ಓಮನ ನಿಯಮದ ಲೆಕ್ಕಗಳನ್ನು ಬಿಡಿಸಿ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/mc979OhitAg?rel=0',
          },
          {
            enTitle: 'Life Processes: Photosynthesis & Respiration',
            knTitle: 'ಜೀವ ಕ್ರಿಯೆಗಳು: ಪೋಷಣೆ ಮತ್ತು ಉಸಿರಾಟ',
            enDesc: 'Revise human digestive system, heart circulation, and nephron diagrams.',
            knDesc: 'ಮಾನವ ಜೀರ್ಣಾಂಗ, ಹೃದಯ ಮತ್ತು ನೆಫ್ರಾನ್ ಚಿತ್ರಗಳ ಪರೀಕ್ಷಾ ಪುನರಾವರ್ತನೆ.',
            duration: '14 min',
            videoUrl: 'https://www.youtube.com/embed/UPBMG5EYydo?rel=0',
          },
          {
            enTitle: 'Chemical Reactions & Balancing Equations',
            knTitle: 'ರಾಸಾಯನಿಕ ಕ್ರಿಯೆಗಳು ಮತ್ತು ಸಮೀಕರಣ ಸರಿದೂಗಿಸುವಿಕೆ',
            enDesc: 'Identify combination, decomposition, displacement, and redox reactions.',
            knDesc: 'ಸಂಯೋಗ, ವಿಭಜನೆ ಮತ್ತು ಸ್ಥಾನಪಲ್ಲಟ ರಾಸಾಯನಿಕ ಕ್ರಿಯೆಗಳನ್ನು ಗುರುತಿಸಿ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/URUJD5NEXC8?rel=0',
          },
          {
            enTitle: 'Sources of Energy: Solar & Wind Power',
            knTitle: 'ಶಕ್ತಿಯ ಆಕರಗಳು: ಸೌರಶಕ್ತಿ ಮತ್ತು ಪವನಶಕ್ತಿ',
            enDesc: 'Compare renewable and non-renewable energy sources for rural India.',
            knDesc: 'ನವೀಕರಿಸಬಹುದಾದ ಸೌರಶಕ್ತಿ ಮತ್ತು ಜೈವಿಕ ಅನಿಲದ ಉಪಯೋಗಗಳನ್ನು ತಿಳಿಯಿರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
        ],
        'Social Studies': [
          {
            enTitle: 'Freedom Struggle & Gandhian Era',
            knTitle: 'ಸ್ವಾತಂತ್ರ್ಯ ಹೋರಾಟ ಮತ್ತು ಗಾಂಧಿಯುಗ',
            enDesc: 'Revise Non-Cooperation, Civil Disobedience, and Quit India movements.',
            knDesc: 'ಅಸಹಕಾರ, ದಂಡಿ ಸತ್ಯಾಗ್ರಹ ಮತ್ತು ಕ್ವಿಟ್ ಇಂಡಿಯಾ ಚಳವಳಿಗಳ ಸಾರಾಂಶ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Indian Water Resources & Multi-Purpose Projects',
            knTitle: 'ಭಾರತದ ಜಲಸಂಪನ್ಮೂಲಗಳು ಮತ್ತು ವಿವಿಧೋದ್ದೇಶ ಯೋಜನೆಗಳು',
            enDesc: 'Locate Kaveri, Krishna, Tungabhadra, and Bhakra Nangal on India’s map.',
            knDesc: 'ಕಾವೇರಿ, ಕೃಷ್ಣಾ ಮತ್ತು ತುಂಗಭದ್ರಾ ಯೋಜನೆಗಳನ್ನು ನಕ್ಷೆಯಲ್ಲಿ ಗುರುತಿಸಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/bN7E6FCuMbY?rel=0',
          },
          {
            enTitle: 'Rural Development & Panchayat Raj',
            knTitle: 'ಗ್ರಾಮೀಣ ಅಭಿವೃದ್ಧಿ ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್',
            enDesc: 'Understand decentralization, women’s self-help groups, and rural welfare.',
            knDesc: 'ಅಧಿಕಾರ ವಿಕೇಂದ್ರೀಕರಣ ಮತ್ತು ಗ್ರಾಮೀಣ ಅಭಿವೃದ್ಧಿಯಲ್ಲಿ ಪಂಚಾಯತ್ ಪಾತ್ರ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Map Practice: Key Places in India',
            knTitle: 'ನಕ್ಷೆ ಅಭ್ಯಾಸ: ಭಾರತದ ಪ್ರಮುಖ ಸ್ಥಳಗಳು',
            enDesc: 'Score full 5 marks on SSLC map questions with quick landmark memory tips.',
            knDesc: 'SSLC ನಕ್ಷೆ ಪ್ರಶ್ನೆಯಲ್ಲಿ ಪೂರ್ಣ 5 ಅಂಕ ಪಡೆಯಲು ಸುಲಭ ಗುರುತು ತಂತ್ರಗಳು.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
        English: [
          {
            enTitle: 'SSLC Grammar: Question Tags & If-Clauses',
            knTitle: 'SSLC ವ್ಯಾಕರಣ: Question Tags ಮತ್ತು If-Clauses',
            enDesc: 'Avoid common mistakes on high-scoring 1-mark SSLC grammar items.',
            knDesc: 'ಪರೀಕ್ಷೆಯಲ್ಲಿ ಸುಲಭವಾಗಿ ಅಂಕ ತರುವ Question Tags ನಿಯಮಗಳನ್ನು ಕಲಿಯಿರಿ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Degrees of Comparison Made Simple',
            knTitle: 'ಹೋಲಿಕೆಯ ಹಂತಗಳು (Degrees of Comparison)',
            enDesc: 'Rewrite positive, comparative, and superlative sentences cleanly.',
            knDesc: 'Positive, Comparative ಮತ್ತು Superlative ವಾಕ್ಯ ಪರಿವರ್ತನೆ ಅಭ್ಯಾಸ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Editing, Punctuation & Reported Speech',
            knTitle: 'ತಿದ್ದುಪಡಿ, ವಿರಾಮ ಚಿಹ್ನೆಗಳು ಮತ್ತು ವರದಿ ಭಾಷೆ',
            enDesc: 'Spot spelling, tense, and article errors in short exam paragraphs.',
            knDesc: 'ಪರೀಕ್ಷಾ ಗದ್ಯಭಾಗದಲ್ಲಿ ವ್ಯಾಕರಣ ತಪ್ಪುಗಳನ್ನು ಗುರುತಿಸಿ ಸರಿಪಡಿಸುವುದು.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Formal Letters & Exam Essay Structure',
            knTitle: 'ಔಪಚಾರಿಕ ಪತ್ರ ಮತ್ತು ಪರೀಕ್ಷಾ ಪ್ರಬಂಧ ರಚನೆ',
            enDesc: 'Write clear essays on digital literacy, environment, and rural health.',
            knDesc: 'ಪರಿಸರ, ಶಿಕ್ಷಣ ಮತ್ತು ಗ್ರಾಮೀಣ ಆರೋಗ್ಯ ಕುರಿತು ಉತ್ತಮ ಇಂಗ್ಲಿಷ್ ಪ್ರಬಂಧ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
        ],
        Kannada: [
          {
            enTitle: 'SSLC Kannada Grammar Complete Sprint',
            knTitle: 'SSLC ಕನ್ನಡ ವ್ಯಾಕರಣ ಸಂಪೂರ್ಣ ಪುನರಾವರ್ತನೆ',
            enDesc: 'Quick recap of sandhi, samasa, alankara, and chandassu rules.',
            knDesc: 'ಸಂಧಿ, ಸಮಾಸ, ಅಲಂಕಾರ ಮತ್ತು ಛಂದಸ್ಸುಗಳ ಪರೀಕ್ಷಾ ಪೂರ್ವ ಪುನರಾವರ್ತನೆ.',
            duration: '13 min',
            videoUrl: 'https://www.youtube.com/embed/1o8oIELbNxE?rel=0',
          },
          {
            enTitle: 'Shatpadi & Halegannada Poem Meanings',
            knTitle: 'ಷಟ್ಪದಿ ಮತ್ತು ಹಳೆಗನ್ನಡ ಪದ್ಯಗಳ ಸರಳ ಭಾವಾರ್ಥ',
            enDesc: 'Decode classical Kannada verses easily into modern simple sentences.',
            knDesc: 'ಹಳೆಗನ್ನಡ ಪದ್ಯಗಳನ್ನು ಸುಲಭ ಹೊಸಗನ್ನಡದಲ್ಲಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವ ವಿಧಾನ.',
            duration: '12 min',
            videoUrl: 'https://www.youtube.com/embed/Yocja_N5s1I?rel=0',
          },
          {
            enTitle: 'Scoring Full Marks in Sandarbha & Essays',
            knTitle: 'ಸಂದರ್ಭ ಸಹಿತ ಸ್ವಾರಸ್ಯ ಮತ್ತು ಪ್ರಬಂಧ ತಂತ್ರಗಳು',
            enDesc: 'Structure 3-mark and 4-mark descriptive answers neatly.',
            knDesc: '3 ಮತ್ತು 4 ಅಂಕಗಳ ಪ್ರಶ್ನೆಗಳಿಗೆ ಸ್ಪಷ್ಟ ಹಾಗೂ ಸುಂದರ ಉತ್ತರ ಬರೆಯುವ ಕ್ರಮ.',
            duration: '11 min',
            videoUrl: 'https://www.youtube.com/embed/8Gv0H-vPoDc?rel=0',
          },
          {
            enTitle: 'Proverbs, Idioms & Official Letters',
            knTitle: 'ಗಾದೆಗಳು, ನುಡಿಗಟ್ಟುಗಳು ಮತ್ತು ಅಧಿಕೃತ ಪತ್ರಗಳು',
            enDesc: 'Master high-frequency SSLC proverbs and formal letter layout.',
            knDesc: 'SSLC ಪರೀಕ್ಷೆಯ ಪ್ರಮುಖ ಗಾದೆಗಳು ಮತ್ತು ಪತ್ರ ಲೇಖನ ಮಾದರಿ.',
            duration: '10 min',
            videoUrl: 'https://www.youtube.com/embed/0fKBhvDjuy0?rel=0',
          },
        ],
      },
    };

    /**
     * Helper that returns the 4 chapter lessons with stable unique IDs for a Class + Subject.
     */
    function getLessonsForSelection(classNum, subjectName) {
      var classObj = CLASS_TOPICS[String(classNum)] || CLASS_TOPICS['6'];
      var rawLessons = classObj[subjectName] || classObj.Mathematics;
      var subjectKey = subjectName.toLowerCase().replace(/\s+/g, '-');

      return rawLessons.map(function (item, idx) {
        return {
          id: 'c' + classNum + '-' + subjectKey + '-' + (idx + 1),
          chapterNum: idx + 1,
          enTitle: item.enTitle,
          knTitle: item.knTitle,
          enDesc: item.enDesc,
          knDesc: item.knDesc,
          duration: item.duration,
          videoUrl: item.videoUrl,
        };
      });
    }

    /* ----------------------------------------------------------------------
       3. LIGHTWEIGHT REVISION NOTES & FORMULA CARDS (Bilingual EN + KN)
       ---------------------------------------------------------------------- */
    var REVISION_NOTES_BY_SUBJECT = {
      Mathematics: [
        {
          enTitle: 'Core Algebra & Number Formulas',
          knTitle: 'ಬೀಜಗಣಿತ ಮತ್ತು ಸಂಖ್ಯಾ ಸೂತ್ರಗಳು',
          enSummary: 'Quick identities and percentage rules for fast mental checks and exams.',
          knSummary: 'ತ್ವರಿತ ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಪರೀಕ್ಷಾ ಪುನರಾವರ್ತನೆಗೆ ಮುಖ್ಯ ಬೀಜಗಣಿತ ಸೂತ್ರಗಳು.',
          enFormula: '(a + b)² = a² + 2ab + b²  |  Simple Interest = (P × R × T) / 100',
          knFormula: '(a + b)² = a² + 2ab + b²  |  ಸರಳ ಬಡ್ಡಿ = (P × R × T) / 100',
          enPoints: [
            'Always apply BODMAS order: Brackets, Orders, Division, Multiplication, Addition, Subtraction.',
            'Adding or subtracting fractions requires a common denominator first.',
            'Ratio a : b can be written as fraction a / b for easy cross-multiplication.',
          ],
          knPoints: [
            'ಲೆಕ್ಕ ಬಿಡಿಸುವಾಗ ಯಾವಾಗಲೂ BODMAS ಕ್ರಮವನ್ನು ಅನುಸರಿಸಿ.',
            'ಭಿನ್ನರಾಶಿಗಳನ್ನು ಕೂಡಿಸುವಾಗ ಮೊದಲು ಸಮಾನ ಛೇದ (common denominator) ಮಾಡಿ.',
            'ಅನುಪಾತ a : b ಅನ್ನು a / b ಭಿನ್ನರಾಶಿಯಾಗಿ ಬರೆದು ಸುಲಭವಾಗಿ ಬಿಡಿಸಬಹುದು.',
          ],
        },
        {
          enTitle: 'Geometry, Triangles & Area Sheet',
          knTitle: 'ರೇಖಾಗಣಿತ, ತ್ರಿಭುಜ ಮತ್ತು ವಿಸ್ತೀರ್ಣ ಕಾರ್ಡ್',
          enSummary: 'Essential angle sums, Pythagoras theorem, and perimeter/area formulas.',
          knSummary: 'ಕೋನಗಳ ಮೊತ್ತ, ಪೈಥಾಗೊರಸ್ ಪ್ರಮೇಯ ಮತ್ತು ವಿಸ್ತೀರ್ಣದ ಪ್ರಮುಖ ಸೂತ್ರಗಳು.',
          enFormula: 'Triangle Area = ½ × base × height  |  a² + b² = c²',
          knFormula: 'ತ್ರಿಭುಜದ ವಿಸ್ತೀರ್ಣ = ½ × ಪಾದ × ಎತ್ತರ  |  a² + b² = c²',
          enPoints: [
            'Sum of interior angles of any triangle is always 180°.',
            'In a right-angled triangle, the side opposite 90° is the hypotenuse (longest side).',
            'Circle area = πr² and circumference = 2πr (use π ≈ 22/7 or 3.14).',
          ],
          knPoints: [
            'ಯಾವುದೇ ತ್ರಿಭುಜದ ಮೂರು ಒಳಕೋನಗಳ ಮೊತ್ತ ಯಾವಾಗಲೂ 180° ಆಗಿರುತ್ತದೆ.',
            'ಲಂಬಕೋನ ತ್ರಿಭುಜದಲ್ಲಿ 90° ಎದುರಿನ ಬಾಹುವೇ ಅತಿ ಉದ್ದದ ವಿಕರ್ಣ (hypotenuse).',
            'ವೃತ್ತದ ವಿಸ್ತೀರ್ಣ = πr² ಮತ್ತು ಪರಿಧಿ = 2πr (π ≈ 22/7).',
          ],
        },
        {
          enTitle: 'Statistics & Data Handling Quick Guide',
          knTitle: 'ಸಂಖ್ಯಾಶಾಸ್ತ್ರ ಮತ್ತು ದತ್ತಾಂಶ ತ್ವರಿತ ಮಾರ್ಗದರ್ಶಿ',
          enSummary: 'Mean, median, and mode definitions to avoid mix-ups in exam problems.',
          knSummary: 'ಪರೀಕ್ಷೆಯಲ್ಲಿ ಗೊಂದಲವಿಲ್ಲದೆ ಸರಾಸರಿ, ಮಧ್ಯಾಂಕ ಮತ್ತು ಬಹುಲಕ ಕಂಡುಹಿಡಿಯಿರಿ.',
          enFormula: 'Mean = (Sum of all observations) / (Total number of observations)',
          knFormula: 'ಸರಾಸರಿ = (ಎಲ್ಲಾ ದತ್ತಾಂಶಗಳ ಮೊತ್ತ) / (ಒಟ್ಟು ದತ್ತಾಂಶಗಳ ಸಂಖ್ಯೆ)',
          enPoints: [
            'Mean is the arithmetic average of all numbers in the dataset.',
            'Median is the exact middle value after arranging numbers in ascending order.',
            'Mode is the observation that occurs most frequently.',
          ],
          knPoints: [
            'ಸರಾಸರಿ (Mean) ಎಂದರೆ ಎಲ್ಲಾ ಸಂಖ್ಯೆಗಳ ಮೊತ್ತವನ್ನು ಅವುಗಳ ಸಂಖ್ಯೆಯಿಂದ ಭಾಗಿಸುವುದು.',
            'ಮಧ್ಯಾಂಕ (Median) ಕಂಡುಹಿಡಿಯಲು ಮೊದಲು ಸಂಖ್ಯೆಗಳನ್ನು ಏರಿಕೆ ಕ್ರಮದಲ್ಲಿ ಬರೆಯಿರಿ.',
            'ಬಹುಲಕ (Mode) ಎಂದರೆ ಅತಿ ಹೆಚ್ಚು ಬಾರಿ ಪುನರಾವರ್ತನೆಯಾಗುವ ಸಂಖ್ಯೆ.',
          ],
        },
      ],
      Science: [
        {
          enTitle: 'Photosynthesis & Cell Biology Notes',
          knTitle: 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಮತ್ತು ಜೀವಕೋಶ ಟಿಪ್ಪಣಿಗಳು',
          enSummary: 'Balanced photosynthesis equation and key cell organelles in one glance.',
          knSummary: 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆ ಸಮೀಕರಣ ಮತ್ತು ಜೀವಕೋಶದ ಮುಖ್ಯ ಭಾಗಗಳ ಸಂಕ್ಷಿಪ್ತ ಮಾಹಿತಿ.',
          enFormula: '6CO₂ + 6H₂O + Sunlight → C₆H₁₂O₆ (Glucose) + 6O₂',
          knFormula: '6CO₂ + 6H₂O + ಸೂರ್ಯನ ಬೆಳಕು → C₆H₁₂O₆ (ಗ್ಲೂಕೋಸ್) + 6O₂',
          enPoints: [
            'Chlorophyll in green leaves absorbs sunlight; stomata let in carbon dioxide.',
            'Mitochondria is called the powerhouse of the cell because it releases energy.',
            'Plant cells have a rigid cell wall and chloroplasts; animal cells do not.',
          ],
          knPoints: [
            'ಹಸಿರು ಎಲೆಗಳ ಪತ್ರಹರಿತ್ತು ಸೂರ್ಯನ ಬೆಳಕನ್ನು ಹೀರಿ ಆಹಾರ ತಯಾರಿಸುತ್ತದೆ.',
            'ಮೈಟೋಕಾಂಡ್ರಿಯಾ ಶಕ್ತಿಯನ್ನು ಬಿಡುಗಡೆ ಮಾಡುವುದರಿಂದ ಅದನ್ನು ಶಕ್ತಿಕೇಂದ್ರ ಎನ್ನುತ್ತಾರೆ.',
            'ಸಸ್ಯ ಜೀವಕೋಶಗಳಿಗೆ ಕೋಶಭಿತ್ತಿ ಇರುತ್ತದೆ; ಪ್ರಾಣಿ ಜೀವಕೋಶಗಳಿಗೆ ಇರುವುದಿಲ್ಲ.',
          ],
        },
        {
          enTitle: 'Force, Motion & Electricity Formulas',
          knTitle: 'ಬಲ, ಚಲನೆ ಮತ್ತು ವಿದ್ಯುತ್ ಸೂತ್ರಗಳು',
          enSummary: 'Newton’s second law, speed formula, and Ohm’s law ready for numericals.',
          knSummary: 'ನ್ಯೂಟನ್ ನಿಯಮ, ವೇಗ ಮತ್ತು ಓಮನ ನಿಯಮದ ಪ್ರಮುಖ ಸೂತ್ರಗಳು.',
          enFormula: 'F = m × a  |  Speed = Distance / Time  |  V = I × R',
          knFormula: 'F = m × a  |  ವೇಗ = ದೂರ / ಕಾಲ  |  V = I × R',
          enPoints: [
            'SI unit of Force is Newton (N); SI unit of Electric Current is Ampere (A).',
            'In series circuits, total resistance R = R₁ + R₂; current stays the same.',
            'In parallel circuits, voltage stays identical across each branch.',
          ],
          knPoints: [
            'ಬಲದ SI ಏಕಮಾನ ನ್ಯೂಟನ್ (N); ವಿದ್ಯುತ್ ಪ್ರವಾಹದ ಏಕಮಾನ ಆಂಪಿಯರ್ (A).',
            'ಸರಣಿ ಜೋಡಣೆಯಲ್ಲಿ ಒಟ್ಟು ರೋಧ R = R₁ + R₂ ಆಗಿರುತ್ತದೆ.',
            'ಸಮಾಂತರ ಜೋಡಣೆಯಲ್ಲಿ ಪ್ರತಿ ಶಾಖೆಯಲ್ಲೂ ವಿಭವಾಂತರ (Voltage) ಒಂದೇ ಇರುತ್ತದೆ.',
          ],
        },
        {
          enTitle: 'Acids, Bases & Water Conservation',
          knTitle: 'ಆಮ್ಲಗಳು, ಪ್ರತ್ಯಾಮ್ಲಗಳು ಮತ್ತು ಜಲ ಸಂರಕ್ಷಣೆ',
          enSummary: 'pH scale rules, natural indicators, and rainwater recharge points.',
          knSummary: 'pH ಮಾಪಕ, ನೈಸರ್ಗಿಕ ಸೂಚಕಗಳು ಮತ್ತು ಮಳೆನೀರು ಸಂರಕ್ಷಣೆಯ ಮುಖ್ಯಾಂಶಗಳು.',
          enFormula: 'Acid + Base → Salt + Water  |  Neutral pH = 7',
          knFormula: 'ಆಮ್ಲ + ಪ್ರತ್ಯಾಮ್ಲ → ಲವಣ + ನೀರು  |  ತಟಸ್ಥ pH = 7',
          enPoints: [
            'Acids turn blue litmus red (pH < 7); bases turn red litmus blue (pH > 7).',
            'Turmeric stays yellow in acid/water and turns reddish-brown in soap (base).',
            'Rooftop rainwater harvesting and check dams raise village groundwater levels.',
          ],
          knPoints: [
            'ಆಮ್ಲಗಳು ನೀಲಿ ಲಿಟ್ಮಸ್ ಅನ್ನು ಕೆಂಪು ಮಾಡುತ್ತವೆ (pH < 7); ಪ್ರತ್ಯಾಮ್ಲಗಳು ಕೆಂಪನ್ನು ನೀಲಿ ಮಾಡುತ್ತವೆ (pH > 7).',
            'ಅರಿಶಿನವು ಸಾಬೂನು ನೀರಿನಂತಹ ಪ್ರತ್ಯಾಮ್ಲದಲ್ಲಿ ಕೆಂಪು-ಕಂದು ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತದೆ.',
            'ಮಳೆನೀರು ಕೊಯ್ಲು ಮತ್ತು ಚೆಕ್ ಡ್ಯಾಮ್‌ಗಳು ಗ್ರಾಮದ ಅಂತರ್ಜಲ ಮಟ್ಟವನ್ನು ಹೆಚ್ಚಿಸುತ್ತವೆ.',
          ],
        },
      ],
      'Social Studies': [
        {
          enTitle: 'Indian Constitution & Civics Essentials',
          knTitle: 'ಭಾರತದ ಸಂವಿಧಾನ ಮತ್ತು ನಾಗರಿಕಶಾಸ್ತ್ರ ಮುಖ್ಯಾಂಶಗಳು',
          enSummary: 'Key dates, Fundamental Rights, and 3-tier Panchayat Raj structure.',
          knSummary: 'ಪ್ರಮುಖ ದಿನಾಂಕಗಳು, ಮೂಲಭೂತ ಹಕ್ಕುಗಳು ಮತ್ತು ಪಂಚಾಯತ್ ರಾಜ್ ವ್ಯವಸ್ಥೆ.',
          enFormula: 'Constitution Adopted: 26 Nov 1949  |  Came into Force: 26 Jan 1950',
          knFormula: 'ಸಂವಿಧಾನ ಅಂಗೀಕಾರ: 26 ನವೆಂಬರ್ 1949  |  ಜಾರಿ: 26 ಜನವರಿ 1950',
          enPoints: [
            'Dr. B. R. Ambedkar chaired the Drafting Committee of the Indian Constitution.',
            'Article 21A guarantees free and compulsory education for children aged 6–14.',
            'Panchayat Raj has 3 tiers: Gram Panchayat, Taluk Panchayat, and Zilla Panchayat.',
          ],
          knPoints: [
            'ಡಾ. ಬಿ. ಆರ್. ಅಂಬೇಡ್ಕರ್ ಅವರು ಸಂವಿಧಾನ ಕರಡು ಸಮಿತಿಯ ಅಧ್ಯಕ್ಷರಾಗಿದ್ದರು.',
            'ವಿಧಿ 21A ಅಡಿ 6 ರಿಂದ 14 ವರ್ಷದ ಮಕ್ಕಳಿಗೆ ಉಚಿತ ಮತ್ತು ಕಡ್ಡಾಯ ಶಿಕ್ಷಣದ ಹಕ್ಕಿದೆ.',
            'ಪಂಚಾಯತ್ ರಾಜ್ 3 ಹಂತಗಳನ್ನು ಹೊಂದಿದೆ: ಗ್ರಾಮ, ತಾಲ್ಲೂಕು ಮತ್ತು ಜಿಲ್ಲಾ ಪಂಚಾಯತ್.',
          ],
        },
        {
          enTitle: 'India & Karnataka Geography Quick Facts',
          knTitle: 'ಭಾರತ ಮತ್ತು ಕರ್ನಾಟಕ ಭೂಗೋಳ ತ್ವರಿತ ಮಾಹಿತಿ',
          enSummary: 'Major rivers, monsoon seasons, and soil types for quick map revision.',
          knSummary: 'ಪ್ರಮುಖ ನದಿಗಳು, ಮುಂಗಾರು ಋತುಗಳು ಮತ್ತು ಮಣ್ಣಿನ ವಿಧಗಳ ಸಂಕ್ಷಿಪ್ತ ಟಿಪ್ಪಣಿ.',
          enFormula: 'Kharif: June–Oct (Monsoon)  |  Rabi: Nov–March (Winter)',
          knFormula: 'ಖಾರಿಫ್: ಜೂನ್–ಅಕ್ಟೋಬರ್ (ಮುಂಗಾರು)  |  ರಬಿ: ನವೆಂಬರ್–ಮಾರ್ಚ್ (ಹಿಂಗಾರು)',
          enPoints: [
            'Western Ghats (Sahyadri) are the birthplace of rivers like Kaveri and Tungabhadra.',
            'Black cotton soil (Regur) holds moisture well and suits cotton and jowar.',
            'South-West Monsoon brings the majority of India’s annual rainfall.',
          ],
          knPoints: [
            'ಪಶ್ಚಿಮ ಘಟ್ಟಗಳಲ್ಲಿ (ಸಹ್ಯಾದ್ರಿ) ಕಾವೇರಿ ಮತ್ತು ತುಂಗಭದ್ರಾ ನದಿಗಳು ಹುಟ್ಟುತ್ತವೆ.',
            'ಕಪ್ಪು ಮಣ್ಣು ತೇವಾಂಶವನ್ನು ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುತ್ತದೆ; ಹತ್ತಿ ಮತ್ತು ಜೋಳಕ್ಕೆ ಸೂಕ್ತವಾಗಿದೆ.',
            'ನೈಋತ್ಯ ಮುಂಗಾರು ಮಾರುತಗಳು ಭಾರತಕ್ಕೆ ಅತಿ ಹೆಚ್ಚು ಮಳೆಯನ್ನು ತರುತ್ತವೆ.',
          ],
        },
        {
          enTitle: 'History Timeline: Ancient to Freedom Era',
          knTitle: 'ಇತಿಹಾಸ ಕಾಲಾನುಕ್ರಮ: ಪ್ರಾಚೀನದಿಂದ ಸ್ವಾತಂತ್ರ್ಯದವರೆಗೆ',
          enSummary: 'High-priority milestones to remember clearly for short-answer questions.',
          knSummary: 'ಪರೀಕ್ಷೆಯ ಸಣ್ಣ ಉತ್ತರಗಳಿಗೆ ನೆನಪಿಡಬೇಕಾದ ಪ್ರಮುಖ ಐತಿಹಾಸಿಕ ಘಟನೆಗಳು.',
          enFormula: '1857 Revolt → 1930 Dandi March → 1942 Quit India → 15 Aug 1947',
          knFormula: '1857 ಕ್ರಾಂತಿ → 1930 ದಂಡಿ ಸತ್ಯಾಗ್ರಹ → 1942 ಕ್ವಿಟ್ ಇಂಡಿಯಾ → 15 ಆಗಸ್ಟ್ 1947',
          enPoints: [
            'Indus Valley cities were famous for brick-lined drains and Great Bath.',
            'Vijayanagara Empire (1336) flourished under Krishnadevaraya with Hampi as capital.',
            'Kittur Rani Chennamma and Sangolli Rayanna led brave early resistance in Karnataka.',
          ],
          knPoints: [
            'ಸಿಂಧೂ ಕಣಿವೆ ನಗರಗಳು ಒಳಚರಂಡಿ ವ್ಯವಸ್ಥೆ ಮತ್ತು ನಗರ ಯೋಜನೆಗೆ ಹೆಸರುವಾಸಿಯಾಗಿದ್ದವು.',
            'ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ (1336) ಕೃಷ್ಣದೇವರಾಯರ ಕಾಲದಲ್ಲಿ ಉತ್ತುಂಗಕ್ಕೇರಿತು.',
            'ಕಿತ್ತೂರು ರಾಣಿ ಚೆನ್ನಮ್ಮ ಮತ್ತು ಸಂಗೊಳ್ಳಿ ರಾಯಣ್ಣ ಕರ್ನಾಟಕದ ವೀರ ಹೋರಾಟಗಾರರು.',
          ],
        },
      ],
      English: [
        {
          enTitle: '12 Tenses & Verb Structure Formula Card',
          knTitle: 'ಇಂಗ್ಲಿಷ್ ಕಾಲಗಳು (Tenses) ಸೂತ್ರ ಕಾರ್ಡ್',
          enSummary: 'Simple verb formulas for Present, Past, and Future sentences.',
          knSummary: 'ವರ್ತಮಾನ, ಭೂತ ಮತ್ತು ಭವಿಷ್ಯತ್ ಕಾಲದ ವಾಕ್ಯ ರಚನಾ ಸೂತ್ರಗಳು.',
          enFormula: 'Present: S + V1(s/es)  |  Past: S + V2  |  Future: S + will + V1',
          knFormula: 'ವರ್ತಮಾನ: S + V1(s/es)  |  ಭೂತ: S + V2  |  ಭವಿಷ್ಯತ್: S + will + V1',
          enPoints: [
            'Add -s or -es to the verb in Simple Present for he, she, it (e.g., She reads).',
            'Continuous tense always uses be-verb (is/am/are/was/were) + Verb-ing.',
            'Perfect tense uses has/have/had + V3 (past participle, e.g., has written).',
          ],
          knPoints: [
            'Simple Present ನಲ್ಲಿ he, she, it ಬಂದಾಗ ಕ್ರಿಯಾಪದಕ್ಕೆ -s ಅಥವಾ -es ಸೇರಿಸಿ.',
            'Continuous tense ನಲ್ಲಿ ಯಾವಾಗಲೂ is/am/are/was/were + Verb-ing ಬಳಸಿ.',
            'Perfect tense ನಲ್ಲಿ has/have/had + V3 ರೂಪವನ್ನು ಬಳಸಲಾಗುತ್ತದೆ.',
          ],
        },
        {
          enTitle: 'Active-Passive & Question Tags Rules',
          knTitle: 'Active-Passive ಮತ್ತು Question Tags ನಿಯಮಗಳು',
          enSummary: 'Quick grammar formulas tested frequently in Classes 7–10 exams.',
          knSummary: '7 ರಿಂದ 10ನೇ ತರಗತಿ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ಹೆಚ್ಚು ಕೇಳುವ ವ್ಯಾಕರಣ ನಿಯಮಗಳು.',
          enFormula: 'Positive statement → Negative tag  |  Negative statement → Positive tag',
          knFormula: 'ಧನಾತ್ಮಕ ವಾಕ್ಯ → ಋಣಾತ್ಮಕ ಟ್ಯಾಗ್  |  ಋಣಾತ್ಮಕ ವಾಕ್ಯ → ಧನಾತ್ಮಕ ಟ್ಯಾಗ್',
          enPoints: [
            'Example: "She speaks Kannada well, doesn’t she?"',
            'Passive voice always needs a form of "be" + V3 (e.g., A letter is written by Ravi).',
            'Keep the original tense unchanged when switching from Active to Passive.',
          ],
          knPoints: [
            'ಉದಾಹರಣೆ: "She speaks Kannada well, doesn’t she?"',
            'Passive voice ನಲ್ಲಿ ಯಾವಾಗಲೂ be-ಕ್ರಿಯಾಪದ + V3 ರೂಪ ಇರುತ್ತದೆ.',
            'Active ನಿಂದ Passive ಮಾಡುವಾಗ ವಾಕ್ಯದ ಕಾಲವನ್ನು (Tense) ಬದಲಿಸಬಾರದು.',
          ],
        },
        {
          enTitle: 'Formal Letter & Paragraph Checklist',
          knTitle: 'ಔಪಚಾರಿಕ ಪತ್ರ ಮತ್ತು ಪ್ಯಾರಾಗ್ರಾಫ್ ಪರಿಶೀಲನಾ ಪಟ್ಟಿ',
          enSummary: 'Clean 5-part structure for neat, high-scoring writing answers.',
          knSummary: 'ಪರೀಕ್ಷೆಯಲ್ಲಿ ಉತ್ತಮ ಅಂಕ ಪಡೆಯಲು ಪತ್ರ ಬರವಣಿಗೆಯ 5 ಹಂತಗಳು.',
          enFormula: 'From → Date → To → Subject & Salutation → Body & Sign-off',
          knFormula: 'ಇಂದ → ದಿನಾಂಕ → ಇವರಿಗೆ → ವಿಷಯ ಮತ್ತು ಸಂಬೋಧನೆ → ವಿವರಣೆ ಮತ್ತು ಸಹಿ',
          enPoints: [
            'Write a clear 1-line Subject stating the exact purpose of the letter.',
            'Divide the body into 2 short paragraphs: reason first, polite request second.',
            'End formal letters with "Yours faithfully" or "Yours obediently" (to Headmaster).',
          ],
          knPoints: [
            'ಪತ್ರದ ಉದ್ದೇಶವನ್ನು ಒಂದು ಸಾಲಿನ ವಿಷಯದಲ್ಲಿ (Subject) ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ.',
            'ಪತ್ರದ ವಿವರಣೆಯನ್ನು ಎರಡು ಚಿಕ್ಕ ಭಾಗಗಳಾಗಿ ಬರೆದು ವಿನಮ್ರವಾಗಿ ವಿನಂತಿಸಿ.',
            'ಮುಖ್ಯೋಪಾಧ್ಯಾಯರಿಗೆ ಬರೆಯುವಾಗ "Yours obediently" ಎಂದು ಮುಕ್ತಾಯಗೊಳಿಸಿ.',
          ],
        },
      ],
      Kannada: [
        {
          enTitle: 'Kannada Sandhi & Samasa Quick Table',
          knTitle: 'ಕನ್ನಡ ಸಂಧಿ ಮತ್ತು ಸಮಾಸ ತ್ವರಿತ ಕೋಷ್ಟಕ',
          enSummary: 'Fast rules to spot Lopa, Agama, Adesha, and major Samasa types.',
          knSummary: 'ಲೋಪ, ಆಗಮ, ಆದೇಶ ಸಂಧಿ ಮತ್ತು ಪ್ರಮುಖ ಸಮಾಸಗಳನ್ನು ಗುರುತಿಸುವ ಸರಳ ಸೂತ್ರ.',
          enFormula: 'ಲೋಪ: ಮಾತು + ಇಲ್ಲ = ಮಾತಿಲ್ಲ  |  ಆಗಮ: ಮನೆ + ಅನ್ನು = ಮನೆಯನ್ನು',
          knFormula: 'ಲೋಪ: ಮಾತು + ಇಲ್ಲ = ಮಾತಿಲ್ಲ  |  ಆಗಮ: ಮನೆ + ಅನ್ನು = ಮನೆಯನ್ನು',
          enPoints: [
            'Lopa Sandhi: When two vowels meet, the first vowel disappears (e.g., ಊರು + ಊರು = ಊರೂರು).',
            'Agama Sandhi: A new letter (ಯ್ or ವ್) enters between two vowels (e.g., ಮಗು + ಇಗೆ = ಮಗುವಿಗೆ).',
            'Tatpurusha Samasa: The second word (uttara pada) carries the primary meaning.',
          ],
          knPoints: [
            'ಲೋಪ ಸಂಧಿ: ಸ್ವರದ ಮುಂದೆ ಸ್ವರ ಬಂದು ಪೂರ್ವಪದದ ಸ್ವರ ಲೋಪವಾಗುತ್ತದೆ (ಊರು + ಊರು = ಊರೂರು).',
            'ಆಗಮ ಸಂಧಿ: ಸ್ವರದ ಮುಂದೆ ಸ್ವರ ಬಂದು ಯಕಾರ ಅಥವಾ ವಕಾರ ಹೊಸದಾಗಿ ಬರುತ್ತದೆ (ಮಗು + ಇಗೆ = ಮಗುವಿಗೆ).',
            'ತತ್ಪುರುಷ ಸಮಾಸ: ಉತ್ತರಪದದ ಅರ್ಥ ಪ್ರಧಾನವಾಗಿರುವ ಸಮಾಸ (ಮರದ + ಕಾಲು = ಮರಗಾಲು).',
          ],
        },
        {
          enTitle: 'Vibhakti Pratyayagalu Memory Chart',
          knTitle: 'ವಿಭಕ್ತಿ ಪ್ರತ್ಯಯಗಳ ಸ್ಮರಣ ಕೋಷ್ಟಕ',
          enSummary: 'All seven Kannada vibhakti endings with simple examples.',
          knSummary: 'ಏಳು ವಿಭಕ್ತಿ ಪ್ರತ್ಯಯಗಳು ಮತ್ತು ಅವುಗಳ ಸರಳ ಉದಾಹರಣೆಗಳು.',
          enFormula: 'ಪ್ರಥಮಾ(ಉ) · ದ್ವಿತೀಯಾ(ಅನ್ನು) · ತೃತೀಯಾ(ಇಂದ) · ಚತುರ್ಥೀ(ಗೆ/ಇಗೆ) · ಸಪ್ತಮೀ(ಅಲ್ಲಿ)',
          knFormula: 'ಪ್ರಥಮಾ(ಉ) · ದ್ವಿತೀಯಾ(ಅನ್ನು) · ತೃತೀಯಾ(ಇಂದ) · ಚತುರ್ಥೀ(ಗೆ/ಇಗೆ) · ಸಪ್ತಮೀ(ಅಲ್ಲಿ)',
          enPoints: [
            'Prathama (-ಉ): ರಾಮನು  |  Dwitiya (-ಅನ್ನು): ಪಾಠವನ್ನು.',
            'Tritiya (-ಇಂದ): ಪೆನ್ನಿನಿಂದ  |  Chaturthi (-ಗೆ / ಇಗೆ / ಕ್ಕೆ): ಶಾಲೆಗೆ.',
            'Shashthi (-ಅ): ಶಾಲೆಯ  |  Saptami (-ಅಲ್ಲಿ): ತರಗತಿಯಲ್ಲಿ.',
          ],
          knPoints: [
            'ಪ್ರಥಮಾ (ಉ): ರಾಮನು  |  ದ್ವಿತೀಯಾ (ಅನ್ನು): ಪಾಠವನ್ನು.',
            'ತೃತೀಯಾ (ಇಂದ): ಪೆನ್ನಿನಿಂದ  |  ಚತುರ್ಥೀ (ಗೆ/ಇಗೆ/ಕ್ಕೆ): ಶಾಲೆಗೆ.',
            'ಷಷ್ಠೀ (ಅ): ಶಾಲೆಯ  |  ಸಪ್ತಮೀ (ಅಲ್ಲಿ): ತರಗತಿಯಲ್ಲಿ.',
          ],
        },
        {
          enTitle: 'Vachana & Essay Writing Structure',
          knTitle: 'ವಚನ ಭಾವಾರ್ಥ ಮತ್ತು ಪ್ರಬಂಧ ರಚನೆ',
          enSummary: 'Key structure for writing clear Kannada answers and proverb expansions.',
          knSummary: 'ಗಾದೆ ವಿಸ್ತರಣೆ ಮತ್ತು ಕನ್ನಡ ಪ್ರಬಂಧ ಬರೆಯಲು ಸರಳ ಮಾರ್ಗದರ್ಶಿ.',
          enFormula: 'ಪೀಠಿಕೆ (Introduction) → ವಿಷಯ ವಿವರಣೆ (Main Body) → ಉಪಸಂಹಾರ (Conclusion)',
          knFormula: 'ಪೀಠಿಕೆ (ಪರಿಚಯ) → ವಿಷಯ ವಿವರಣೆ (ಮುಖ್ಯ ಅಂಶಗಳು) → ಉಪಸಂಹಾರ (ಸಾರಾಂಶ)',
          enPoints: [
            'In Sandarbha answers, clearly state the lesson name, author, speaker, and context.',
            'Begin proverb expansions by explaining the literal meaning, then the moral.',
            'Use neat handwriting and short, grammatically clear sentences.',
          ],
          knPoints: [
            'ಸಂದರ್ಭ ಸಹಿತ ಸ್ವಾರಸ್ಯದಲ್ಲಿ ಪಾಠದ ಹೆಸರು, ಲೇಖಕರು ಮತ್ತು ಸಂದರ್ಭವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಬರೆಯಿರಿ.',
            'ಗಾದೆಮಾತು ವಿಸ್ತರಿಸುವಾಗ ಮೊದಲು ಸರಳ ಅರ್ಥ, ನಂತರ ಜೀವನದ ಉದಾಹರಣೆ ನೀಡಿ.',
            'ಚಿಕ್ಕ ಮತ್ತು ಶುದ್ಧ ಕನ್ನಡ ವಾಕ್ಯಗಳನ್ನು ಬಳಸಿ ಉತ್ತಮ ಅಂಕ ಪಡೆಯಿರಿ.',
          ],
        },
      ],
    };

    /* ----------------------------------------------------------------------
       4. INTERACTIVE 5-QUESTION CHAPTER QUIZZES (One full 5-Q quiz per Subject)
       ---------------------------------------------------------------------- */
    var CHAPTER_QUIZZES = {
      Mathematics: [
        {
          enQ: 'What is the sum of the three interior angles of any triangle?',
          knQ: 'ಯಾವುದೇ ತ್ರಿಭುಜದ ಮೂರು ಒಳಕೋನಗಳ ಮೊತ್ತ ಎಷ್ಟು?',
          enOptions: ['90°', '180°', '270°', '360°'],
          knOptions: ['90°', '180°', '270°', '360°'],
          correctIndex: 1,
          enExp: 'By the angle sum property, every triangle’s interior angles always add up to 180°.',
          knExp: 'ಕೋನಗಳ ಮೊತ್ತದ ನಿಯಮದಂತೆ, ಯಾವುದೇ ತ್ರಿಭುಜದ ಒಳಕೋನಗಳ ಮೊತ್ತ ಯಾವಾಗಲೂ 180° ಆಗಿರುತ್ತದೆ.',
        },
        {
          enQ: 'If a rural school library has 60 books and 1/4 of them are Mathematics books, how many Mathematics books are there?',
          knQ: 'ಶಾಲಾ ಗ್ರಂಥಾಲಯದಲ್ಲಿ 60 ಪುಸ್ತಕಗಳಿದ್ದು, ಅವುಗಳಲ್ಲಿ 1/4 ಭಾಗ ಗಣಿತ ಪುಸ್ತಕಗಳಾದರೆ, ಗಣಿತ ಪುಸ್ತಕಗಳು ಎಷ್ಟು?',
          enOptions: ['10', '12', '15', '20'],
          knOptions: ['10', '12', '15', '20'],
          correctIndex: 2,
          enExp: 'One-fourth of 60 is 60 ÷ 4 = 15 Mathematics books.',
          knExp: '60 ರ ನಾಲ್ಕನೇ ಒಂದು ಭಾಗ ಎಂದರೆ 60 ÷ 4 = 15 ಗಣಿತ ಪುಸ್ತಕಗಳು.',
        },
        {
          enQ: 'Which formula correctly represents the expansion of (a + b)²?',
          knQ: '(a + b)² ನ ಸರಿಯಾದ ವಿಸ್ತೃತ ರೂಪ ಯಾವುದು?',
          enOptions: ['a² + b²', 'a² + 2ab + b²', 'a² - 2ab + b²', '2a + 2b'],
          knOptions: ['a² + b²', 'a² + 2ab + b²', 'a² - 2ab + b²', '2a + 2b'],
          correctIndex: 1,
          enExp: '(a + b)(a + b) multiplies out to a² + ab + ab + b² = a² + 2ab + b².',
          knExp: '(a + b)(a + b) ಗುಣಿಸಿದಾಗ a² + 2ab + b² ದೊರೆಯುತ್ತದೆ.',
        },
        {
          enQ: 'In a right-angled triangle with legs 3 cm and 4 cm, what is the length of the hypotenuse?',
          knQ: '3 ಸೆಂ.ಮೀ ಮತ್ತು 4 ಸೆಂ.ಮೀ ಬಾಹುಗಳಿರುವ ಲಂಬಕೋನ ತ್ರಿಭುಜದ ವಿಕರ್ಣದ ಉದ್ದ ಎಷ್ಟು?',
          enOptions: ['5 cm', '6 cm', '7 cm', '8 cm'],
          knOptions: ['5 ಸೆಂ.ಮೀ', '6 ಸೆಂ.ಮೀ', '7 ಸೆಂ.ಮೀ', '8 ಸೆಂ.ಮೀ'],
          correctIndex: 0,
          enExp: 'By Pythagoras theorem: √(3² + 4²) = √(9 + 16) = √25 = 5 cm.',
          knExp: 'ಪೈಥಾಗೊರಸ್ ಪ್ರಮೇಯದಂತೆ: √(3² + 4²) = √25 = 5 ಸೆಂ.ಮೀ.',
        },
        {
          enQ: 'What is the mean (average) of the five quiz scores: 6, 8, 10, 8, 8?',
          knQ: '6, 8, 10, 8, 8 ಈ ಐದು ಅಂಕಗಳ ಸರಾಸರಿ (Mean) ಎಷ್ಟು?',
          enOptions: ['7', '8', '9', '10'],
          knOptions: ['7', '8', '9', '10'],
          correctIndex: 1,
          enExp: 'Sum = 6 + 8 + 10 + 8 + 8 = 40; Mean = 40 ÷ 5 = 8.',
          knExp: 'ಒಟ್ಟು ಮೊತ್ತ = 40; ಸರಾಸರಿ = 40 ÷ 5 = 8.',
        },
      ],
      Science: [
        {
          enQ: 'Which gas do green plants absorb from the air during photosynthesis?',
          knQ: 'ದ್ಯುತಿಸಂಶ್ಲೇಷಣೆಯ ಸಮಯದಲ್ಲಿ ಹಸಿರು ಸಸ್ಯಗಳು ಗಾಳಿಯಿಂದ ಯಾವ ಅನಿಲವನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತವೆ?',
          enOptions: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'],
          knOptions: ['ಆಮ್ಲಜನಕ', 'ಕಾರ್ಬನ್ ಡೈಆಕ್ಸೈಡ್', 'ಸಾರಜನಕ', 'ಜಲಜನಕ'],
          correctIndex: 1,
          enExp: 'Plants take in carbon dioxide through leaf stomata and release oxygen.',
          knExp: 'ಸಸ್ಯಗಳು ಎಲೆಗಳ ಪತ್ರರಂಧ್ರಗಳ ಮೂಲಕ ಕಾರ್ಬನ್ ಡೈಆಕ್ಸೈಡ್ ಹೀರಿಕೊಂಡು ಆಮ್ಲಜನಕ ಬಿಡುಗಡೆ ಮಾಡುತ್ತವೆ.',
        },
        {
          enQ: 'Which organelle is known as the "powerhouse of the cell"?',
          knQ: 'ಯಾವ ಜೀವಕೋಶದ ಅಂಗವನ್ನು "ಜೀವಕೋಶದ ಶಕ್ತಿಕೇಂದ್ರ" ಎಂದು ಕರೆಯುತ್ತಾರೆ?',
          enOptions: ['Nucleus', 'Ribosome', 'Mitochondria', 'Vacuole'],
          knOptions: ['ನ್ಯೂಕ್ಲಿಯಸ್', 'ರೈಬೋಸೋಮ್', 'ಮೈಟೋಕಾಂಡ್ರಿಯಾ', 'ರಸದಾನಿ'],
          correctIndex: 2,
          enExp: 'Mitochondria release usable cellular energy (ATP) during respiration.',
          knExp: 'ಮೈಟೋಕಾಂಡ್ರಿಯಾ ಉಸಿರಾಟದ ಮೂಲಕ ಜೀವಕೋಶಕ್ಕೆ ಅಗತ್ಯವಾದ ಶಕ್ತಿಯನ್ನು (ATP) ಉತ್ಪಾದಿಸುತ್ತದೆ.',
        },
        {
          enQ: 'What is the SI unit of Force?',
          knQ: 'ಬಲದ (Force) SI ಏಕಮಾನ ಯಾವುದು?',
          enOptions: ['Joule', 'Watt', 'Newton', 'Volt'],
          knOptions: ['ಜೌಲ್', 'ವ್ಯಾಟ್', 'ನ್ಯೂಟನ್', 'ವೋಲ್ಟ್'],
          correctIndex: 2,
          enExp: 'Force is measured in Newtons (N), where F = mass × acceleration.',
          knExp: 'ಬಲವನ್ನು ನ್ಯೂಟನ್ (N) ಏಕಮಾನದಲ್ಲಿ ಅಳೆಯಲಾಗುತ್ತದೆ (F = m × a).',
        },
        {
          enQ: 'According to Ohm’s Law, how are Voltage (V), Current (I), and Resistance (R) related?',
          knQ: 'ಓಮನ ನಿಯಮದ ಪ್ರಕಾರ ವಿಭವಾಂತರ (V), ವಿದ್ಯುತ್ ಪ್ರವಾಹ (I) ಮತ್ತು ರೋಧ (R) ನಡುವಿನ ಸಂಬಂಧ ಯಾವುದು?',
          enOptions: ['V = I × R', 'V = I + R', 'V = R / I', 'V = I - R'],
          knOptions: ['V = I × R', 'V = I + R', 'V = R / I', 'V = I - R'],
          correctIndex: 0,
          enExp: 'Ohm’s Law states that V = I × R at constant temperature.',
          knExp: 'ಸ್ಥಿರ ತಾಪಮಾನದಲ್ಲಿ ವಿಭವಾಂತರವು ವಿದ್ಯುತ್ ಪ್ರವಾಹ ಮತ್ತು ರೋಧದ ಗುಣಲಬ್ಧಕ್ಕೆ ಸಮ (V = I × R).',
        },
        {
          enQ: 'What color does blue litmus paper turn when dipped in lemon juice (an acid)?',
          knQ: 'ನಿಂಬೆ ರಸದಂತಹ ಆಮ್ಲದಲ್ಲಿ ಅದ್ದಿದಾಗ ನೀಲಿ ಲಿಟ್ಮಸ್ ಕಾಗದ ಯಾವ ಬಣ್ಣಕ್ಕೆ ತಿರುಗುತ್ತದೆ?',
          enOptions: ['Green', 'Red', 'Yellow', 'Black'],
          knOptions: ['ಹಸಿರು', 'ಕೆಂಪು', 'ಹಳದಿ', 'ಕಪ್ಪು'],
          correctIndex: 1,
          enExp: 'Acids such as citric acid in lemon juice always turn blue litmus paper red.',
          knExp: 'ನಿಂಬೆ ರಸದಲ್ಲಿರುವ ಸಿಟ್ರಿಕ್ ಆಮ್ಲವು ನೀಲಿ ಲಿಟ್ಮಸ್ ಕಾಗದವನ್ನು ಕೆಂಪು ಬಣ್ಣಕ್ಕೆ ತಿರುಗಿಸುತ್ತದೆ.',
        },
      ],
      'Social Studies': [
        {
          enQ: 'On which date did the Constitution of India come into force?',
          knQ: 'ಭಾರತದ ಸಂವಿಧಾನ ಯಾವ ದಿನಾಂಕದಂದು ಜಾರಿಗೆ ಬಂದಿತು?',
          enOptions: ['15 August 1947', '26 January 1950', '2 October 1948', '14 November 1950'],
          knOptions: ['15 ಆಗಸ್ಟ್ 1947', '26 ಜನವರಿ 1950', '2 ಅಕ್ಟೋಬರ್ 1948', '14 ನವೆಂಬರ್ 1950'],
          correctIndex: 1,
          enExp: 'India celebrates Republic Day on 26 January because the Constitution took effect on 26 January 1950.',
          knExp: '26 ಜನವರಿ 1950 ರಂದು ಭಾರತದ ಸಂವಿಧಾನ ಜಾರಿಗೆ ಬಂದಿತು; ಇದನ್ನು ಗಣರಾಜ್ಯೋತ್ಸವವಾಗಿ ಆಚರಿಸುತ್ತೇವೆ.',
        },
        {
          enQ: 'Which local body manages village roads, drinking water, and primary community needs?',
          knQ: 'ಗ್ರಾಮದ ರಸ್ತೆಗಳು, ಕುಡಿಯುವ ನೀರು ಮತ್ತು ಮೂಲಭೂತ ಸೌಲಭ್ಯಗಳನ್ನು ಯಾವ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆ ನೋಡಿಕೊಳ್ಳುತ್ತದೆ?',
          enOptions: ['Gram Panchayat', 'High Court', 'Reserve Bank', 'Parliament'],
          knOptions: ['ಗ್ರಾಮ ಪಂಚಾಯತ್', 'ಹೈಕೋರ್ಟ್', 'ರಿಸರ್ವ್ ಬ್ಯಾಂಕ್', 'ಸಂಸತ್ತು'],
          correctIndex: 0,
          enExp: 'The Gram Panchayat is the foundational village-level tier of Panchayat Raj.',
          knExp: 'ಗ್ರಾಮ ಪಂಚಾಯತ್ ಗ್ರಾಮೀಣ ಸ್ವಯಂ ಆಡಳಿತದ ಪ್ರಮುಖ ಸ್ಥಳೀಯ ಸಂಸ್ಥೆಯಾಗಿದೆ.',
        },
        {
          enQ: 'Which soil type is best suited for growing cotton because it retains moisture well?',
          knQ: 'ತೇವಾಂಶವನ್ನು ಚೆನ್ನಾಗಿ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವ ಮತ್ತು ಹತ್ತಿ ಬೆಳೆಗೆ ಅತ್ಯಂತ ಸೂಕ್ತವಾದ ಮಣ್ಣು ಯಾವುದು?',
          enOptions: ['Sandy Soil', 'Black Soil (Regur)', 'Mountain Soil', 'Saline Soil'],
          knOptions: ['ಮರಳು ಮಣ್ಣು', 'ಕಪ್ಪು ಮಣ್ಣು', 'ಪರ್ವತ ಮಣ್ಣು', 'ಲವಣ ಮಣ್ಣು'],
          correctIndex: 1,
          enExp: 'Black soil (Regur soil) is rich in clay and moisture retention, ideal for cotton.',
          knExp: 'ಕಪ್ಪು ಮಣ್ಣು ತೇವಾಂಶವನ್ನು ದೀರ್ಘಕಾಲ ಹಿಡಿದಿಟ್ಟುಕೊಳ್ಳುವುದರಿಂದ ಹತ್ತಿ ಬೆಳೆಗೆ ಅತ್ಯುತ್ತಮವಾಗಿದೆ.',
        },
        {
          enQ: 'Hampi was the historic capital city of which famous South Indian empire?',
          knQ: 'ಹಂಪಿ ಯಾವ ಪ್ರಸಿದ್ಧ ದಕ್ಷಿಣ ಭಾರತದ ಸಾಮ್ರಾಜ್ಯದ ರಾಜಧಾನಿಯಾಗಿತ್ತು?',
          enOptions: ['Maurya Empire', 'Vijayanagara Empire', 'Gupta Empire', 'Mughal Empire'],
          knOptions: ['ಮೌರ್ಯ ಸಾಮ್ರಾಜ್ಯ', 'ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯ', 'ಗುಪ್ತ ಸಾಮ್ರಾಜ್ಯ', 'ಮೊಘಲ್ ಸಾಮ್ರಾಜ್ಯ'],
          correctIndex: 1,
          enExp: 'Hampi on the banks of the Tungabhadra river was the flourishing capital of Vijayanagara.',
          knExp: 'ತುಂಗಭದ್ರಾ ನದಿ ತೀರದ ಹಂಪಿ ವಿಜಯನಗರ ಸಾಮ್ರಾಜ್ಯದ ವೈಭವಯುತ ರಾಜಧಾನಿಯಾಗಿತ್ತು.',
        },
        {
          enQ: 'Which method helps recharge rural groundwater levels during the monsoon?',
          knQ: 'ಮಳೆಗಾಲದಲ್ಲಿ ಗ್ರಾಮೀಣ ಅಂತರ್ಜಲ ಮಟ್ಟವನ್ನು ಹೆಚ್ಚಿಸಲು ಯಾವ ವಿಧಾನ ಸಹಾಯ ಮಾಡುತ್ತದೆ?',
          enOptions: ['Rainwater Harvesting', 'Deforestation', 'Open Burning', 'Plastic Dumping'],
          knOptions: ['ಮಳೆನೀರು ಕೊಯ್ಲು', 'ಅರಣ್ಯ ನಾಶ', 'ತೆರೆದ ಸುಡುವಿಕೆ', 'ಪ್ಲಾಸ್ಟಿಕ್ ಎಸೆಯುವುದು'],
          correctIndex: 0,
          enExp: 'Rainwater harvesting captures monsoon runoff and lets water percolate back into underground aquifers.',
          knExp: 'ಮಳೆನೀರು ಕೊಯ್ಲು ಮಳೆನೀರನ್ನು ಸಂಗ್ರಹಿಸಿ ಭೂಮಿಯೊಳಗಿನ ಅಂತರ್ಜಲ ಮರುಪೂರಣಕ್ಕೆ ನೆರವಾಗುತ್ತದೆ.',
        },
      ],
      English: [
        {
          enQ: 'Choose the correct Simple Present sentence:',
          knQ: 'ಸರಿಯಾದ Simple Present ವಾಕ್ಯವನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
          enOptions: [
            'She go to school every day.',
            'She goes to school every day.',
            'She going to school every day.',
            'She gone to school every day.',
          ],
          knOptions: [
            'She go to school every day.',
            'She goes to school every day.',
            'She going to school every day.',
            'She gone to school every day.',
          ],
          correctIndex: 1,
          enExp: 'With third-person singular subjects (he/she/it), add -es/-s in Simple Present: "She goes".',
          knExp: 'he/she/it ಬಂದಾಗ Simple Present ನಲ್ಲಿ ಕ್ರಿಯಾಪದಕ್ಕೆ -es ಸೇರಿಸಬೇಕು ("She goes").',
        },
        {
          enQ: 'Select the correct Question Tag: "Ravi studies science well, ____?"',
          knQ: 'ಸರಿಯಾದ Question Tag ಆಯ್ಕೆಮಾಡಿ: "Ravi studies science well, ____?"',
          enOptions: ['does he', 'doesn’t he', 'isn’t he', 'wasn’t he'],
          knOptions: ['does he', 'doesn’t he', 'isn’t he', 'wasn’t he'],
          correctIndex: 1,
          enExp: 'A positive Simple Present statement takes a negative "doesn’t" tag for singular subjects.',
          knExp: 'ಧನಾತ್ಮಕ Simple Present ವಾಕ್ಯಕ್ಕೆ ಋಣಾತ್ಮಕ "doesn’t he" ಟ್ಯಾಗ್ ಬಳಸಲಾಗುತ್ತದೆ.',
        },
        {
          enQ: 'Which sentence is in the Passive Voice?',
          knQ: 'ಈ ಕೆಳಗಿನವುಗಳಲ್ಲಿ Passive Voice ನಲ್ಲಿರುವ ವಾಕ್ಯ ಯಾವುದು?',
          enOptions: [
            'The teacher praised the student.',
            'The student solved the sum.',
            'The letter was written by Ananya.',
            'Birds fly across the sky.',
          ],
          knOptions: [
            'The teacher praised the student.',
            'The student solved the sum.',
            'The letter was written by Ananya.',
            'Birds fly across the sky.',
          ],
          correctIndex: 2,
          enExp: 'Passive voice uses "be + V3" ("was written") with the receiver as the subject.',
          knExp: '"was written" ಎಂಬುದು be + V3 ರೂಪವಾಗಿದ್ದು, ಇದು Passive Voice ಆಗಿದೆ.',
        },
        {
          enQ: 'Choose the right preposition: "Our village school opens ____ 9:30 AM."',
          knQ: 'ಸರಿಯಾದ preposition ಆಯ್ಕೆಮಾಡಿ: "Our village school opens ____ 9:30 AM."',
          enOptions: ['in', 'on', 'at', 'by'],
          knOptions: ['in', 'on', 'at', 'by'],
          correctIndex: 2,
          enExp: 'Use "at" for exact clock times such as at 9:30 AM or at noon.',
          knExp: 'ನಿಖರವಾದ ಸಮಯವನ್ನು ಸೂಚಿಸಲು ಯಾವಾಗಲೂ "at" ಬಳಸಲಾಗುತ್ತದೆ (at 9:30 AM).',
        },
        {
          enQ: 'Which figure of speech is used in "Her smile is as bright as the morning sun"?',
          knQ: '"Her smile is as bright as the morning sun" ಇದರಲ್ಲಿರುವ Figure of Speech ಯಾವುದು?',
          enOptions: ['Simile', 'Alliteration', 'Personification', 'Irony'],
          knOptions: ['Simile (ಉಪಮೆ)', 'Alliteration', 'Personification', 'Irony'],
          correctIndex: 0,
          enExp: 'A Simile compares two things directly using the words "as" or "like".',
          knExp: '"as" ಅಥವಾ "like" ಬಳಸಿ ಎರಡು ವಸ್ತುಗಳನ್ನು ಹೋಲಿಸುವುದನ್ನು Simile ಎನ್ನುತ್ತಾರೆ.',
        },
      ],
      Kannada: [
        {
          enQ: 'How many Swaragalu (vowels) are there in modern Kannada Varnamale?',
          knQ: 'ಆಧುನಿಕ ಕನ್ನಡ ವರ್ಣಮಾಲೆಯಲ್ಲಿ ಎಷ್ಟು ಸ್ವರಗಳಿವೆ?',
          enOptions: ['10', '13', '16', '25'],
          knOptions: ['10', '13', '16', '25'],
          correctIndex: 1,
          enExp: 'Modern Kannada Varnamale has 13 Swaragalu (ಅ to ಔ).',
          knExp: 'ಆಧುನಿಕ ಕನ್ನಡ ವರ್ಣಮಾಲೆಯಲ್ಲಿ ಅ ಇಂದ ಔ ವರೆಗೆ ಒಟ್ಟು 13 ಸ್ವರಗಳಿವೆ.',
        },
        {
          enQ: 'Which Sandhi occurs in "ಮಾತು + ಇಲ್ಲ = ಮಾತಿಲ್ಲ"?',
          knQ: '"ಮಾತು + ಇಲ್ಲ = ಮಾತಿಲ್ಲ" ಇದು ಯಾವ ಸಂಧಿಗೆ ಉದಾಹರಣೆಯಾಗಿದೆ?',
          enOptions: ['Lopa Sandhi (ಲೋಪ ಸಂಧಿ)', 'Agama Sandhi (ಆಗಮ ಸಂಧಿ)', 'Adesha Sandhi (ಆದೇಶ ಸಂಧಿ)', 'Guna Sandhi (ಗುಣ ಸಂಧಿ)'],
          knOptions: ['ಲೋಪ ಸಂಧಿ', 'ಆಗಮ ಸಂಧಿ', 'ಆದೇಶ ಸಂಧಿ', 'ಗುಣ ಸಂಧಿ'],
          correctIndex: 0,
          enExp: 'The ending vowel "ಉ" in ಮಾತು drops out when joining ಇಲ್ಲ, making it Lopa Sandhi.',
          knExp: 'ಪೂರ್ವಪದದ ಕೊನೆಯ "ಉ" ಸ್ವರ ಲೋಪವಾಗಿರುವುದರಿಂದ ಇದು ಲೋಪ ಸಂಧಿಯಾಗಿದೆ.',
        },
        {
          enQ: 'Identify the Vibhakti Pratyaya in the word "ಶಾಲೆಯಲ್ಲಿ" (in the school):',
          knQ: '"ಶಾಲೆಯಲ್ಲಿ" ಎಂಬ ಪದದಲ್ಲಿರುವ ವಿಭಕ್ತಿ ಪ್ರತ್ಯಯ ಯಾವುದು?',
          enOptions: ['Prathama (ಪ್ರಥಮಾ)', 'Dwitiya (ದ್ವಿತೀಯಾ)', 'Chaturthi (ಚತುರ್ಥೀ)', 'Saptami (ಸಪ್ತಮೀ)'],
          knOptions: ['ಪ್ರಥಮಾ', 'ದ್ವಿತೀಯಾ', 'ಚತುರ್ಥೀ', 'ಸಪ್ತಮೀ'],
          correctIndex: 3,
          enExp: 'The suffix "-ಅಲ್ಲಿ" denotes location and belongs to Saptami Vibhakti.',
          knExp: '"ಅಲ್ಲಿ" ಪ್ರತ್ಯಯವು ಸ್ಥಳವನ್ನು ಸೂಚಿಸುವ ಸಪ್ತಮೀ ವಿಭಕ್ತಿಯಾಗಿದೆ.',
        },
        {
          enQ: 'What is the Tadbhava form of the Tatsama word "ವಿದ್ಯೆ" (Vidye)?',
          knQ: '"ವಿದ್ಯೆ" ಎಂಬ ತತ್ಸಮ ಪದದ ತದ್ಭವ ರೂಪ ಯಾವುದು?',
          enOptions: ['ಬಿಜ್ಜೆ (Bijje)', 'ವಿದ್ಯಾರ್ಥಿ', 'ಶಾಲೆ', 'ಪುಸ್ತಕ'],
          knOptions: ['ಬಿಜ್ಜೆ', 'ವಿದ್ಯಾರ್ಥಿ', 'ಶಾಲೆ', 'ಪುಸ್ತಕ'],
          correctIndex: 0,
          enExp: '"ಬಿಜ್ಜೆ" is the classic Kannada Tadbhava form derived from Tatsama "ವಿದ್ಯೆ".',
          knExp: 'ತತ್ಸಮ "ವಿದ್ಯೆ" ಪದದ ಪ್ರಸಿದ್ಧ ತದ್ಭವ ರೂಪ "ಬಿಜ್ಜೆ" ಆಗಿದೆ.',
        },
        {
          enQ: 'Which Kannada literary form was popularized by Basavanna and Akka Mahadevi?',
          knQ: 'ಬಸವಣ್ಣ ಮತ್ತು ಅಕ್ಕಮಹಾದೇವಿ ಅವರು ಜನಪ್ರಿಯಗೊಳಿಸಿದ ಕನ್ನಡ ಸಾಹಿತ್ಯ ಪ್ರಕಾರ ಯಾವುದು?',
          enOptions: ['Vachana Sahitya (ವಚನ ಸಾಹಿತ್ಯ)', 'Ragale', 'Sangatya', 'Champu'],
          knOptions: ['ವಚನ ಸಾಹಿತ್ಯ', 'ರಗಳೆ', 'ಸಾಂಗತ್ಯ', 'ಚಂಪೂ'],
          correctIndex: 0,
          enExp: '12th-century Sharana poets composed Vachanas in simple, accessible Kannada for all people.',
          knExp: '12ನೇ ಶತಮಾನದ ಶರಣರು ಎಲ್ಲರಿಗೂ ಅರ್ಥವಾಗುವ ಸರಳ ಕನ್ನಡದಲ್ಲಿ ವಚನ ಸಾಹಿತ್ಯವನ್ನು ರಚಿಸಿದರು.',
        },
      ],
    };

    /* ----------------------------------------------------------------------
       5. APPLICATION STATE & LOCALSTORAGE HELPERS
       ---------------------------------------------------------------------- */
    var initialHubSelection = RuralRiseLogic.parseHubQueryParams(
      window.location ? window.location.search : ''
    );
    var state = {
      lang: 'en',
      selectedClass: initialHubSelection.selectedClass,
      selectedSubject: initialHubSelection.selectedSubject,
      activeVideoLessonId: null,
      completedLessonIds: loadCompletedLessons(),
      currentNoteCard: null,
      quizSubmitted: false,
      loginRole: 'student',
      lastFocusedElement: null,
    };

    function loadCompletedLessons() {
      try {
        var raw = window.localStorage.getItem(COMPLETED_STORAGE_KEY);
        if (!raw) {
          return [];
        }
        var parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
      } catch (err) {
        return [];
      }
    }

    function saveCompletedLessons(ids) {
      try {
        window.localStorage.setItem(COMPLETED_STORAGE_KEY, JSON.stringify(ids));
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    /* LocalStorage keys for Student Profile, Quiz Marks & Frontend Auth Session */
    var STUDENT_PROFILE_KEY = 'ruralrise_student_profile_v1';
    var QUIZ_SCORES_KEY = 'ruralrise_student_quiz_scores_v1';
    var AUTH_SESSION_KEY = 'ruralrise_auth_session_v1';

    function loadStudentProfile() {
      var defaultProfile = {
        name: 'Aarav K. (Current Session)',
        studentClass: state.selectedClass || '6',
        email: 'aarav.student@vidyanova.edu.in',
      };
      try {
        var raw = window.localStorage.getItem(STUDENT_PROFILE_KEY);
        if (!raw) {
          return defaultProfile;
        }
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          return {
            name: parsed.name || defaultProfile.name,
            studentClass: parsed.studentClass || defaultProfile.studentClass,
            email: parsed.email || defaultProfile.email,
          };
        }
        return defaultProfile;
      } catch (err) {
        return defaultProfile;
      }
    }

    function saveStudentProfile(profile) {
      try {
        window.localStorage.setItem(STUDENT_PROFILE_KEY, JSON.stringify(profile));
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    function loadQuizScores() {
      try {
        var raw = window.localStorage.getItem(QUIZ_SCORES_KEY);
        if (!raw) {
          return {};
        }
        var parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch (err) {
        return {};
      }
    }

    function saveStudentQuizScore(classNum, subjectName, score, total) {
      var scores = loadQuizScores();
      var subjectKey = String(subjectName || 'Mathematics')
        .toLowerCase()
        .replace(/\s+/g, '-');
      var entryKey = String(classNum || '6') + '-' + subjectKey;
      scores[entryKey] = {
        score: score,
        total: total,
        percent: total > 0 ? Math.round((score / total) * 100) : 0,
        updatedAt: new Date().toISOString(),
      };
      try {
        window.localStorage.setItem(QUIZ_SCORES_KEY, JSON.stringify(scores));
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    function loadAuthSession() {
      try {
        var raw = window.localStorage.getItem(AUTH_SESSION_KEY);
        if (!raw) {
          return null;
        }
        var parsed = JSON.parse(raw);
        return parsed && parsed.role ? parsed : null;
      } catch (err) {
        return null;
      }
    }

    function saveAuthSession(session) {
      try {
        window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(session));
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    function clearAuthSession() {
      try {
        window.localStorage.removeItem(AUTH_SESSION_KEY);
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    var THEME_STORAGE_KEY = 'ruralrise_theme_v1';
    var themeToggleBtn = document.getElementById('theme-toggle-btn');
    var themeToggleLabel = document.getElementById('theme-toggle-label');
    var moonIconEl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-icon-moon') : null;
    var sunIconEl = themeToggleBtn ? themeToggleBtn.querySelector('.theme-icon-sun') : null;

    function loadSavedTheme() {
      try {
        return window.localStorage.getItem(THEME_STORAGE_KEY);
      } catch (err) {
        return null;
      }
    }

    function saveThemePreference(theme) {
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
      } catch (err) {
        // Ignore storage restrictions in private browsing modes
      }
    }

    function applyTheme(theme) {
      var isDark = theme === 'dark';
      document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');

      if (themeToggleBtn) {
        themeToggleBtn.setAttribute('aria-pressed', String(isDark));
        themeToggleBtn.setAttribute(
          'aria-label',
          isDark
            ? 'Switch to light theme'
            : 'Switch to high-contrast dark mode'
        );
      }
      if (themeToggleLabel) {
        themeToggleLabel.textContent = isDark ? 'Light' : 'Dark';
      }
      if (moonIconEl) {
        if (isDark) {
          moonIconEl.setAttribute('hidden', '');
        } else {
          moonIconEl.removeAttribute('hidden');
        }
      }
      if (sunIconEl) {
        if (isDark) {
          sunIconEl.removeAttribute('hidden');
        } else {
          sunIconEl.setAttribute('hidden', '');
        }
      }
    }

    var activeTheme = RuralRiseLogic.resolveInitialTheme(loadSavedTheme());
    applyTheme(activeTheme);

    if (themeToggleBtn) {
      themeToggleBtn.addEventListener('click', function () {
        activeTheme = RuralRiseLogic.getNextTheme(activeTheme);
        applyTheme(activeTheme);
        saveThemePreference(activeTheme);
      });
    }

    /* ----------------------------------------------------------------------
       6. MOBILE NAVIGATION & ACTIVE SECTION HIGHLIGHTING
       ---------------------------------------------------------------------- */
    var menuToggleBtn = document.getElementById('mobile-menu-toggle');
    var mobileNavDrawer = document.getElementById('mobile-nav-drawer');

    function setMobileMenuOpen(isOpen) {
      if (!menuToggleBtn || !mobileNavDrawer) {
        return;
      }
      menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
      menuToggleBtn.setAttribute(
        'aria-label',
        isOpen ? 'Close navigation menu' : 'Open navigation menu'
      );
      mobileNavDrawer.hidden = !isOpen;
    }

    if (menuToggleBtn && mobileNavDrawer) {
      menuToggleBtn.addEventListener('click', function () {
        var isOpen = menuToggleBtn.getAttribute('aria-expanded') === 'true';
        setMobileMenuOpen(!isOpen);
      });

      mobileNavDrawer.querySelectorAll('a, button').forEach(function (el) {
        el.addEventListener('click', function () {
          setMobileMenuOpen(false);
        });
      });
    }

    var navLinks = document.querySelectorAll('.primary-nav .nav-link');
    var homeSectionEl = document.getElementById('home');
    var trackedSectionIds = ['home', 'about', 'features', 'contact'];

    // Only run section scroll spy on the Landing Page (index.html)
    function updateActiveNavLink() {
      if (!homeSectionEl) {
        return;
      }
      var scrollPos = window.scrollY + 130;
      var activeId = 'home';

      trackedSectionIds.forEach(function (id) {
        var sectionEl = document.getElementById(id);
        if (sectionEl && sectionEl.offsetTop <= scrollPos) {
          activeId = id;
        }
      });

      navLinks.forEach(function (link) {
        var href = link.getAttribute('href') || '';
        var isHashLink = href.indexOf('#') === 0;
        var hrefId = isHashLink ? href.replace('#', '') : '';
        link.classList.toggle('active', isHashLink && hrefId === activeId);
      });
    }

    if (homeSectionEl) {
      window.addEventListener('scroll', updateActiveNavLink, { passive: true });
      updateActiveNavLink();
    }

    /* ----------------------------------------------------------------------
       7. LEARNING HUB RENDERING (LANGUAGE, CLASS, SUBJECT, PROGRESS, VIDEO, NOTES)
       ---------------------------------------------------------------------- */
    var langPillButtons = document.querySelectorAll('.lang-pill-btn');
    var classCardButtons = document.querySelectorAll('.class-card-btn');
    var subjectPillButtons = document.querySelectorAll('.subject-pill-btn');

    var hubBreadcrumbHomeEl = document.getElementById('hub-breadcrumb-home');
    var hubBreadcrumbCurrentEl = document.getElementById('hub-breadcrumb-current');
    var hubKickerEl = document.getElementById('hub-kicker');
    var hubTitleEl = document.getElementById('hub-title');
    var hubSubtitleEl = document.getElementById('hub-subtitle');
    var hubLangLabelEl = document.getElementById('hub-lang-label');
    var hubStep1LabelEl = document.getElementById('hub-step1-label');
    var hubStep2LabelEl = document.getElementById('hub-step2-label');
    var hubStep3LabelEl = document.getElementById('hub-step3-label');

    var activeSubjectHeadingEl = document.getElementById('active-subject-heading');
    var openChapterQuizBtn = document.getElementById('open-chapter-quiz-btn');
    var downloadProgressPdfBtn = document.getElementById('download-progress-pdf-btn');
    var downloadProgressPdfLabel = document.getElementById('download-progress-pdf-label');
    var progressStatusTextEl = document.getElementById('progress-status-text');
    var progressSavedHintEl = document.getElementById('progress-saved-hint');
    var progressBarEl = document.getElementById('subject-progress-bar');
    var progressFillEl = document.getElementById('subject-progress-fill');

    var videoPlaceholderEl = document.getElementById('video-placeholder');
    var videoIframeWrapEl = document.getElementById('video-iframe-wrap');
    var youtubePlayerMountEl = document.getElementById('lesson-youtube-player');
    var playerReadyKickerEl = document.getElementById('player-ready-kicker');
    var playerReadyTitleEl = document.getElementById('player-ready-title');
    var playFirstLessonBtn = document.getElementById('play-first-lesson-btn');
    var activeVideoMetaEl = document.getElementById('active-video-meta');
    var activeVideoTitleEl = document.getElementById('active-video-title');
    var activeVideoDescEl = document.getElementById('active-video-desc');

    var lessonToastEl = document.getElementById('lesson-complete-toast');
    var lessonToastTextEl = document.getElementById('lesson-complete-toast-text');
    var lessonToastCloseBtn = document.getElementById('lesson-toast-close-btn');
    var lessonToastTimer = null;

    // Live YouTube IFrame API player instance and loading state
    var ytPlayer = null;
    var isYtPlayerReady = false;
    var pendingVideoLesson = null;

    var lessonListHeadingEl = document.getElementById('lesson-list-heading');
    var lessonListCountEl = document.getElementById('lesson-list-count');
    var videoLessonListEl = document.getElementById('video-lesson-list');

    var notesKickerEl = document.getElementById('notes-kicker');
    var notesSectionTitleEl = document.getElementById('notes-section-title');
    var notesSectionDescEl = document.getElementById('notes-section-desc');
    var bandwidthNoteEl = document.getElementById('bandwidth-note');
    var downloadSubjectPdfBtn = document.getElementById('download-subject-pdf-btn');
    var downloadSubjectPdfLabel = document.getElementById('download-subject-pdf-label');
    var pdfDownloadStatusEl = document.getElementById('pdf-download-status');
    var notesModalPdfBtn = document.getElementById('notes-modal-pdf-btn');
    var revisionNotesGridEl = document.getElementById('revision-notes-grid');

    /**
     * Translates static headings, class cards, and subject pills using HUB_TRANSLATIONS.
     */
    function applyLanguageTranslations() {
      var t = HUB_TRANSLATIONS[state.lang];
      var subjectDisplay = t.subjects[state.selectedSubject] || state.selectedSubject;
      var pdfAriaLabel =
        t.downloadPdfBtn +
        ': ' +
        t.classPrefix +
        ' ' +
        state.selectedClass +
        ' ' +
        subjectDisplay;

      if (hubBreadcrumbHomeEl) hubBreadcrumbHomeEl.textContent = t.breadcrumbHome;
      if (hubBreadcrumbCurrentEl) hubBreadcrumbCurrentEl.textContent = t.breadcrumbCurrent;
      if (hubKickerEl) hubKickerEl.textContent = t.kicker;
      if (hubTitleEl) hubTitleEl.textContent = t.title;
      if (hubSubtitleEl) hubSubtitleEl.textContent = t.subtitle;
      if (hubLangLabelEl) hubLangLabelEl.textContent = t.langLabel;
      if (hubStep1LabelEl) hubStep1LabelEl.textContent = t.step1Label;
      if (hubStep2LabelEl) hubStep2LabelEl.textContent = t.step2Label;
      if (hubStep3LabelEl) hubStep3LabelEl.textContent = t.step3Label;
      if (openChapterQuizBtn) openChapterQuizBtn.textContent = t.takeQuizBtn;
      if (downloadProgressPdfLabel) downloadProgressPdfLabel.textContent = t.downloadPdfBtn;
      if (downloadProgressPdfBtn) downloadProgressPdfBtn.setAttribute('aria-label', pdfAriaLabel);
      if (progressSavedHintEl) progressSavedHintEl.textContent = t.progressSavedHint;
      if (playerReadyKickerEl) playerReadyKickerEl.textContent = t.playerReadyKicker;
      if (playerReadyTitleEl) playerReadyTitleEl.textContent = t.playerReadyTitle;
      if (playFirstLessonBtn) playFirstLessonBtn.textContent = t.watchFirstLesson;
      if (lessonListHeadingEl) lessonListHeadingEl.textContent = t.lessonListHeading;
      if (notesKickerEl) notesKickerEl.textContent = t.notesKicker;
      if (notesSectionTitleEl) notesSectionTitleEl.textContent = t.notesTitle;
      if (notesSectionDescEl) notesSectionDescEl.textContent = t.notesDesc;
      if (bandwidthNoteEl) bandwidthNoteEl.textContent = t.bandwidthNote;
      if (downloadSubjectPdfLabel) downloadSubjectPdfLabel.textContent = t.downloadPdfBtn;
      if (downloadSubjectPdfBtn) downloadSubjectPdfBtn.setAttribute('aria-label', pdfAriaLabel);
      if (notesModalPdfBtn) notesModalPdfBtn.textContent = t.downloadSubjectPdfShort;
      if (pdfDownloadStatusEl && !pdfDownloadStatusEl.hidden && state.lastPdfDownload) {
        pdfDownloadStatusEl.textContent = t.formatPdfDownloaded(
          state.lastPdfDownload.filename,
          state.lastPdfDownload.sizeKb
        );
      }

      // Translate Class 6 - Class 10 buttons
      classCardButtons.forEach(function (btn) {
        var classNum = btn.getAttribute('data-class');
        var labelEl = btn.querySelector('[data-class-label]');
        var metaEl = btn.querySelector('[data-class-meta]');
        if (labelEl) {
          labelEl.textContent = t.classPrefix + ' ' + classNum;
        }
        if (metaEl && t.classMeta[classNum]) {
          metaEl.textContent = t.classMeta[classNum];
        }
      });

      // Translate Subject Pills
      subjectPillButtons.forEach(function (btn) {
        var subj = btn.getAttribute('data-subject');
        if (t.subjects[subj]) {
          btn.textContent = t.subjects[subj];
        }
      });

      // Keep language pill active states synced
      langPillButtons.forEach(function (btn) {
        var isCurrent = btn.getAttribute('data-lang') === state.lang;
        btn.classList.toggle('active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
      });
    }

    /**
     * Updates the animated Subject Completion Progress Bar for the active Class + Subject.
     */
    function updateSubjectProgressUI(lessons) {
      var t = HUB_TRANSLATIONS[state.lang];
      var stats = RuralRiseLogic.calculateSubjectProgress(
        lessons,
        state.completedLessonIds
      );

      if (progressStatusTextEl) {
        progressStatusTextEl.textContent = t.formatProgress(
          stats.completed,
          stats.total,
          stats.percent
        );
      }
      if (progressFillEl) {
        progressFillEl.style.width = stats.percent + '%';
      }
      if (progressBarEl) {
        progressBarEl.setAttribute('aria-valuenow', String(stats.percent));
      }
    }

    /**
     * Hides the friendly lesson-completion toast notification cleanly.
     */
    function hideLessonToast() {
      if (!lessonToastEl) {
        return;
      }
      if (lessonToastTimer) {
        window.clearTimeout(lessonToastTimer);
        lessonToastTimer = null;
      }
      lessonToastEl.classList.remove('is-visible');
      lessonToastEl.hidden = true;
    }

    /**
     * Shows a friendly confirmation toast when a student completes a video lesson.
     * @param {string} message
     */
    function showLessonToast(message) {
      if (!lessonToastEl || !lessonToastTextEl) {
        return;
      }
      if (lessonToastTimer) {
        window.clearTimeout(lessonToastTimer);
      }
      lessonToastTextEl.textContent = message;
      lessonToastEl.hidden = false;
      // Trigger smooth fade/slide-in transition on the next animation frame
      window.requestAnimationFrame(function () {
        lessonToastEl.classList.add('is-visible');
      });
      lessonToastTimer = window.setTimeout(function () {
        hideLessonToast();
      }, 4500);
    }

    if (lessonToastCloseBtn) {
      lessonToastCloseBtn.addEventListener('click', hideLessonToast);
    }

    /**
     * Automatically marks the currently watched lesson as completed when its
     * YouTube video finishes playing all the way to the end.
     */
    function markActiveLessonCompletedFromVideo() {
      var lessonId = state.activeVideoLessonId;
      if (!lessonId) {
        return;
      }

      var t = HUB_TRANSLATIONS[state.lang];
      var lessons = getLessonsForSelection(state.selectedClass, state.selectedSubject);

      // 1. Find the current lesson's checkbox in the DOM and tick it automatically
      var checkboxEl = document.getElementById('complete-' + lessonId);
      if (checkboxEl) {
        checkboxEl.checked = true;
        var lessonRow = checkboxEl.closest('.lesson-item');
        if (lessonRow) {
          lessonRow.classList.add('is-completed');
        }
        var labelSpan = checkboxEl.parentElement
          ? checkboxEl.parentElement.querySelector('span')
          : null;
        if (labelSpan) {
          labelSpan.textContent = t.completedLabel;
        }
      }

      // 2. Save the completed lesson ID to localStorage
      state.completedLessonIds = RuralRiseLogic.toggleCompletedLesson(
        state.completedLessonIds,
        lessonId,
        true
      );
      saveCompletedLessons(state.completedLessonIds);

      // 3. Recalculate and smoothly animate the Subject Completion Progress Bar
      updateSubjectProgressUI(lessons);

      // 4. Show a friendly confirmation toast notification
      showLessonToast(t.lessonCompletedToast);
    }

    /**
     * Handles YouTube player playback state changes fired by the IFrame API.
     * YouTube passes event.data as a numeric state code:
     *   -1 = unstarted, 0 = YT.PlayerState.ENDED, 1 = PLAYING, 2 = PAUSED, 3 = BUFFERING
     * When event.data === YT.PlayerState.ENDED, the student finished the entire video.
     */
    function handleYouTubePlayerStateChange(event) {
      var playerState = window.YT ? window.YT.PlayerState : null;
      if (
        event &&
        RuralRiseLogic.isYouTubeVideoEnded(event.data, playerState)
      ) {
        markActiveLessonCompletedFromVideo();
      }
    }

    /**
     * Updates the accessible iframe title attribute on the YouTube API player.
     */
    function syncYouTubeIframeTitle(lesson) {
      if (!ytPlayer || typeof ytPlayer.getIframe !== 'function' || !lesson) {
        return;
      }
      var iframeEl = ytPlayer.getIframe();
      if (iframeEl) {
        iframeEl.setAttribute(
          'title',
          (state.lang === 'kn' ? lesson.knTitle : lesson.enTitle) + ' \u2014 VidyaNova'
        );
      }
    }

    /**
     * Creates the official YouTube IFrame API player using new YT.Player(...)
     * inside the #lesson-youtube-player container.
     */
    function createYouTubePlayer(lesson) {
      if (!youtubePlayerMountEl || !window.YT || typeof window.YT.Player !== 'function') {
        return;
      }
      var videoId = RuralRiseLogic.extractYouTubeVideoId(lesson.videoUrl);
      if (!videoId) {
        return;
      }

      isYtPlayerReady = false;
      ytPlayer = new window.YT.Player('lesson-youtube-player', {
        width: '100%',
        height: '100%',
        videoId: videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: function (event) {
            isYtPlayerReady = true;
            syncYouTubeIframeTitle(lesson);

            // If the student clicked another lesson while the API was still booting, load it now
            if (pendingVideoLesson && pendingVideoLesson.id !== lesson.id) {
              var nextLesson = pendingVideoLesson;
              pendingVideoLesson = null;
              var nextVideoId = RuralRiseLogic.extractYouTubeVideoId(nextLesson.videoUrl);
              if (nextVideoId && event.target && typeof event.target.loadVideoById === 'function') {
                event.target.loadVideoById(nextVideoId);
                syncYouTubeIframeTitle(nextLesson);
              }
            } else {
              pendingVideoLesson = null;
            }
          },
          onStateChange: handleYouTubePlayerStateChange,
        },
      });
    }

    // If a student clicks "Watch Lesson" before https://www.youtube.com/iframe_api
    // finishes downloading, this hook automatically mounts the player once it arrives.
    onYouTubeApiReadyHook = function () {
      if (pendingVideoLesson && !ytPlayer) {
        var lessonToMount = pendingVideoLesson;
        pendingVideoLesson = null;
        createYouTubePlayer(lessonToMount);
      }
    };

    /**
     * Loads a selected chapter lesson inside the embedded 16:9 YouTube API player.
     */
    function loadLessonInPlayer(lesson) {
      if (!lesson) {
        return;
      }
      var videoId = RuralRiseLogic.extractYouTubeVideoId(lesson.videoUrl);
      state.activeVideoLessonId = lesson.id;

      if (videoPlaceholderEl) {
        videoPlaceholderEl.hidden = true;
      }
      if (videoIframeWrapEl) {
        videoIframeWrapEl.hidden = false;
      }

      var apiAvailable =
        isYouTubeApiReady ||
        Boolean(window.YT && typeof window.YT.Player === 'function');

      if (apiAvailable) {
        if (!ytPlayer) {
          createYouTubePlayer(lesson);
        } else if (isYtPlayerReady && typeof ytPlayer.loadVideoById === 'function') {
          if (videoId) {
            ytPlayer.loadVideoById(videoId);
            syncYouTubeIframeTitle(lesson);
          }
        } else {
          // Player exists but is still firing onReady; queue this lesson for immediate load
          pendingVideoLesson = lesson;
        }
      } else {
        // YouTube IFrame API script is still loading; onYouTubeIframeAPIReady will mount it
        pendingVideoLesson = lesson;
      }

      updateActiveVideoCaption(lesson);
      renderVideoLessonList();
    }

    /**
     * Updates the video title & description beneath the 16:9 player.
     */
    function updateActiveVideoCaption(lesson) {
      var t = HUB_TRANSLATIONS[state.lang];
      var subjectDisplay = t.subjects[state.selectedSubject] || state.selectedSubject;

      if (!lesson) {
        if (activeVideoMetaEl) {
          activeVideoMetaEl.textContent =
            t.classPrefix + ' ' + state.selectedClass + ' \u00B7 ' + subjectDisplay;
        }
        if (activeVideoTitleEl) {
          activeVideoTitleEl.textContent = t.playerReadyTitle;
        }
        if (activeVideoDescEl) {
          activeVideoDescEl.textContent = t.subtitle;
        }
        return;
      }

      if (activeVideoMetaEl) {
        activeVideoMetaEl.textContent =
          t.chapterPrefix +
          ' ' +
          lesson.chapterNum +
          ' \u00B7 ' +
          lesson.duration +
          ' \u00B7 ' +
          subjectDisplay;
      }
      if (activeVideoTitleEl) {
        activeVideoTitleEl.textContent =
          state.lang === 'kn' ? lesson.knTitle : lesson.enTitle;
      }
      if (activeVideoDescEl) {
        activeVideoDescEl.textContent =
          state.lang === 'kn' ? lesson.knDesc : lesson.enDesc;
      }
    }

    /**
     * Resets the video player back to the lightweight preview poster when switching Class/Subject.
     */
    function resetVideoPlayerToReadyState(firstLesson) {
      state.activeVideoLessonId = null;
      pendingVideoLesson = null;
      if (ytPlayer && isYtPlayerReady && typeof ytPlayer.stopVideo === 'function') {
        try {
          ytPlayer.stopVideo();
        } catch (err) {
          // Ignore YouTube iframe stop errors if frame is detached
        }
      }
      if (videoIframeWrapEl) {
        videoIframeWrapEl.hidden = true;
      }
      if (videoPlaceholderEl) {
        videoPlaceholderEl.hidden = false;
      }
      updateActiveVideoCaption(firstLesson || null);
    }

    /**
     * Renders the Chapter Video Lesson List and checkboxes for the active Class + Subject.
     */
    function renderVideoLessonList() {
      if (!videoLessonListEl) {
        return;
      }
      var t = HUB_TRANSLATIONS[state.lang];
      var lessons = getLessonsForSelection(state.selectedClass, state.selectedSubject);
      var subjectDisplay = t.subjects[state.selectedSubject] || state.selectedSubject;

      if (activeSubjectHeadingEl) {
        activeSubjectHeadingEl.textContent =
          t.classPrefix + ' ' + state.selectedClass + ' \u00B7 ' + subjectDisplay;
      }
      if (lessonListCountEl) {
        lessonListCountEl.textContent = lessons.length + ' ' + t.lessonsCountSuffix;
      }

      updateSubjectProgressUI(lessons);

      // Update caption if a lesson is currently loaded in the player
      if (state.activeVideoLessonId) {
        var playingLesson = lessons.find(function (l) {
          return l.id === state.activeVideoLessonId;
        });
        if (playingLesson) {
          updateActiveVideoCaption(playingLesson);
        }
      } else if (lessons[0]) {
        updateActiveVideoCaption(lessons[0]);
      }

      videoLessonListEl.innerHTML = '';

      lessons.forEach(function (lesson) {
        var isPlaying = state.activeVideoLessonId === lesson.id;
        var isCompleted = state.completedLessonIds.indexOf(lesson.id) !== -1;
        var titleText = state.lang === 'kn' ? lesson.knTitle : lesson.enTitle;
        var descText = state.lang === 'kn' ? lesson.knDesc : lesson.enDesc;

        var li = document.createElement('li');
        li.className =
          'lesson-item' +
          (isPlaying ? ' is-playing' : '') +
          (isCompleted ? ' is-completed' : '');

        var infoDiv = document.createElement('div');

        var metaP = document.createElement('p');
        metaP.className = 'lesson-item-meta';
        metaP.textContent =
          t.chapterPrefix + ' ' + lesson.chapterNum + ' \u00B7 ' + lesson.duration;
        infoDiv.appendChild(metaP);

        var titleH5 = document.createElement('h5');
        titleH5.className = 'lesson-item-title';
        titleH5.textContent = titleText;
        infoDiv.appendChild(titleH5);

        var descP = document.createElement('p');
        descP.className = 'lesson-item-desc';
        descP.textContent = descText;
        infoDiv.appendChild(descP);

        var controlsDiv = document.createElement('div');
        controlsDiv.className = 'lesson-item-controls';

        // Watch Lesson Button (loads YouTube video inside the embedded 16:9 player)
        var watchBtn = document.createElement('button');
        watchBtn.type = 'button';
        watchBtn.className = 'watch-lesson-btn' + (isPlaying ? ' is-playing' : '');
        watchBtn.textContent = isPlaying ? t.nowPlaying : t.watchLesson;
        watchBtn.setAttribute(
          'aria-label',
          (isPlaying ? t.nowPlaying : t.watchLesson) + ': ' + titleText
        );
        watchBtn.addEventListener('click', function () {
          loadLessonInPlayer(lesson);
        });

        // Read-only Completion Checkmark (automatically ticked when the video finishes)
        var checkboxId = 'complete-' + lesson.id;
        var labelEl = document.createElement('label');
        labelEl.className = 'lesson-complete-label';
        labelEl.setAttribute('for', checkboxId);
        labelEl.setAttribute('title', t.autoCompleteHint);

        var checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.id = checkboxId;
        checkbox.className = 'lesson-complete-checkbox';
        checkbox.checked = isCompleted;
        checkbox.disabled = true;
        checkbox.tabIndex = -1;
        checkbox.setAttribute('aria-disabled', 'true');

        var labelSpan = document.createElement('span');
        labelSpan.textContent = isCompleted ? t.completedLabel : t.markCompleted;

        labelEl.appendChild(checkbox);
        labelEl.appendChild(labelSpan);

        controlsDiv.appendChild(watchBtn);
        controlsDiv.appendChild(labelEl);

        li.appendChild(infoDiv);
        li.appendChild(controlsDiv);
        videoLessonListEl.appendChild(li);
      });
    }

    /**
     * Renders the 3 Lightweight Revision Notes & Formula Cards for the active subject.
     */
    function renderRevisionNotes() {
      if (!revisionNotesGridEl) {
        return;
      }
      var t = HUB_TRANSLATIONS[state.lang];
      var subjectDisplay = t.subjects[state.selectedSubject] || state.selectedSubject;
      var notesList =
        REVISION_NOTES_BY_SUBJECT[state.selectedSubject] ||
        REVISION_NOTES_BY_SUBJECT.Mathematics;

      revisionNotesGridEl.innerHTML = '';

      notesList.forEach(function (note) {
        var card = document.createElement('article');
        card.className = 'revision-note-card';

        var topDiv = document.createElement('div');

        var metaP = document.createElement('p');
        metaP.className = 'revision-note-meta';
        metaP.textContent =
          t.classPrefix + ' ' + state.selectedClass + ' \u00B7 ' + subjectDisplay;
        topDiv.appendChild(metaP);

        var titleH4 = document.createElement('h4');
        titleH4.className = 'revision-note-title';
        titleH4.textContent = state.lang === 'kn' ? note.knTitle : note.enTitle;
        topDiv.appendChild(titleH4);

        var summaryP = document.createElement('p');
        summaryP.className = 'revision-note-summary';
        summaryP.textContent = state.lang === 'kn' ? note.knSummary : note.enSummary;
        topDiv.appendChild(summaryP);

        var formulaDiv = document.createElement('div');
        formulaDiv.className = 'revision-note-formula-preview';
        formulaDiv.textContent = state.lang === 'kn' ? note.knFormula : note.enFormula;
        topDiv.appendChild(formulaDiv);

        var readBtn = document.createElement('button');
        readBtn.type = 'button';
        readBtn.className = 'btn btn-outline btn-sm';
        readBtn.textContent = t.readQuickNotes;
        readBtn.setAttribute(
          'aria-label',
          t.readQuickNotes + ': ' + (state.lang === 'kn' ? note.knTitle : note.enTitle)
        );
        readBtn.addEventListener('click', function () {
          openNotesModal(note);
        });

        card.appendChild(topDiv);
        card.appendChild(readBtn);
        revisionNotesGridEl.appendChild(card);
      });
    }

    /**
     * Re-renders the entire Learning Hub UI cleanly.
     */
    function renderLearningHub() {
      applyLanguageTranslations();
      renderVideoLessonList();
      renderRevisionNotes();
    }

    // Wire English <-> Kannada Language Toggle
    langPillButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextLang = btn.getAttribute('data-lang') === 'kn' ? 'kn' : 'en';
        if (nextLang !== state.lang) {
          state.lang = nextLang;
          renderLearningHub();
        }
      });
    });

    // Wire Step 1: Class 6 - Class 10 Selector
    classCardButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextClass = btn.getAttribute('data-class') || '6';
        state.selectedClass = nextClass;

        // Keep active student profile class synced in localStorage for the Teacher Dashboard
        var activeProfile = loadStudentProfile();
        activeProfile.studentClass = nextClass;
        saveStudentProfile(activeProfile);

        classCardButtons.forEach(function (cardBtn) {
          var isSelected = cardBtn.getAttribute('data-class') === nextClass;
          cardBtn.classList.toggle('active', isSelected);
          cardBtn.setAttribute('aria-pressed', String(isSelected));
        });

        var lessons = getLessonsForSelection(state.selectedClass, state.selectedSubject);
        if (pdfDownloadStatusEl) {
          pdfDownloadStatusEl.hidden = true;
          state.lastPdfDownload = null;
        }
        resetVideoPlayerToReadyState(lessons[0]);
        renderLearningHub();
      });
    });

    // Wire Step 2: Subject Selector Pills
    function selectSubject(subjectName) {
      state.selectedSubject = subjectName;
      subjectPillButtons.forEach(function (pillBtn) {
        var isSelected = pillBtn.getAttribute('data-subject') === subjectName;
        pillBtn.classList.toggle('active', isSelected);
        pillBtn.setAttribute('aria-pressed', String(isSelected));
      });
      var lessons = getLessonsForSelection(state.selectedClass, state.selectedSubject);
      if (pdfDownloadStatusEl) {
        pdfDownloadStatusEl.hidden = true;
        state.lastPdfDownload = null;
      }
      resetVideoPlayerToReadyState(lessons[0]);
      renderLearningHub();
    }

    subjectPillButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var nextSubject = btn.getAttribute('data-subject') || 'Mathematics';
        selectSubject(nextSubject);
      });
    });

    /**
     * Generates and downloads a lightweight, offline-ready PDF summary pack
     * for the currently selected Class & Subject directly in the browser.
     */
    function triggerSubjectPdfDownload() {
      var lessons = getLessonsForSelection(state.selectedClass, state.selectedSubject);
      var notes =
        REVISION_NOTES_BY_SUBJECT[state.selectedSubject] ||
        REVISION_NOTES_BY_SUBJECT.Mathematics;
      var filename = RuralRiseLogic.formatPdfFilename(
        state.selectedClass,
        state.selectedSubject
      );

      var pdfBytes = RuralRiseLogic.buildSubjectSummaryPdfBytes({
        selectedClass: state.selectedClass,
        selectedSubject: state.selectedSubject,
        lessons: lessons,
        completedLessonIds: state.completedLessonIds,
        notes: notes,
      });

      var pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
      var blobUrl = URL.createObjectURL(pdfBlob);

      var tempLink = document.createElement('a');
      tempLink.href = blobUrl;
      tempLink.download = filename;
      document.body.appendChild(tempLink);
      tempLink.click();
      document.body.removeChild(tempLink);

      // Revoke the temporary Blob URL after triggering the download
      window.setTimeout(function () {
        URL.revokeObjectURL(blobUrl);
      }, 1500);

      var sizeKb = Math.max(1, Math.round((pdfBytes.length / 1024) * 10) / 10).toFixed(1);
      var t = HUB_TRANSLATIONS[state.lang];
      state.lastPdfDownload = { filename: filename, sizeKb: sizeKb };

      if (pdfDownloadStatusEl) {
        pdfDownloadStatusEl.textContent = t.formatPdfDownloaded(filename, sizeKb);
        pdfDownloadStatusEl.hidden = false;
      }
    }

    if (downloadProgressPdfBtn) {
      downloadProgressPdfBtn.addEventListener('click', triggerSubjectPdfDownload);
    }
    if (downloadSubjectPdfBtn) {
      downloadSubjectPdfBtn.addEventListener('click', triggerSubjectPdfDownload);
    }
    if (notesModalPdfBtn) {
      notesModalPdfBtn.addEventListener('click', triggerSubjectPdfDownload);
    }

    // Wire "Watch First Lesson" button inside the 16:9 video placeholder
    if (playFirstLessonBtn) {
      playFirstLessonBtn.addEventListener('click', function () {
        var lessons = getLessonsForSelection(state.selectedClass, state.selectedSubject);
        if (lessons[0]) {
          loadLessonInPlayer(lessons[0]);
        }
      });
    }

    // Wire Footer subject jump links when already on learning-hub.html
    document.querySelectorAll('[data-jump-subject]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        var hubWorkspace = document.getElementById('hub-lessons-workspace');
        var targetSubject = link.getAttribute('data-jump-subject');
        if (hubWorkspace && targetSubject) {
          event.preventDefault();
          selectSubject(targetSubject);
          hubWorkspace.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    /* ----------------------------------------------------------------------
       8. BILINGUAL QUICK REVISION NOTES MODAL (English + Kannada + Read Aloud)
       Uses the browser's built-in Web Speech API (window.speechSynthesis) so
       students can listen to English or Kannada quick notes with zero libraries.
       ---------------------------------------------------------------------- */
    var notesModal = document.getElementById('notes-modal');
    var closeNotesModalBtn = document.getElementById('close-notes-modal');
    var notesModalCloseFooterBtn = document.getElementById('notes-modal-close-btn');
    var notesModalMetaEl = document.getElementById('notes-modal-meta');
    var notesModalTitleEl = document.getElementById('notes-modal-title');
    var notesModalKnTitleEl = document.getElementById('notes-modal-kn-title');
    var notesModalEnSummaryEl = document.getElementById('notes-modal-en-summary');
    var notesModalEnPointsEl = document.getElementById('notes-modal-en-points');
    var notesModalEnFormulaEl = document.getElementById('notes-modal-en-formula');
    var notesModalKnSummaryEl = document.getElementById('notes-modal-kn-summary');
    var notesModalKnPointsEl = document.getElementById('notes-modal-kn-points');
    var notesModalKnFormulaEl = document.getElementById('notes-modal-kn-formula');
    var notesPanelEnEl = document.getElementById('notes-panel-en');
    var notesPanelKnEl = document.getElementById('notes-panel-kn');
    var speakEnNotesBtn = document.getElementById('speak-en-notes-btn');
    var speakKnNotesBtn = document.getElementById('speak-kn-notes-btn');
    var notesSpeechStatusEl = document.getElementById('notes-speech-status');

    var activeSpeechLang = null;
    var activeSpeechUtterance = null;

    /**
     * Syncs visual Listen / Stop labels and active borders on both speaker buttons.
     */
    function updateNotesSpeakerUI() {
      var pairs = [
        {
          lang: 'en',
          btn: speakEnNotesBtn,
          panel: notesPanelEnEl,
          idleLabel: 'Listen',
          activeLabel: 'Stop',
          idleAria: 'Read English quick notes aloud',
          activeAria: 'Stop reading English quick notes',
        },
        {
          lang: 'kn',
          btn: speakKnNotesBtn,
          panel: notesPanelKnEl,
          idleLabel: 'ಕೇಳಿ',
          activeLabel: 'ನಿಲ್ಲಿಸಿ',
          idleAria: 'Read Kannada quick notes aloud',
          activeAria: 'Stop reading Kannada quick notes',
        },
      ];

      pairs.forEach(function (item) {
        var isSpeakingThis = activeSpeechLang === item.lang;
        if (item.btn) {
          item.btn.classList.toggle('is-speaking', isSpeakingThis);
          item.btn.setAttribute('aria-pressed', String(isSpeakingThis));
          item.btn.setAttribute(
            'aria-label',
            isSpeakingThis ? item.activeAria : item.idleAria
          );
          var labelEl = item.btn.querySelector('.notes-speak-label');
          if (labelEl) {
            labelEl.textContent = isSpeakingThis ? item.activeLabel : item.idleLabel;
          }
        }
        if (item.panel) {
          item.panel.classList.toggle('is-speaking', isSpeakingThis);
        }
      });
    }

    /**
     * Immediately stops any ongoing Quick Notes speech synthesis and resets UI.
     */
    function stopNotesSpeech() {
      activeSpeechLang = null;
      activeSpeechUtterance = null;
      if (
        typeof window !== 'undefined' &&
        window.speechSynthesis &&
        typeof window.speechSynthesis.cancel === 'function'
      ) {
        try {
          window.speechSynthesis.cancel();
        } catch (err) {
          // Ignore browser speech cancellation errors
        }
      }
      if (notesSpeechStatusEl) {
        notesSpeechStatusEl.hidden = true;
        notesSpeechStatusEl.textContent = '';
      }
      updateNotesSpeakerUI();
    }

    /**
     * Reads the active Quick Notes card aloud in English ('en') or Kannada ('kn'),
     * or stops reading if the same speaker button is clicked again.
     * @param {'en' | 'kn'} lang
     */
    function toggleSpeakQuickNotes(lang) {
      if (!state.currentNoteCard) {
        return;
      }

      // Clicking the active speaker button toggles read-aloud OFF
      if (activeSpeechLang === lang) {
        stopNotesSpeech();
        return;
      }

      // Check browser Web Speech API support
      if (
        typeof window === 'undefined' ||
        !window.speechSynthesis ||
        typeof window.SpeechSynthesisUtterance !== 'function'
      ) {
        if (notesSpeechStatusEl) {
          notesSpeechStatusEl.textContent =
            lang === 'kn'
              ? 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಓದಿ ಹೇಳುವ ಸೌಲಭ್ಯ ಲಭ್ಯವಿಲ್ಲ.'
              : 'Read aloud is not supported in this browser.';
          notesSpeechStatusEl.hidden = false;
        }
        return;
      }

      var spokenText = RuralRiseLogic.buildQuickNotesSpeechText(
        state.currentNoteCard,
        lang
      );
      if (!spokenText) {
        return;
      }

      // Cancel any previous speech cleanly before starting the new panel
      stopNotesSpeech();

      var utterance = new window.SpeechSynthesisUtterance(spokenText);
      utterance.lang = lang === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.rate = 0.95;

      var availableVoices =
        typeof window.speechSynthesis.getVoices === 'function'
          ? window.speechSynthesis.getVoices()
          : [];
      var preferredVoice = RuralRiseLogic.selectPreferredSpeechVoice(
        availableVoices,
        lang
      );
      if (preferredVoice) {
        utterance.voice = preferredVoice;
      }

      activeSpeechLang = lang;
      activeSpeechUtterance = utterance;
      updateNotesSpeakerUI();

      if (notesSpeechStatusEl) {
        notesSpeechStatusEl.textContent =
          lang === 'kn'
            ? 'ಕನ್ನಡ ಟಿಪ್ಪಣಿಗಳನ್ನು ಓದುತ್ತಿದ್ದೇವೆ... ನಿಲ್ಲಿಸಲು "ನಿಲ್ಲಿಸಿ" ಒತ್ತಿ.'
            : 'Reading English quick notes aloud... Click "Stop" anytime.';
        notesSpeechStatusEl.hidden = false;
      }

      utterance.onend = function () {
        if (activeSpeechUtterance === utterance) {
          stopNotesSpeech();
        }
      };

      utterance.onerror = function () {
        if (activeSpeechUtterance === utterance) {
          stopNotesSpeech();
        }
      };

      window.speechSynthesis.speak(utterance);
    }

    if (speakEnNotesBtn) {
      speakEnNotesBtn.addEventListener('click', function () {
        toggleSpeakQuickNotes('en');
      });
    }
    if (speakKnNotesBtn) {
      speakKnNotesBtn.addEventListener('click', function () {
        toggleSpeakQuickNotes('kn');
      });
    }
    window.addEventListener('beforeunload', stopNotesSpeech);

    function openNotesModal(note) {
      if (!notesModal || !note) {
        return;
      }
      stopNotesSpeech();
      var t = HUB_TRANSLATIONS[state.lang];
      state.currentNoteCard = note;
      state.lastFocusedElement = document.activeElement;

      notesModalMetaEl.textContent =
        'Class ' +
        state.selectedClass +
        ' \u00B7 ' +
        state.selectedSubject +
        ' / ' +
        HUB_TRANSLATIONS.kn.subjects[state.selectedSubject];
      notesModalTitleEl.textContent = note.enTitle;
      notesModalKnTitleEl.textContent = note.knTitle;

      notesModalEnSummaryEl.textContent = note.enSummary;
      notesModalEnFormulaEl.textContent = note.enFormula;
      notesModalEnPointsEl.innerHTML = '';
      note.enPoints.forEach(function (pt) {
        var li = document.createElement('li');
        li.textContent = pt;
        notesModalEnPointsEl.appendChild(li);
      });

      notesModalKnSummaryEl.textContent = note.knSummary;
      notesModalKnFormulaEl.textContent = note.knFormula;
      notesModalKnPointsEl.innerHTML = '';
      note.knPoints.forEach(function (pt) {
        var li = document.createElement('li');
        li.textContent = pt;
        notesModalKnPointsEl.appendChild(li);
      });

      if (notesModalCloseFooterBtn) {
        notesModalCloseFooterBtn.textContent = t.closeNotes;
      }

      notesModal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeNotesModalBtn.focus();
    }

    function closeNotesModal() {
      if (!notesModal || notesModal.hidden) {
        return;
      }
      stopNotesSpeech();
      notesModal.hidden = true;
      document.body.style.overflow = '';
      if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
        state.lastFocusedElement.focus();
      }
    }

    if (closeNotesModalBtn) {
      closeNotesModalBtn.addEventListener('click', closeNotesModal);
    }
    if (notesModalCloseFooterBtn) {
      notesModalCloseFooterBtn.addEventListener('click', closeNotesModal);
    }
    if (notesModal) {
      notesModal.addEventListener('click', function (event) {
        if (event.target === notesModal) {
          closeNotesModal();
        }
      });
    }

    /* ----------------------------------------------------------------------
       9. INTERACTIVE 5-QUESTION CHAPTER QUIZ MODAL WITH PER-QUESTION TIMER
       Each question gives the student 30 seconds. When the timer reaches 00:00,
       it automatically moves to the next question (or submits after Question 5).
       ---------------------------------------------------------------------- */
    var QUESTION_TIME_LIMIT_SECONDS = 30;
    var quizModal = document.getElementById('quiz-modal');
    var closeQuizModalBtn = document.getElementById('close-quiz-modal');
    var quizModalCloseFooterBtn = document.getElementById('quiz-modal-close-btn');
    var quizModalMetaEl = document.getElementById('quiz-modal-meta');
    var quizModalTitleEl = document.getElementById('quiz-modal-title');
    var quizModalSubtitleEl = document.getElementById('quiz-modal-subtitle');
    var quizTimerBarEl = document.getElementById('quiz-timer-bar');
    var quizQuestionCounterEl = document.getElementById('quiz-question-counter');
    var quizTimerLabelEl = document.getElementById('quiz-timer-label');
    var quizTimerValueEl = document.getElementById('quiz-timer-value');
    var quizTimerProgressEl = document.getElementById('quiz-timer-progress');
    var quizTimerFillEl = document.getElementById('quiz-timer-fill');
    var quizResultBannerEl = document.getElementById('quiz-result-banner');
    var quizResultScoreEl = document.getElementById('quiz-result-score');
    var quizResultMessageEl = document.getElementById('quiz-result-message');
    var quizValidationAlertEl = document.getElementById('quiz-validation-alert');
    var chapterQuizForm = document.getElementById('chapter-quiz-form');
    var chapterQuizListEl = document.getElementById('chapter-quiz-list');
    var nextQuizQuestionBtn = document.getElementById('next-quiz-question-btn');
    var submitQuizBtn = document.getElementById('submit-quiz-btn');
    var retryQuizBtn = document.getElementById('retry-quiz-btn');

    var quizCurrentIndex = 0;
    var quizSelectedAnswers = {};
    var quizTimedOutMap = {};
    var quizSecondsLeft = QUESTION_TIME_LIMIT_SECONDS;
    var quizTimerIntervalId = null;

    function getActiveQuizQuestions() {
      return CHAPTER_QUIZZES[state.selectedSubject] || CHAPTER_QUIZZES.Mathematics;
    }

    /**
     * Stops the active per-question countdown interval cleanly.
     */
    function stopQuestionTimer() {
      if (quizTimerIntervalId !== null) {
        window.clearInterval(quizTimerIntervalId);
        quizTimerIntervalId = null;
      }
    }

    /**
     * Syncs the visible countdown timer digits, progress bar fill, and urgency color.
     */
    function updateQuestionTimerUI(totalQuestions) {
      var t = HUB_TRANSLATIONS[state.lang];
      var status = RuralRiseLogic.getQuizTimerStatus(
        quizSecondsLeft,
        QUESTION_TIME_LIMIT_SECONDS
      );

      if (quizQuestionCounterEl) {
        quizQuestionCounterEl.textContent = t.formatQuestionCounter(
          quizCurrentIndex + 1,
          totalQuestions
        );
      }
      if (quizTimerLabelEl) {
        quizTimerLabelEl.textContent = t.quizTimeLeftLabel;
      }
      if (quizTimerValueEl) {
        quizTimerValueEl.textContent = RuralRiseLogic.formatQuizTimer(quizSecondsLeft);
      }
      if (quizTimerBarEl) {
        quizTimerBarEl.setAttribute('data-timer-state', status.state);
      }
      if (quizTimerFillEl) {
        quizTimerFillEl.style.width = status.percent + '%';
      }
      if (quizTimerProgressEl) {
        quizTimerProgressEl.setAttribute('aria-valuemax', String(QUESTION_TIME_LIMIT_SECONDS));
        quizTimerProgressEl.setAttribute('aria-valuenow', String(quizSecondsLeft));
      }
    }

    /**
     * Starts a fresh 30-second countdown for the currently displayed question.
     */
    function startQuestionTimer() {
      var questions = getActiveQuizQuestions();
      stopQuestionTimer();
      quizSecondsLeft = QUESTION_TIME_LIMIT_SECONDS;
      updateQuestionTimerUI(questions.length);

      quizTimerIntervalId = window.setInterval(function () {
        quizSecondsLeft -= 1;
        if (quizSecondsLeft <= 0) {
          quizSecondsLeft = 0;
          updateQuestionTimerUI(questions.length);
          handleQuestionTimeout();
        } else {
          updateQuestionTimerUI(questions.length);
        }
      }, 1000);
    }

    /**
     * Builds a single question card element (used for both active timed step and final review).
     */
    function createQuizQuestionCard(q, qIndex, isReviewMode, detail) {
      var t = HUB_TRANSLATIONS[state.lang];
      var li = document.createElement('li');
      li.className = 'quiz-q-card';
      li.setAttribute('data-q-index', String(qIndex));

      if (isReviewMode && quizTimedOutMap[qIndex]) {
        var timeoutBadge = document.createElement('span');
        timeoutBadge.className = 'quiz-timeout-note';
        timeoutBadge.textContent = t.timedOutTag;
        li.appendChild(timeoutBadge);
      }

      var promptP = document.createElement('p');
      promptP.className = 'quiz-q-prompt';
      promptP.textContent =
        (qIndex + 1) + '. ' + (state.lang === 'kn' ? q.knQ : q.enQ);
      li.appendChild(promptP);

      var optionsDiv = document.createElement('div');
      optionsDiv.className = 'quiz-q-options';
      optionsDiv.setAttribute('role', 'radiogroup');
      optionsDiv.setAttribute('aria-label', 'Question ' + (qIndex + 1));

      var optionTexts = state.lang === 'kn' ? q.knOptions : q.enOptions;
      var savedChoice =
        typeof quizSelectedAnswers[qIndex] === 'number'
          ? quizSelectedAnswers[qIndex]
          : -1;

      optionTexts.forEach(function (optText, optIndex) {
        var label = document.createElement('label');
        label.className = 'quiz-choice-label';
        label.setAttribute('data-opt-index', String(optIndex));

        var leftSpan = document.createElement('span');
        leftSpan.className = 'quiz-choice-left';

        var radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'quiz-q-' + qIndex;
        radio.value = String(optIndex);
        radio.checked = savedChoice === optIndex;

        if (isReviewMode) {
          radio.disabled = true;
        } else {
          radio.addEventListener('change', function () {
            quizSelectedAnswers[qIndex] = optIndex;
            if (quizValidationAlertEl) {
              quizValidationAlertEl.hidden = true;
            }
          });
        }

        var textSpan = document.createElement('span');
        textSpan.textContent = optText;

        leftSpan.appendChild(radio);
        leftSpan.appendChild(textSpan);

        var tagSpan = document.createElement('span');
        tagSpan.className = 'quiz-choice-tag';
        tagSpan.setAttribute('aria-hidden', 'true');

        if (isReviewMode && detail) {
          if (optIndex === detail.correctIndex) {
            label.classList.add('choice-correct');
            tagSpan.textContent = t.correctTag;
          } else if (optIndex === detail.selectedIndex && !detail.isCorrect) {
            label.classList.add('choice-wrong');
            tagSpan.textContent = t.wrongTag;
          }
        }

        label.appendChild(leftSpan);
        label.appendChild(tagSpan);
        optionsDiv.appendChild(label);
      });

      var expDiv = document.createElement('div');
      expDiv.className = 'quiz-q-explanation';
      if (isReviewMode) {
        expDiv.textContent = state.lang === 'kn' ? q.knExp : q.enExp;
        expDiv.hidden = false;
      } else {
        expDiv.hidden = true;
      }

      li.appendChild(optionsDiv);
      li.appendChild(expDiv);
      return li;
    }

    /**
     * Renders only the currently active timed question and starts its 30s countdown.
     */
    function renderActiveQuizQuestion() {
      var t = HUB_TRANSLATIONS[state.lang];
      var questions = getActiveQuizQuestions();
      var currentQ = questions[quizCurrentIndex];
      if (!currentQ || !chapterQuizListEl) {
        return;
      }

      var isLastQuestion = quizCurrentIndex === questions.length - 1;

      if (quizTimerBarEl) {
        quizTimerBarEl.hidden = false;
      }
      if (quizValidationAlertEl) {
        quizValidationAlertEl.hidden = true;
      }
      if (nextQuizQuestionBtn) {
        nextQuizQuestionBtn.hidden = isLastQuestion;
        nextQuizQuestionBtn.textContent = t.nextQuestionBtn;
      }
      if (submitQuizBtn) {
        submitQuizBtn.hidden = !isLastQuestion;
        submitQuizBtn.textContent = t.submitQuiz;
      }

      chapterQuizListEl.innerHTML = '';
      chapterQuizListEl.appendChild(
        createQuizQuestionCard(currentQ, quizCurrentIndex, false, null)
      );

      startQuestionTimer();
    }

    /**
     * Called automatically when the 30-second countdown reaches 00:00.
     * Advances to the next question or grades the quiz if on the last question.
     */
    function handleQuestionTimeout() {
      var questions = getActiveQuizQuestions();
      stopQuestionTimer();

      if (typeof quizSelectedAnswers[quizCurrentIndex] !== 'number') {
        quizTimedOutMap[quizCurrentIndex] = true;
      }

      if (quizCurrentIndex < questions.length - 1) {
        quizCurrentIndex += 1;
        renderActiveQuizQuestion();
      } else {
        finalizeChapterQuiz();
      }
    }

    /**
     * Grades all 5 questions, hides the timer, and displays full answer review & explanations.
     */
    function finalizeChapterQuiz() {
      if (state.quizSubmitted) {
        return;
      }
      stopQuestionTimer();
      state.quizSubmitted = true;

      var t = HUB_TRANSLATIONS[state.lang];
      var questions = getActiveQuizQuestions();
      var result = RuralRiseLogic.gradeChapterQuiz(questions, quizSelectedAnswers);

      // Persist the active student's quiz score in localStorage so Teacher Dashboard reflects it live
      saveStudentQuizScore(
        state.selectedClass,
        state.selectedSubject,
        result.score,
        result.total
      );

      if (quizTimerBarEl) {
        quizTimerBarEl.hidden = true;
      }
      if (quizValidationAlertEl) {
        quizValidationAlertEl.hidden = true;
      }
      if (nextQuizQuestionBtn) {
        nextQuizQuestionBtn.hidden = true;
      }
      if (submitQuizBtn) {
        submitQuizBtn.hidden = true;
      }
      if (retryQuizBtn) {
        retryQuizBtn.hidden = false;
        retryQuizBtn.textContent = t.retryQuiz;
      }

      // Show Score Result Banner
      quizResultScoreEl.textContent = t.quizScoreTitle(
        result.score,
        result.total,
        result.percent
      );
      quizResultMessageEl.textContent =
        result.score >= 4 ? t.quizGreatMsg : t.quizKeepGoingMsg;
      quizResultBannerEl.hidden = false;

      // Render all 5 questions together in review mode with green/red highlights & explanations
      chapterQuizListEl.innerHTML = '';
      questions.forEach(function (q, qIndex) {
        var detail = result.details[qIndex];
        chapterQuizListEl.appendChild(
          createQuizQuestionCard(q, qIndex, true, detail)
        );
      });

      var quizDialogEl = quizModal ? quizModal.querySelector('.quiz-dialog') : null;
      if (quizDialogEl) {
        quizDialogEl.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    /**
     * Resets quiz state and starts fresh from Question 1 with a 30-second timer.
     */
    function renderChapterQuizQuestions() {
      var t = HUB_TRANSLATIONS[state.lang];
      var subjectDisplay = t.subjects[state.selectedSubject] || state.selectedSubject;

      stopQuestionTimer();
      state.quizSubmitted = false;
      quizCurrentIndex = 0;
      quizSelectedAnswers = {};
      quizTimedOutMap = {};

      quizResultBannerEl.hidden = true;
      quizValidationAlertEl.hidden = true;
      retryQuizBtn.hidden = true;
      retryQuizBtn.textContent = t.retryQuiz;
      quizModalCloseFooterBtn.textContent = t.closeBtn;

      quizModalMetaEl.textContent = t.quizModalMeta;
      quizModalTitleEl.textContent =
        t.classPrefix + ' ' + state.selectedClass + ' \u00B7 ' + subjectDisplay;
      quizModalSubtitleEl.textContent = t.quizSubtitle;

      renderActiveQuizQuestion();
    }

    function openQuizModal() {
      if (!quizModal) {
        return;
      }
      state.lastFocusedElement = document.activeElement;
      quizModal.hidden = false;
      document.body.style.overflow = 'hidden';
      renderChapterQuizQuestions();
      closeQuizModalBtn.focus();
    }

    function closeQuizModal() {
      if (!quizModal || quizModal.hidden) {
        return;
      }
      stopQuestionTimer();
      quizModal.hidden = true;
      document.body.style.overflow = '';
      if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
        state.lastFocusedElement.focus();
      }
    }

    if (openChapterQuizBtn) {
      openChapterQuizBtn.addEventListener('click', openQuizModal);
    }
    if (closeQuizModalBtn) {
      closeQuizModalBtn.addEventListener('click', closeQuizModal);
    }
    if (quizModalCloseFooterBtn) {
      quizModalCloseFooterBtn.addEventListener('click', closeQuizModal);
    }
    if (quizModal) {
      quizModal.addEventListener('click', function (event) {
        if (event.target === quizModal) {
          closeQuizModal();
        }
      });
    }

    // Advance to the next timed question when clicking "Next Question"
    if (nextQuizQuestionBtn) {
      nextQuizQuestionBtn.addEventListener('click', function () {
        if (state.quizSubmitted) {
          return;
        }
        var t = HUB_TRANSLATIONS[state.lang];
        if (typeof quizSelectedAnswers[quizCurrentIndex] !== 'number') {
          quizValidationAlertEl.textContent = t.selectAnswerAlert;
          quizValidationAlertEl.hidden = false;
          return;
        }
        stopQuestionTimer();
        quizCurrentIndex += 1;
        renderActiveQuizQuestion();
      });
    }

    // Handle Submit Quiz on the final question
    if (chapterQuizForm) {
      chapterQuizForm.addEventListener('submit', function (event) {
        event.preventDefault();
        if (state.quizSubmitted) {
          return;
        }
        var t = HUB_TRANSLATIONS[state.lang];
        if (typeof quizSelectedAnswers[quizCurrentIndex] !== 'number') {
          quizValidationAlertEl.textContent = t.selectAnswerAlert;
          quizValidationAlertEl.hidden = false;
          return;
        }
        finalizeChapterQuiz();
      });
    }

    // Handle Retry Quiz: cleanly reset timer, selections, highlights, and score
    if (retryQuizBtn) {
      retryQuizBtn.addEventListener('click', function () {
        renderChapterQuizQuestions();
      });
    }

    /* ----------------------------------------------------------------------
       10. FRONTEND STUDENT & TEACHER LOGIN SYSTEM + TEACHER ANALYTICS DASHBOARD
       Pure Vanilla JS + localStorage (no backend or database required)
       ---------------------------------------------------------------------- */

    // Realistic rural government school student roster (Grades 6–10 across all 5 subjects)
    var DEMO_ROSTER_STUDENTS = [
      {
        id: 'stu-kavya',
        name: 'Kavya S.',
        studentClass: '8',
        subjects: {
          Mathematics: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          Science: { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
          'Social Studies': { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          English: { videosCompleted: 4, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          Kannada: { videosCompleted: 3, totalVideos: 4, quizScore: 5, quizTotal: 5 },
        },
      },
      {
        id: 'stu-darshan',
        name: 'Darshan M.',
        studentClass: '6',
        subjects: {
          Mathematics: { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          Science: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          'Social Studies': { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          English: { videosCompleted: 2, totalVideos: 4, quizScore: 2, quizTotal: 5 },
          Kannada: { videosCompleted: 4, totalVideos: 4, quizScore: 4, quizTotal: 5 },
        },
      },
      {
        id: 'stu-ananya',
        name: 'Ananya R.',
        studentClass: '7',
        subjects: {
          Mathematics: { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
          Science: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          'Social Studies': { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
          English: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          Kannada: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
        },
      },
      {
        id: 'stu-rohan',
        name: 'Rohan P.',
        studentClass: '9',
        subjects: {
          Mathematics: { videosCompleted: 1, totalVideos: 4, quizScore: 2, quizTotal: 5 },
          Science: { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          'Social Studies': { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          English: { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          Kannada: { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
        },
      },
      {
        id: 'stu-sneha',
        name: 'Sneha B.',
        studentClass: '10',
        subjects: {
          Mathematics: { videosCompleted: 4, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          Science: { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
          'Social Studies': { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          English: { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
          Kannada: { videosCompleted: 4, totalVideos: 4, quizScore: 5, quizTotal: 5 },
        },
      },
      {
        id: 'stu-pranav',
        name: 'Pranav N.',
        studentClass: '7',
        subjects: {
          Mathematics: { videosCompleted: 2, totalVideos: 4, quizScore: 2, quizTotal: 5 },
          Science: { videosCompleted: 1, totalVideos: 4, quizScore: 2, quizTotal: 5 },
          'Social Studies': { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          English: { videosCompleted: 3, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          Kannada: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
        },
      },
      {
        id: 'stu-divya',
        name: 'Divya H.',
        studentClass: '8',
        subjects: {
          Mathematics: { videosCompleted: 3, totalVideos: 4, quizScore: 3, quizTotal: 5 },
          Science: { videosCompleted: 3, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          'Social Studies': { videosCompleted: 4, totalVideos: 4, quizScore: 4, quizTotal: 5 },
          English: { videosCompleted: 3, totalVideos: 4, quizScore: 5, quizTotal: 5 },
          Kannada: { videosCompleted: 2, totalVideos: 4, quizScore: 3, quizTotal: 5 },
        },
      },
    ];

    var loginModal = document.getElementById('login-modal');
    var closeLoginBtn = document.getElementById('close-login-modal');
    var openLoginTriggers = document.querySelectorAll('[data-open-login]');
    var roleTabButtons = document.querySelectorAll('.role-tab');
    var loginForm = document.getElementById('login-form');
    var teacherLoginFields = document.getElementById('teacher-login-fields');
    var teacherSubjectSelect = document.getElementById('teacher-subject-select');
    var teacherDemoNameEl = document.getElementById('teacher-demo-name');
    var teacherDemoDeptEl = document.getElementById('teacher-demo-dept');
    var studentLoginNote = document.getElementById('student-login-note');
    var studentNameGroup = document.getElementById('student-name-group');
    var loginStudentNameInput = document.getElementById('login-student-name');
    var loginEmailInput = document.getElementById('login-email');
    var loginEmailLabel = document.getElementById('login-email-label');
    var loginEmailError = document.getElementById('login-email-error');
    var loginPasswordInput = document.getElementById('login-password');
    var loginPasswordError = document.getElementById('login-password-error');
    var togglePasswordBtn = document.getElementById('toggle-password-btn');
    var loginSubmitBtn = document.getElementById('login-submit-btn');

    var forgotBtn = document.getElementById('forgot-password-btn');
    var forgotForm = document.getElementById('forgot-form');
    var resetEmailInput = document.getElementById('reset-email');
    var resetEmailError = document.getElementById('reset-email-error');
    var resetSuccessMsg = document.getElementById('reset-success-msg');
    var backToLoginBtn = document.getElementById('back-to-login-btn');

    var loginSuccessPanel = document.getElementById('login-success-panel');
    var loginSuccessTitle = document.getElementById('login-success-title');
    var loginSuccessBody = document.getElementById('login-success-body');
    var continueToHubBtn = document.getElementById('continue-to-hub-btn');

    var demoSessionBar = document.getElementById('demo-session-bar');
    var demoSessionText = document.getElementById('demo-session-text');
    var demoSignoutBtn = document.getElementById('demo-signout-btn');
    var headerLoginBtn = document.getElementById('open-login-btn');
    var mobileLoginBtn = document.querySelector('.mobile-login-btn');

    // Personal Student Analytics DOM References (present on analytics.html)
    var studentAnalyticsSection = document.getElementById('student-analytics');
    var saClassSelect = document.getElementById('sa-class-select');
    var saHubLink = document.getElementById('sa-hub-link');
    var saStudentNameEl = document.getElementById('sa-student-name');
    var saClassBadgeEl = document.getElementById('sa-class-badge');
    var saStudentMetaEl = document.getElementById('sa-student-meta');
    var saVideosCompletedEl = document.getElementById('sa-videos-completed');
    var saVideosBarEl = document.getElementById('sa-videos-bar');
    var saVideosMetaEl = document.getElementById('sa-videos-meta');
    var saQuizzesTakenEl = document.getElementById('sa-quizzes-taken');
    var saQuizzesMetaEl = document.getElementById('sa-quizzes-meta');
    var saOverallProgressEl = document.getElementById('sa-overall-progress');
    var saOverallBarEl = document.getElementById('sa-overall-bar');
    var saOverallMetaEl = document.getElementById('sa-overall-meta');
    var saTableHeadingEl = document.getElementById('sa-table-heading');
    var saTableSummaryEl = document.getElementById('sa-table-summary');
    var saSubjectRowsEl = document.getElementById('sa-subject-rows');

    // Teacher Dashboard DOM References (present on analytics.html, shown ONLY in Teacher Mode)
    var teacherDashboardSection = document.getElementById('teacher-dashboard');
    var studentLandingSections = document.getElementById('student-landing-sections');
    var dashboardSubjectSwitch = document.getElementById('dashboard-subject-switch');
    var dashboardClassFilter = document.getElementById('dashboard-class-filter');
    var dashboardLogoutBtn = document.getElementById('dashboard-logout-btn');
    var tdKickerEl = document.getElementById('td-workspace-kicker');
    var tdTitleEl = document.getElementById('teacher-dashboard-title');
    var tdFacultyLabelEl = document.getElementById('td-faculty-label');
    var tdSubjectBadgeEl = document.getElementById('td-subject-badge');
    var tdSubjectBadgeTextEl = document.getElementById('td-subject-badge-text');
    var tdTeacherNameEl = document.getElementById('td-teacher-name');
    var tdTeacherEmailEl = document.getElementById('td-teacher-email');
    var tdTotalStudentsEl = document.getElementById('td-total-students');
    var tdStudentsMetaEl = document.getElementById('td-students-meta');
    var tdAvgCompletionEl = document.getElementById('td-avg-completion');
    var tdAvgCompletionBarEl = document.getElementById('td-avg-completion-bar');
    var tdAvgQuizEl = document.getElementById('td-avg-quiz');
    var tdQuizMetaEl = document.getElementById('td-quiz-meta');
    var tdRosterHeadingEl = document.getElementById('td-roster-heading');
    var tdRosterSummaryEl = document.getElementById('td-roster-summary');
    var tdStudentRowsEl = document.getElementById('td-student-rows');
    var tdEmptyStateEl = document.getElementById('td-empty-state');

    var activeSession = loadAuthSession();
    var teacherDashboardClassFilter = 'all';
    var activeStudentAnalyticsClass = loadStudentProfile().studentClass || '6';
    var activeAnalyticsSubject =
      activeSession && activeSession.role === 'teacher' && activeSession.subject
        ? activeSession.subject
        : initialHubSelection.selectedSubject || 'Mathematics';

    function clearLoginErrors() {
      if (loginEmailError) {
        loginEmailError.textContent = '';
      }
      if (loginPasswordError) {
        loginPasswordError.textContent = '';
      }
      if (loginEmailInput) {
        loginEmailInput.classList.remove('is-invalid');
      }
      if (loginPasswordInput) {
        loginPasswordInput.classList.remove('is-invalid');
      }
      if (resetEmailError) {
        resetEmailError.textContent = '';
      }
      if (resetEmailInput) {
        resetEmailInput.classList.remove('is-invalid');
      }
    }

    /**
     * Automatically fills the Teacher demo name, email, and password
     * whenever the Teacher tab is opened or the Subject dropdown changes.
     */
    function applyTeacherDemoCredentials(subjectName) {
      var teacher = RuralRiseLogic.getDemoTeacherForSubject(subjectName);
      if (teacherDemoNameEl) {
        teacherDemoNameEl.textContent = teacher.name;
      }
      if (teacherDemoDeptEl) {
        teacherDemoDeptEl.textContent = teacher.subject;
      }
      if (loginEmailInput) {
        loginEmailInput.value = teacher.email;
      }
      if (loginPasswordInput) {
        loginPasswordInput.value = teacher.password;
      }
    }

    /**
     * Pre-fills convenient demo credentials for Student Login while allowing edits.
     */
    function applyStudentDemoCredentials() {
      var profile = loadStudentProfile();
      var shortName = profile.name.replace(/\s*\(Current Session\)\s*$/i, '').trim();
      if (loginStudentNameInput) {
        loginStudentNameInput.value = shortName || 'Aarav K.';
      }
      if (loginEmailInput) {
        loginEmailInput.value = profile.email || 'aarav.student@vidyanova.edu.in';
      }
      if (loginPasswordInput) {
        loginPasswordInput.value = 'student123';
      }
    }

    function setLoginRole(role) {
      state.loginRole = role === 'teacher' ? 'teacher' : 'student';

      roleTabButtons.forEach(function (tab) {
        var isSelected = tab.getAttribute('data-role') === state.loginRole;
        tab.classList.toggle('active', isSelected);
        tab.setAttribute('aria-selected', String(isSelected));
      });

      var isTeacher = state.loginRole === 'teacher';
      if (teacherLoginFields) {
        teacherLoginFields.hidden = !isTeacher;
      }
      if (studentLoginNote) {
        studentLoginNote.hidden = isTeacher;
      }
      if (studentNameGroup) {
        studentNameGroup.hidden = isTeacher;
      }

      if (isTeacher) {
        loginEmailLabel.textContent = 'Teacher Email';
        loginEmailInput.placeholder = 'teacher.math@vidyanova.edu.in';
        loginSubmitBtn.textContent = 'Login as Teacher';
        var selectedSubj = teacherSubjectSelect
          ? teacherSubjectSelect.value
          : 'Mathematics';
        applyTeacherDemoCredentials(selectedSubj);
      } else {
        loginEmailLabel.textContent = 'Student Email';
        loginEmailInput.placeholder = 'student@vidyanova.edu.in';
        loginSubmitBtn.textContent = 'Login as Student';
        applyStudentDemoCredentials();
      }

      clearLoginErrors();
    }

    function showLoginView(viewName) {
      var roleTabsContainer = document.querySelector('.role-tabs');
      loginForm.hidden = viewName !== 'login';
      forgotForm.hidden = viewName !== 'forgot';
      loginSuccessPanel.hidden = viewName !== 'success';
      if (roleTabsContainer) {
        roleTabsContainer.hidden = viewName !== 'login';
      }
    }

    function openLoginModal(initialRole) {
      if (!loginModal) {
        return;
      }
      state.lastFocusedElement = document.activeElement;
      setLoginRole(initialRole || 'student');
      showLoginView('login');
      resetSuccessMsg.hidden = true;
      loginModal.hidden = false;
      document.body.style.overflow = 'hidden';
      if (state.loginRole === 'teacher' && teacherSubjectSelect) {
        teacherSubjectSelect.focus();
      } else {
        loginEmailInput.focus();
      }
    }

    function closeLoginModal() {
      if (!loginModal || loginModal.hidden) {
        return;
      }
      loginModal.hidden = true;
      document.body.style.overflow = '';
      if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
        state.lastFocusedElement.focus();
      }
    }

    /**
     * Syncs the navbar Login/Logout button text and styling across pages.
     */
    function updateNavbarAuthUI() {
      if (!headerLoginBtn) {
        return;
      }

      if (activeSession && activeSession.role === 'teacher') {
        var subjectLabel = activeSession.subject || 'Mathematics';
        var btnText = 'Teacher: ' + subjectLabel + ' | Logout';
        headerLoginBtn.textContent = btnText;
        headerLoginBtn.classList.add('is-teacher-active');
        headerLoginBtn.classList.remove('is-student-active');
        headerLoginBtn.setAttribute(
          'aria-label',
          'Logged in as ' + subjectLabel + ' teacher. Click to logout.'
        );
        if (mobileLoginBtn) {
          mobileLoginBtn.textContent = btnText;
        }
        if (demoSessionBar) {
          demoSessionBar.hidden = true;
        }
      } else if (activeSession && activeSession.role === 'student') {
        var shortStudentName = (activeSession.name || 'Student')
          .replace(/\s*\(Current Session\)\s*$/i, '')
          .trim();
        var stuText = 'Student: ' + shortStudentName + ' | Logout';
        headerLoginBtn.textContent = stuText;
        headerLoginBtn.classList.remove('is-teacher-active');
        headerLoginBtn.classList.add('is-student-active');
        headerLoginBtn.setAttribute(
          'aria-label',
          'Logged in as student ' + shortStudentName + '. Click to logout.'
        );
        if (mobileLoginBtn) {
          mobileLoginBtn.textContent = stuText;
        }
        if (demoSessionBar && demoSessionText) {
          demoSessionText.textContent =
            'Student Mode Active: ' +
            shortStudentName +
            ' (' +
            activeSession.email +
            ') — Progress syncs automatically to the Analytics Dashboard.';
          demoSessionBar.hidden = false;
        }
      } else {
        headerLoginBtn.textContent = 'Login';
        headerLoginBtn.classList.remove('is-teacher-active', 'is-student-active');
        headerLoginBtn.removeAttribute('aria-label');
        if (mobileLoginBtn) {
          mobileLoginBtn.textContent = 'Login to VidyaNova';
        }
        if (demoSessionBar) {
          demoSessionBar.hidden = true;
        }
      }
    }

    /**
     * Renders the Personal Student Analytics View (#student-analytics)
     * showing ONLY the active student's own progress across all 5 subjects.
     * No other students are ever displayed in Student Mode.
     */
    function renderStudentAnalytics() {
      if (!studentAnalyticsSection) {
        return;
      }

      var profile = loadStudentProfile();
      var completedIds = loadCompletedLessons();
      var quizScores = loadQuizScores();

      var summary = RuralRiseLogic.buildPersonalStudentAnalytics(
        profile,
        completedIds,
        quizScores,
        activeStudentAnalyticsClass
      );
      activeStudentAnalyticsClass = summary.studentClass;

      if (saClassSelect) {
        saClassSelect.value = summary.studentClass;
      }
      if (saHubLink) {
        saHubLink.setAttribute(
          'href',
          'learning-hub.html?class=' + encodeURIComponent(summary.studentClass)
        );
      }
      if (saStudentNameEl) {
        saStudentNameEl.textContent = summary.studentName;
      }
      if (saClassBadgeEl) {
        saClassBadgeEl.textContent = 'Class ' + summary.studentClass;
      }
      if (saStudentMetaEl) {
        saStudentMetaEl.textContent =
          activeSession && activeSession.role === 'student' && summary.studentEmail
            ? summary.studentEmail + ' · Personal progress only'
            : 'Personal progress · Saved on this device';
      }

      if (saVideosCompletedEl) {
        saVideosCompletedEl.textContent =
          summary.totalVideosCompleted + ' / ' + summary.totalVideosAvailable;
      }
      if (saVideosBarEl) {
        saVideosBarEl.style.width = summary.overallVideoPercent + '%';
      }
      if (saVideosMetaEl) {
        saVideosMetaEl.textContent =
          summary.overallVideoPercent +
          '% of Class ' +
          summary.studentClass +
          ' video lessons watched';
      }

      if (saQuizzesTakenEl) {
        saQuizzesTakenEl.textContent =
          summary.quizzesTaken + ' / ' + summary.totalSubjects;
      }
      if (saQuizzesMetaEl) {
        saQuizzesMetaEl.textContent =
          summary.quizzesTaken > 0
            ? 'Average score: ' +
              summary.avgQuizScore +
              ' / 5 (' +
              summary.avgQuizPercent +
              '%)'
            : 'Take a chapter quiz in Learning Hub to see your score';
      }

      if (saOverallProgressEl) {
        saOverallProgressEl.textContent = summary.overallProgressPercent + '%';
      }
      if (saOverallBarEl) {
        saOverallBarEl.style.width = summary.overallProgressPercent + '%';
      }
      if (saOverallMetaEl) {
        saOverallMetaEl.textContent = summary.strongestSubject
          ? 'Strongest subject: ' + summary.strongestSubject
          : 'Watch lessons and try quizzes to build your progress';
      }

      if (saTableHeadingEl) {
        saTableHeadingEl.textContent =
          'My Progress by Subject — Class ' + summary.studentClass;
      }
      if (saTableSummaryEl) {
        saTableSummaryEl.textContent =
          'Showing only ' +
          summary.studentName +
          "'s personal progress across all 5 subjects in Class " +
          summary.studentClass +
          '.';
      }

      if (!saSubjectRowsEl) {
        return;
      }
      saSubjectRowsEl.innerHTML = '';

      summary.subjects.forEach(function (item) {
        var tr = document.createElement('tr');

        // Column 1: Color-Coded Subject Badge
        var tdSubject = document.createElement('td');
        tdSubject.setAttribute('data-label', 'Subject');
        var subjectCell = document.createElement('div');
        subjectCell.className = 'sa-subject-cell';

        var badge = document.createElement('span');
        badge.className = 'subject-badge ' + item.badgeClass;
        var dot = document.createElement('span');
        dot.className = 'subject-badge-dot';
        dot.setAttribute('aria-hidden', 'true');
        var badgeText = document.createElement('span');
        badgeText.textContent = item.subject;
        badge.appendChild(dot);
        badge.appendChild(badgeText);

        var caption = document.createElement('span');
        caption.className = 'sa-subject-caption';
        caption.textContent = 'Class ' + summary.studentClass + ' Syllabus';

        subjectCell.appendChild(badge);
        subjectCell.appendChild(caption);
        tdSubject.appendChild(subjectCell);

        // Column 2: Video Lesson Progress Bar
        var tdVideo = document.createElement('td');
        tdVideo.setAttribute('data-label', 'Video Lesson Progress');
        var videoCell = document.createElement('div');
        videoCell.className = 'td-progress-cell';

        var videoHead = document.createElement('div');
        videoHead.className = 'td-progress-head';
        var videoLabel = document.createElement('span');
        videoLabel.className = 'td-progress-label';
        videoLabel.textContent =
          item.videosCompleted + ' / ' + item.totalVideos + ' Videos';
        var videoPct = document.createElement('span');
        videoPct.className = 'td-progress-pct';
        videoPct.textContent = item.videoPercent + '%';
        videoHead.appendChild(videoLabel);
        videoHead.appendChild(videoPct);

        var videoTrack = document.createElement('div');
        videoTrack.className = 'td-bar-track';
        videoTrack.setAttribute('role', 'progressbar');
        videoTrack.setAttribute('aria-label', item.subject + ' video lesson progress');
        videoTrack.setAttribute('aria-valuemin', '0');
        videoTrack.setAttribute('aria-valuemax', '100');
        videoTrack.setAttribute('aria-valuenow', String(item.videoPercent));
        var videoFill = document.createElement('div');
        videoFill.className = 'td-bar-fill';
        videoFill.style.width = item.videoPercent + '%';
        videoTrack.appendChild(videoFill);

        videoCell.appendChild(videoHead);
        videoCell.appendChild(videoTrack);
        tdVideo.appendChild(videoCell);

        // Column 3: Chapter Quiz Marks + Status Pill
        var tdQuiz = document.createElement('td');
        tdQuiz.setAttribute('data-label', 'Chapter Quiz Marks');
        var quizCell = document.createElement('div');
        quizCell.className = 'td-quiz-cell';

        var quizText = document.createElement('span');
        quizText.className = 'td-quiz-score-text';
        quizText.textContent =
          item.quizScore !== null
            ? item.quizScore + ' / ' + item.quizTotal + ' (' + item.quizPercent + '%)'
            : 'Not attempted';

        var statusBadge = document.createElement('span');
        statusBadge.className =
          'td-status-pill td-status-' + item.quizStatus.key;
        statusBadge.textContent = item.quizStatus.label;

        quizCell.appendChild(quizText);
        quizCell.appendChild(statusBadge);
        tdQuiz.appendChild(quizCell);

        // Column 4: Overall Subject Progress Bar
        var tdOverall = document.createElement('td');
        tdOverall.setAttribute('data-label', 'Overall Subject Progress');
        var overallCell = document.createElement('div');
        overallCell.className = 'td-progress-cell';

        var overallHead = document.createElement('div');
        overallHead.className = 'td-progress-head';
        var overallLabel = document.createElement('span');
        overallLabel.className = 'td-progress-label';
        overallLabel.textContent = 'Combined Score';
        var overallPct = document.createElement('span');
        overallPct.className = 'td-progress-pct';
        overallPct.textContent = item.overallPercent + '%';
        overallHead.appendChild(overallLabel);
        overallHead.appendChild(overallPct);

        var overallTrack = document.createElement('div');
        overallTrack.className = 'td-bar-track';
        overallTrack.setAttribute('role', 'progressbar');
        overallTrack.setAttribute('aria-label', item.subject + ' overall progress');
        overallTrack.setAttribute('aria-valuemin', '0');
        overallTrack.setAttribute('aria-valuemax', '100');
        overallTrack.setAttribute('aria-valuenow', String(item.overallPercent));
        var overallFill = document.createElement('div');
        overallFill.className = 'td-bar-fill td-bar-fill-overall';
        overallFill.style.width = item.overallPercent + '%';
        overallTrack.appendChild(overallFill);

        overallCell.appendChild(overallHead);
        overallCell.appendChild(overallTrack);
        tdOverall.appendChild(overallCell);

        // Column 5: Quick Resume Link to Learning Hub
        var tdAction = document.createElement('td');
        tdAction.setAttribute('data-label', 'Study');
        var link = document.createElement('a');
        link.className = 'sa-action-link';
        link.href = item.resumeUrl;
        link.textContent =
          item.videosCompleted > 0 || item.quizScore !== null
            ? 'Continue'
            : 'Start';
        tdAction.appendChild(link);

        tr.appendChild(tdSubject);
        tr.appendChild(tdVideo);
        tr.appendChild(tdQuiz);
        tr.appendChild(tdOverall);
        tr.appendChild(tdAction);
        saSubjectRowsEl.appendChild(tr);
      });
    }

    /**
     * Renders the Subject-Specific Teacher Analytics Dashboard (#teacher-dashboard)
     * ONLY when logged in as a Teacher.
     */
    function renderTeacherDashboard() {
      var isTeacher = Boolean(activeSession && activeSession.role === 'teacher');
      if (!teacherDashboardSection || !isTeacher) {
        return;
      }

      var subject = activeSession.subject || activeAnalyticsSubject || 'Mathematics';
      activeAnalyticsSubject = subject;

      var teacherInfo = RuralRiseLogic.getDemoTeacherForSubject(subject);
      var teacherName = activeSession.name || teacherInfo.name;
      var teacherEmail = activeSession.email || teacherInfo.email;

      // Sync dropdown controls
      if (dashboardSubjectSwitch) {
        dashboardSubjectSwitch.value = subject;
      }
      if (dashboardClassFilter) {
        dashboardClassFilter.value = teacherDashboardClassFilter;
      }

      // Update Header & Faculty KPI Card
      if (tdKickerEl) {
        tdKickerEl.textContent = 'Teacher Analytics Workspace';
      }
      if (tdTitleEl) {
        tdTitleEl.textContent = subject + ' Teacher Dashboard';
      }
      if (tdFacultyLabelEl) {
        tdFacultyLabelEl.textContent = 'Logged-in Faculty';
      }
      if (tdTeacherNameEl) {
        tdTeacherNameEl.textContent = teacherName;
      }
      if (tdTeacherEmailEl) {
        tdTeacherEmailEl.textContent = teacherEmail;
      }
      if (tdSubjectBadgeEl && tdSubjectBadgeTextEl) {
        tdSubjectBadgeEl.className =
          'subject-badge ' + RuralRiseLogic.getSubjectBadgeClass(subject);
        tdSubjectBadgeTextEl.textContent = subject;
      }

      // Build live student record from localStorage and merge at top of roster
      var liveProfile = loadStudentProfile();
      var liveCompletedIds = loadCompletedLessons();
      var liveQuizScores = loadQuizScores();
      var liveStudentRecord = RuralRiseLogic.buildLiveStudentSubjectRecord(
        liveProfile,
        liveCompletedIds,
        liveQuizScores,
        subject
      );

      var combinedRoster = [liveStudentRecord].concat(DEMO_ROSTER_STUDENTS);
      var metrics = RuralRiseLogic.buildTeacherDashboardMetrics(
        combinedRoster,
        subject,
        teacherDashboardClassFilter
      );

      // Update Overview KPI Cards
      if (tdTotalStudentsEl) {
        tdTotalStudentsEl.textContent = String(metrics.totalStudents);
      }
      if (tdStudentsMetaEl) {
        tdStudentsMetaEl.textContent =
          teacherDashboardClassFilter === 'all'
            ? 'Grades 6–10 · Includes live student session'
            : 'Class ' + teacherDashboardClassFilter + ' · Filtered roster view';
      }
      if (tdAvgCompletionEl) {
        tdAvgCompletionEl.textContent = metrics.avgVideoCompletion + '%';
      }
      if (tdAvgCompletionBarEl) {
        tdAvgCompletionBarEl.style.width = metrics.avgVideoCompletion + '%';
      }
      if (tdAvgQuizEl) {
        tdAvgQuizEl.textContent =
          metrics.quizAttemptsCount > 0 ? metrics.avgQuizScore + ' / 5' : '— / 5';
      }
      if (tdQuizMetaEl) {
        tdQuizMetaEl.textContent =
          metrics.quizAttemptsCount > 0
            ? metrics.avgQuizPercent +
              '% average · ' +
              metrics.statusCounts.excellent +
              ' Excellent, ' +
              metrics.statusCounts.help +
              ' Needs Help'
            : 'No graded quiz attempts in this filter yet';
      }

      // Update Roster Heading & Summary
      if (tdRosterHeadingEl) {
        tdRosterHeadingEl.textContent =
          'Student Progress & Quiz Marks — ' + subject;
      }
      if (tdRosterSummaryEl) {
        var classLabel =
          teacherDashboardClassFilter === 'all'
            ? 'All Classes (6–10)'
            : 'Class ' + teacherDashboardClassFilter;
        tdRosterSummaryEl.textContent =
          'Showing ' +
          metrics.totalStudents +
          ' student' +
          (metrics.totalStudents === 1 ? '' : 's') +
          ' in ' +
          classLabel +
          ' · Overall average progress: ' +
          metrics.avgOverallProgress +
          '%.';
      }

      // Render Student Progress Rows safely using DOM APIs
      if (!tdStudentRowsEl) {
        return;
      }
      tdStudentRowsEl.innerHTML = '';

      if (metrics.rows.length === 0) {
        if (tdEmptyStateEl) {
          tdEmptyStateEl.hidden = false;
        }
        return;
      }
      if (tdEmptyStateEl) {
        tdEmptyStateEl.hidden = true;
      }

      metrics.rows.forEach(function (row) {
        var tr = document.createElement('tr');
        if (row.isLiveSession) {
          tr.className = 'td-row-live';
        }

        // Column 1: Student Name & Class
        var tdStudent = document.createElement('td');
        tdStudent.setAttribute('data-label', 'Student & Class');
        var studentWrap = document.createElement('div');
        studentWrap.className = 'td-student-cell';

        var nameRow = document.createElement('div');
        nameRow.className = 'td-student-name-row';
        var nameSpan = document.createElement('span');
        nameSpan.className = 'td-student-name';
        nameSpan.textContent = row.name;
        nameRow.appendChild(nameSpan);

        if (row.isLiveSession) {
          var liveTag = document.createElement('span');
          liveTag.className = 'td-live-tag';
          liveTag.textContent = 'Live Session';
          nameRow.appendChild(liveTag);
        }

        var classSpan = document.createElement('span');
        classSpan.className = 'td-student-class';
        classSpan.textContent = 'Class ' + row.studentClass;

        studentWrap.appendChild(nameRow);
        studentWrap.appendChild(classSpan);
        tdStudent.appendChild(studentWrap);

        // Column 2: Subject Lesson Progress Bar
        var tdVideo = document.createElement('td');
        tdVideo.setAttribute('data-label', 'Subject Lesson Progress');
        var videoCell = document.createElement('div');
        videoCell.className = 'td-progress-cell';

        var videoHead = document.createElement('div');
        videoHead.className = 'td-progress-head';
        var videoLabel = document.createElement('span');
        videoLabel.className = 'td-progress-label';
        videoLabel.textContent =
          row.videosCompleted + ' / ' + row.totalVideos + ' Videos';
        var videoPct = document.createElement('span');
        videoPct.className = 'td-progress-pct';
        videoPct.textContent = row.videoPercent + '%';
        videoHead.appendChild(videoLabel);
        videoHead.appendChild(videoPct);

        var videoTrack = document.createElement('div');
        videoTrack.className = 'td-bar-track';
        videoTrack.setAttribute('role', 'progressbar');
        videoTrack.setAttribute('aria-label', row.name + ' video lesson progress');
        videoTrack.setAttribute('aria-valuemin', '0');
        videoTrack.setAttribute('aria-valuemax', '100');
        videoTrack.setAttribute('aria-valuenow', String(row.videoPercent));
        var videoFill = document.createElement('div');
        videoFill.className = 'td-bar-fill';
        videoFill.style.width = row.videoPercent + '%';
        videoTrack.appendChild(videoFill);

        videoCell.appendChild(videoHead);
        videoCell.appendChild(videoTrack);
        tdVideo.appendChild(videoCell);

        // Column 3: Chapter Quiz Marks + Color-Coded Status Badge
        var tdQuiz = document.createElement('td');
        tdQuiz.setAttribute('data-label', 'Chapter Quiz Marks');
        var quizCell = document.createElement('div');
        quizCell.className = 'td-quiz-cell';

        var quizText = document.createElement('span');
        quizText.className = 'td-quiz-score-text';
        quizText.textContent =
          row.quizScore !== null
            ? row.quizScore + ' / ' + row.quizTotal + ' (' + row.quizPercent + '%)'
            : 'Not attempted';

        var statusBadge = document.createElement('span');
        statusBadge.className =
          'td-status-pill td-status-' + row.quizStatus.key;
        statusBadge.textContent = row.quizStatus.label;

        quizCell.appendChild(quizText);
        quizCell.appendChild(statusBadge);
        tdQuiz.appendChild(quizCell);

        // Column 4: Overall Subject Progress Bar (Video + Quiz Combined)
        var tdOverall = document.createElement('td');
        tdOverall.setAttribute('data-label', 'Overall Subject Progress');
        var overallCell = document.createElement('div');
        overallCell.className = 'td-progress-cell';

        var overallHead = document.createElement('div');
        overallHead.className = 'td-progress-head';
        var overallLabel = document.createElement('span');
        overallLabel.className = 'td-progress-label';
        overallLabel.textContent = 'Combined Score';
        var overallPct = document.createElement('span');
        overallPct.className = 'td-progress-pct';
        overallPct.textContent = row.overallPercent + '%';
        overallHead.appendChild(overallLabel);
        overallHead.appendChild(overallPct);

        var overallTrack = document.createElement('div');
        overallTrack.className = 'td-bar-track';
        overallTrack.setAttribute('role', 'progressbar');
        overallTrack.setAttribute('aria-label', row.name + ' overall subject progress');
        overallTrack.setAttribute('aria-valuemin', '0');
        overallTrack.setAttribute('aria-valuemax', '100');
        overallTrack.setAttribute('aria-valuenow', String(row.overallPercent));
        var overallFill = document.createElement('div');
        overallFill.className = 'td-bar-fill td-bar-fill-overall';
        overallFill.style.width = row.overallPercent + '%';
        overallTrack.appendChild(overallFill);

        overallCell.appendChild(overallHead);
        overallCell.appendChild(overallTrack);
        tdOverall.appendChild(overallCell);

        tr.appendChild(tdStudent);
        tr.appendChild(tdVideo);
        tr.appendChild(tdQuiz);
        tr.appendChild(tdOverall);
        tdStudentRowsEl.appendChild(tr);
      });
    }

    /**
     * Syncs navbar login state and switches analytics.html strictly between:
     * - Student Mode (#student-analytics): shows ONLY the student's own subject progress
     * - Teacher Mode (#teacher-dashboard): shows full class roster for the teacher's subject
     */
    function syncDashboardVisibility(shouldScrollTop) {
      var isTeacher = Boolean(activeSession && activeSession.role === 'teacher');
      updateNavbarAuthUI();

      if (studentAnalyticsSection && teacherDashboardSection) {
        studentAnalyticsSection.hidden = isTeacher;
        teacherDashboardSection.hidden = !isTeacher;

        if (isTeacher) {
          if (activeSession.subject) {
            activeAnalyticsSubject = activeSession.subject;
          }
          renderTeacherDashboard();
        } else {
          renderStudentAnalytics();
        }

        if (shouldScrollTop) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      if (teacherDashboardSection && studentLandingSections) {
        teacherDashboardSection.hidden = !isTeacher;
        studentLandingSections.hidden = isTeacher;

        if (isTeacher) {
          renderTeacherDashboard();
          if (shouldScrollTop) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }
      }
    }

    function logoutCurrentUser() {
      activeSession = null;
      clearAuthSession();
      teacherDashboardClassFilter = 'all';
      syncDashboardVisibility(true);
    }

    if (saClassSelect) {
      saClassSelect.addEventListener('change', function () {
        activeStudentAnalyticsClass = saClassSelect.value || '6';
        var currentProfile = loadStudentProfile();
        currentProfile.studentClass = activeStudentAnalyticsClass;
        saveStudentProfile(currentProfile);
        renderStudentAnalytics();
      });
    }

    // Wire all Login trigger buttons (Navbar button acts as Logout when already signed in)
    openLoginTriggers.forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var isNavbarAuthBtn =
          trigger.id === 'open-login-btn' ||
          trigger.classList.contains('mobile-login-btn');

        if (isNavbarAuthBtn && activeSession) {
          logoutCurrentUser();
          if (menuToggleBtn && menuToggleBtn.getAttribute('aria-expanded') === 'true') {
            setMobileMenuOpen(false);
          }
          return;
        }

        var preferredRole = trigger.getAttribute('data-open-login') || 'student';
        openLoginModal(preferredRole);
      });
    });

    if (teacherSubjectSelect) {
      teacherSubjectSelect.addEventListener('change', function () {
        if (state.loginRole === 'teacher') {
          applyTeacherDemoCredentials(teacherSubjectSelect.value);
        }
      });
    }

    if (dashboardSubjectSwitch) {
      dashboardSubjectSwitch.addEventListener('change', function () {
        if (!activeSession || activeSession.role !== 'teacher') {
          return;
        }
        var nextSubject = dashboardSubjectSwitch.value || 'Mathematics';
        activeAnalyticsSubject = nextSubject;
        var nextTeacher = RuralRiseLogic.getDemoTeacherForSubject(nextSubject);
        activeSession = {
          role: 'teacher',
          name: nextTeacher.name,
          email: nextTeacher.email,
          subject: nextTeacher.subject,
        };
        saveAuthSession(activeSession);
        updateNavbarAuthUI();
        renderTeacherDashboard();
      });
    }

    if (dashboardClassFilter) {
      dashboardClassFilter.addEventListener('change', function () {
        teacherDashboardClassFilter = dashboardClassFilter.value || 'all';
        renderTeacherDashboard();
      });
    }

    if (dashboardLogoutBtn) {
      dashboardLogoutBtn.addEventListener('click', logoutCurrentUser);
    }

    if (closeLoginBtn) {
      closeLoginBtn.addEventListener('click', closeLoginModal);
    }

    if (loginModal) {
      loginModal.addEventListener('click', function (event) {
        if (event.target === loginModal) {
          closeLoginModal();
        }
      });
    }

    roleTabButtons.forEach(function (tab) {
      tab.addEventListener('click', function () {
        setLoginRole(tab.getAttribute('data-role'));
      });
    });

    if (togglePasswordBtn && loginPasswordInput) {
      togglePasswordBtn.addEventListener('click', function () {
        var isHidden = loginPasswordInput.type === 'password';
        loginPasswordInput.type = isHidden ? 'text' : 'password';
        togglePasswordBtn.textContent = isHidden ? 'Hide' : 'Show';
        togglePasswordBtn.setAttribute(
          'aria-label',
          isHidden ? 'Hide password' : 'Show password'
        );
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', function (event) {
        event.preventDefault();
        clearLoginErrors();

        var validation = RuralRiseLogic.validateLoginForm({
          email: loginEmailInput.value,
          password: loginPasswordInput.value,
        });

        if (!validation.valid) {
          if (validation.errors.email) {
            loginEmailError.textContent = validation.errors.email;
            loginEmailInput.classList.add('is-invalid');
          }
          if (validation.errors.password) {
            loginPasswordError.textContent = validation.errors.password;
            loginPasswordInput.classList.add('is-invalid');
          }
          return;
        }

        var cleanEmail = loginEmailInput.value.trim();

        if (state.loginRole === 'teacher') {
          var chosenSubject = teacherSubjectSelect
            ? teacherSubjectSelect.value
            : 'Mathematics';
          var demoTeacher = RuralRiseLogic.getDemoTeacherForSubject(chosenSubject);

          activeSession = {
            role: 'teacher',
            name: demoTeacher.name,
            email: cleanEmail,
            subject: demoTeacher.subject,
          };
          activeAnalyticsSubject = demoTeacher.subject;
          saveAuthSession(activeSession);
          teacherDashboardClassFilter = 'all';
          closeLoginModal();

          if (teacherDashboardSection) {
            syncDashboardVisibility(true);
          } else {
            // Logged in as teacher from index.html or learning-hub.html: open dedicated Analytics page
            window.location.href = 'analytics.html';
          }
          return;
        }

        // Student Login Flow: Save student profile name so progress reflects in Analytics
        var enteredName = loginStudentNameInput
          ? loginStudentNameInput.value.trim()
          : '';
        var displayName = enteredName
          ? enteredName + ' (Current Session)'
          : 'Aarav K. (Current Session)';

        var currentProfile = loadStudentProfile();
        currentProfile.name = displayName;
        currentProfile.email = cleanEmail;
        saveStudentProfile(currentProfile);

        activeSession = {
          role: 'student',
          name: displayName,
          email: cleanEmail,
        };
        saveAuthSession(activeSession);
        syncDashboardVisibility(false);

        loginSuccessTitle.textContent = 'Student Profile Ready';
        loginSuccessBody.textContent =
          'Signed in as ' +
          displayName +
          ' (' +
          cleanEmail +
          '). Every video you complete and chapter quiz you submit will sync live to the Analytics Dashboard.';
        showLoginView('success');
      });
    }

    if (demoSignoutBtn) {
      demoSignoutBtn.addEventListener('click', logoutCurrentUser);
    }

    if (continueToHubBtn) {
      continueToHubBtn.addEventListener('click', function () {
        closeLoginModal();
        var hubSection = document.getElementById('learning-hub');
        if (hubSection) {
          hubSection.scrollIntoView({ behavior: 'smooth' });
        } else {
          window.location.href = 'learning-hub.html';
        }
      });
    }

    if (forgotBtn) {
      forgotBtn.addEventListener('click', function () {
        clearLoginErrors();
        resetSuccessMsg.hidden = true;
        showLoginView('forgot');
        resetEmailInput.focus();
      });
    }

    if (backToLoginBtn) {
      backToLoginBtn.addEventListener('click', function () {
        clearLoginErrors();
        showLoginView('login');
        loginEmailInput.focus();
      });
    }

    if (forgotForm) {
      forgotForm.addEventListener('submit', function (event) {
        event.preventDefault();
        resetEmailError.textContent = '';
        resetEmailInput.classList.remove('is-invalid');

        var email = resetEmailInput.value.trim();
        if (!RuralRiseLogic.isValidEmail(email)) {
          resetEmailError.textContent = 'Please enter a valid email address.';
          resetEmailInput.classList.add('is-invalid');
          return;
        }

        resetSuccessMsg.textContent =
          'Demo notice: A password reset link would be sent to ' +
          email +
          ' in a live deployment.';
        resetSuccessMsg.hidden = false;
        forgotForm.reset();
      });
    }

    // Apply initial Student / Teacher session view on page load
    syncDashboardVisibility(false);

    /* ----------------------------------------------------------------------
       11. GLOBAL ESCAPE KEY HANDLER FOR OPEN MODALS & MOBILE MENU
       ---------------------------------------------------------------------- */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (loginModal && !loginModal.hidden) {
          closeLoginModal();
        }
        if (notesModal && !notesModal.hidden) {
          closeNotesModal();
        }
        if (quizModal && !quizModal.hidden) {
          closeQuizModal();
        }
        if (menuToggleBtn && menuToggleBtn.getAttribute('aria-expanded') === 'true') {
          setMobileMenuOpen(false);
        }
      }
    });

    /* ----------------------------------------------------------------------
       12. CONTACT FORM VALIDATION & SUBMISSION FEEDBACK
       ---------------------------------------------------------------------- */
    var contactForm = document.getElementById('contact-form');
    var contactName = document.getElementById('contact-name');
    var contactEmail = document.getElementById('contact-email');
    var contactRole = document.getElementById('contact-role');
    var contactMessage = document.getElementById('contact-message');
    var contactNameErr = document.getElementById('contact-name-error');
    var contactEmailErr = document.getElementById('contact-email-error');
    var contactMessageErr = document.getElementById('contact-message-error');
    var contactSuccess = document.getElementById('contact-success');

    if (contactForm) {
      contactForm.addEventListener('submit', function (event) {
        event.preventDefault();

        contactNameErr.textContent = '';
        contactEmailErr.textContent = '';
        contactMessageErr.textContent = '';
        contactName.classList.remove('is-invalid');
        contactEmail.classList.remove('is-invalid');
        contactMessage.classList.remove('is-invalid');
        contactSuccess.hidden = true;

        var validation = RuralRiseLogic.validateContactForm({
          name: contactName.value,
          email: contactEmail.value,
          message: contactMessage.value,
        });

        if (!validation.valid) {
          if (validation.errors.name) {
            contactNameErr.textContent = validation.errors.name;
            contactName.classList.add('is-invalid');
          }
          if (validation.errors.email) {
            contactEmailErr.textContent = validation.errors.email;
            contactEmail.classList.add('is-invalid');
          }
          if (validation.errors.message) {
            contactMessageErr.textContent = validation.errors.message;
            contactMessage.classList.add('is-invalid');
          }
          return;
        }

        var senderName = contactName.value.trim();
        var senderRole = contactRole ? contactRole.value : 'Visitor';
        contactSuccess.textContent =
          'Thank you, ' +
          senderName +
          ' (' +
          senderRole +
          '). Your message has been recorded in this frontend demo.';
        contactSuccess.hidden = false;
        contactForm.reset();
      });
    }

    /* ----------------------------------------------------------------------
       INITIAL RENDER ON PAGE LOAD (ONLY ON LEARNING HUB PAGE)
       ---------------------------------------------------------------------- */
    if (document.getElementById('learning-hub')) {
      // Sync initial active states from URL query params (?class= & ?subject=)
      classCardButtons.forEach(function (cardBtn) {
        var isSelected = cardBtn.getAttribute('data-class') === state.selectedClass;
        cardBtn.classList.toggle('active', isSelected);
        cardBtn.setAttribute('aria-pressed', String(isSelected));
      });
      subjectPillButtons.forEach(function (pillBtn) {
        var isSelected = pillBtn.getAttribute('data-subject') === state.selectedSubject;
        pillBtn.classList.toggle('active', isSelected);
        pillBtn.setAttribute('aria-pressed', String(isSelected));
      });

      var initialLessons = getLessonsForSelection(
        state.selectedClass,
        state.selectedSubject
      );
      resetVideoPlayerToReadyState(initialLessons[0]);
      renderLearningHub();
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
