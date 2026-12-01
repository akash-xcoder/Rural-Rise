/* ==========================================================================
   RuralRise — Frontend Interactive Script (Vanilla JavaScript)
   Handles:
   1. Responsive mobile navigation menu
   2. Active section highlighting on scroll
   3. Learning Hub subject filters, regional language preview & offline saving
   4. Interactive 3-question Practice Quiz
   5. Lesson Preview modal
   6. Student & Teacher Login modal (Frontend Demonstration)
   7. Contact form validation & feedback
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var Logic = window.RuralRiseLogic;
  var OFFLINE_STORAGE_KEY = 'ruralrise_saved_resources_v1';

  /* ========================================================================
     SAMPLE LEARNING HUB DATA (Bilingual Titles + Offline-Friendly Sizes)
     ======================================================================== */
  var STUDY_RESOURCES = [
    {
      id: 'math-fractions',
      subject: 'Mathematics',
      grade: 'Grade 7',
      format: 'PDF Notes',
      size: '1.1\u00A0MB',
      title: 'Fractions, Decimals & Everyday Ratios',
      regional: {
        hi: 'भिन्न, दशमलव और दैनिक अनुपात',
        mr: 'अपूर्णांक, दशांश आणि दैनंदिन गुणोत्तर',
        ta: 'பின்னங்கள், தசமங்கள் மற்றும் விகிதங்கள்',
      },
      description:
        'Step-by-step visual examples connecting fractions to village market weights, farming plots, and measurements.',
      summary:
        'Learn how fractions and decimals describe parts of a whole using practical rural examples like measuring grain in kilograms and dividing irrigation schedules.',
      points: [
        'Converting simple fractions into decimals cleanly',
        'Comparing ratios using visual bar models',
        '10 solved practice problems with answer keys',
      ],
    },
    {
      id: 'science-photosynthesis',
      subject: 'Science',
      grade: 'Grade 8',
      format: 'Visual Guide',
      size: '1.4\u00A0MB',
      title: 'How Plants Make Food: Photosynthesis',
      regional: {
        hi: 'पौधे भोजन कैसे बनाते हैं: प्रकाश संश्लेषण',
        mr: 'वनस्पती अन्न कसे तयार करतात: प्रकाशसंश्लेषण',
        ta: 'தாவரங்கள் உணவு தயாரிக்கும் முறை: ஒளிச்சேர்க்கை',
      },
      description:
        'Clear leaf diagrams explaining sunlight, chlorophyll, water transport, and oxygen release in simple language.',
      summary:
        'Understand how green leaves use sunlight, carbon dioxide from air, and water from roots to produce glucose and release fresh oxygen into the atmosphere.',
      points: [
        'Labeled diagram of leaf stomata and chlorophyll',
        'Simple sunlight and starch classroom experiment',
        'Quick recap table for school exam revision',
      ],
    },
    {
      id: 'english-grammar',
      subject: 'English',
      grade: 'Grade 6',
      format: 'Worksheet',
      size: '820\u00A0KB',
      title: 'Everyday English Sentences & Tenses',
      regional: {
        hi: 'दैनिक अंग्रेज़ी वाक्य और काल',
        mr: 'दैनंदिन इंग्रजी वाक्ये आणि काळ',
        ta: 'அன்றாட ஆங்கில வாக்கியங்கள் மற்றும் காலங்கள்',
      },
      description:
        'Beginner-friendly sentence building for speaking and writing confidently in school and everyday life.',
      summary:
        'Build confidence with present, past, and future tense verbs through short village-school conversations and fill-in-the-blank exercises.',
      points: [
        'Using simple present and past tenses naturally',
        '25 high-frequency classroom vocabulary words',
        'Short reading passage with comprehension questions',
      ],
    },
    {
      id: 'social-water',
      subject: 'Social Studies',
      grade: 'Grade 8',
      format: 'Study Pack',
      size: '1.2\u00A0MB',
      title: 'Water Resources & Community Conservation',
      regional: {
        hi: 'जल संसाधन और सामुदायिक संरक्षण',
        mr: 'जलसंपत्ती आणि सामुदायिक संवर्धन',
        ta: 'நீர் வளங்கள் மற்றும் சமூக பாதுகாப்பு',
      },
      description:
        'Explore rivers, rainwater harvesting, and local Gram Panchayat water management across rural India.',
      summary:
        'Discover why freshwater conservation matters for agriculture and drinking supply, and study proven rainwater harvesting methods used in Indian villages.',
      points: [
        'Major river basins and seasonal monsoon cycles',
        'How check dams and recharge pits restore groundwater',
        'Map-reading activity with key geography terms',
      ],
    },
    {
      id: 'math-geometry',
      subject: 'Mathematics',
      grade: 'Grade 9',
      format: 'Formula Sheet',
      size: '950\u00A0KB',
      title: 'Triangles, Angles & Land Area Basics',
      regional: {
        hi: 'त्रिभुज, कोण और भूमि क्षेत्रफल के मूल सिद्धांत',
        mr: 'त्रिकोण, कोन आणि जमीन क्षेत्रफळ मूलतत्त्वे',
        ta: 'முக்கோணங்கள், கோணங்கள் மற்றும் பரப்பளவு அடிப்படைகள்',
      },
      description:
        'Master triangle properties, Pythagoras theorem, and calculating area for real-world shapes.',
      summary:
        'Connect classroom geometry formulas directly to measuring fields, rooftops, and school playgrounds with clear step-by-step diagrams.',
      points: [
        'Angle sum property and types of triangles',
        'Visual proof of the Pythagoras theorem',
        'Area calculation practice for rectangles and triangles',
      ],
    },
    {
      id: 'science-electricity',
      subject: 'Science',
      grade: 'Grade 10',
      format: 'Notes',
      size: '1.3\u00A0MB',
      title: 'Electric Circuits & Solar Energy Basics',
      regional: {
        hi: 'विद्युत परिपथ और सौर ऊर्जा के मूल सिद्धांत',
        mr: 'विद्युत परिपथ आणि सौर ऊर्जा मूलतत्त्वे',
        ta: 'மின்சுற்றுகள் மற்றும் சூரிய ஆற்றல் அடிப்படைகள்',
      },
      description:
        'Learn current, voltage, series vs. parallel circuits, and how rural solar lamps convert sunlight into electricity.',
      summary:
        'Understand Ohm’s law, safe household circuit connections, and how photovoltaic solar panels power rural streetlights and school computers.',
      points: [
        'Circuit symbols and reading simple wiring diagrams',
        'Difference between series and parallel connections',
        'How solar energy supports clean rural electrification',
      ],
    },
  ];

  /* ========================================================================
     INTERACTIVE PRACTICE QUIZ DATA
     ======================================================================== */
  var QUIZ_QUESTIONS = [
    {
      question: 'Which gas do green plants take in from the air during photosynthesis?',
      options: ['Oxygen', 'Carbon Dioxide', 'Nitrogen', 'Hydrogen'],
      correctIndex: 1,
      explanation:
        'Plants absorb carbon dioxide through tiny leaf pores called stomata and release oxygen.',
    },
    {
      question: 'If a village library has 40 books and 1/4 of them are Science books, how many Science books are there?',
      options: ['8 books', '10 books', '12 books', '16 books'],
      correctIndex: 1,
      explanation:
        'One-fourth of 40 is 40 divided by 4, which equals 10 Science books.',
    },
    {
      question: 'Which method helps recharge village groundwater during the monsoon season?',
      options: [
        'Rainwater harvesting',
        'Cutting roadside trees',
        'Leaving taps open',
        'Burning crop stubble',
      ],
      correctIndex: 0,
      explanation:
        'Rainwater harvesting collects rooftop and surface rainwater so it can soak safely into underground aquifers.',
    },
  ];

  /* ========================================================================
     APPLICATION UI STATE
     ======================================================================== */
  var state = {
    activeSubject: 'all',
    activeLanguage: 'en',
    savedOnly: false,
    savedIds: loadSavedResources(),
    quizIndex: 0,
    quizScore: 0,
    quizAnswered: false,
    loginRole: 'student',
    lastFocusedElement: null,
  };

  /**
   * Loads saved offline resource IDs from localStorage safely.
   */
  function loadSavedResources() {
    try {
      var raw = window.localStorage.getItem(OFFLINE_STORAGE_KEY);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
      return [];
    }
  }

  /**
   * Persists saved offline resource IDs into localStorage.
   */
  function persistSavedResources(ids) {
    try {
      window.localStorage.setItem(OFFLINE_STORAGE_KEY, JSON.stringify(ids));
    } catch (error) {
      // Ignore storage quota errors in restricted browsing modes
    }
  }

  /* ========================================================================
     1. MOBILE NAVIGATION MENU
     ======================================================================== */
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
      var currentlyOpen = menuToggleBtn.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!currentlyOpen);
    });

    // Close mobile menu whenever a link inside it is clicked
    var mobileLinks = mobileNavDrawer.querySelectorAll('a, button');
    mobileLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setMobileMenuOpen(false);
      });
    });
  }

  /* ========================================================================
     2. ACTIVE NAVIGATION LINK HIGHLIGHT ON SCROLL
     ======================================================================== */
  var navLinks = document.querySelectorAll('.primary-nav .nav-link');
  var trackedSectionIds = ['home', 'about', 'features', 'learning-hub', 'contact'];

  function updateActiveNavLink() {
    var scrollPos = window.scrollY + 130;
    var activeId = 'home';

    trackedSectionIds.forEach(function (id) {
      var sectionEl = document.getElementById(id);
      if (sectionEl && sectionEl.offsetTop <= scrollPos) {
        activeId = id;
      }
    });

    navLinks.forEach(function (link) {
      var hrefId = link.getAttribute('href').replace('#', '');
      link.classList.toggle('active', hrefId === activeId);
    });
  }

  window.addEventListener('scroll', updateActiveNavLink, { passive: true });
  updateActiveNavLink();

  /* ========================================================================
     3. INTERACTIVE LEARNING HUB (FILTER, LANGUAGE, OFFLINE SAVE, PREVIEW)
     ======================================================================== */
  var resourceGrid = document.getElementById('resource-grid');
  var emptyStateEl = document.getElementById('resources-empty-state');
  var savedCountEl = document.getElementById('saved-count');
  var savedOnlyBtn = document.getElementById('saved-only-toggle');
  var resetFiltersBtn = document.getElementById('reset-filters-btn');
  var subjectButtons = document.querySelectorAll('.filter-btn');
  var languageButtons = document.querySelectorAll('.seg-btn');

  function updateSavedCounter() {
    if (savedCountEl) {
      savedCountEl.textContent = String(state.savedIds.length);
    }
  }

  function renderResources() {
    if (!resourceGrid) {
      return;
    }

    var filtered = Logic.filterResources(
      STUDY_RESOURCES,
      state.activeSubject,
      state.savedIds,
      state.savedOnly
    );

    resourceGrid.innerHTML = '';

    if (filtered.length === 0) {
      if (emptyStateEl) {
        emptyStateEl.hidden = false;
      }
      return;
    }

    if (emptyStateEl) {
      emptyStateEl.hidden = true;
    }

    filtered.forEach(function (item) {
      var isSaved = state.savedIds.indexOf(item.id) !== -1;
      var regionalTitle =
        state.activeLanguage !== 'en' && item.regional[state.activeLanguage]
          ? item.regional[state.activeLanguage]
          : '';

      var card = document.createElement('article');
      card.className = 'resource-card';

      var topDiv = document.createElement('div');

      var meta = document.createElement('p');
      meta.className = 'resource-meta';
      meta.textContent = item.subject + ' \u00B7 ' + item.grade + ' \u00B7 ' + item.format + ' (' + item.size + ')';
      topDiv.appendChild(meta);

      var heading = document.createElement('h3');
      heading.className = 'resource-title';
      heading.textContent = item.title;
      topDiv.appendChild(heading);

      if (regionalTitle) {
        var regionalEl = document.createElement('p');
        regionalEl.className = 'resource-regional';
        regionalEl.textContent = regionalTitle;
        topDiv.appendChild(regionalEl);
      }

      var desc = document.createElement('p');
      desc.className = 'resource-desc';
      desc.textContent = item.description;
      topDiv.appendChild(desc);

      var actions = document.createElement('div');
      actions.className = 'resource-actions';

      var previewBtn = document.createElement('button');
      previewBtn.type = 'button';
      previewBtn.className = 'resource-action-btn';
      previewBtn.textContent = 'Read Preview';
      previewBtn.setAttribute('aria-label', 'Read preview of ' + item.title);
      previewBtn.addEventListener('click', function () {
        openLessonModal(item);
      });

      var saveBtn = document.createElement('button');
      saveBtn.type = 'button';
      saveBtn.className = 'resource-action-btn resource-save-btn' + (isSaved ? ' is-saved' : '');
      saveBtn.textContent = isSaved ? 'Saved Offline' : 'Save Offline';
      saveBtn.setAttribute('aria-pressed', String(isSaved));
      saveBtn.setAttribute(
        'aria-label',
        (isSaved ? 'Remove ' : 'Save ') + item.title + ' for offline study'
      );
      saveBtn.addEventListener('click', function () {
        handleToggleOfflineSave(item.id);
      });

      actions.appendChild(previewBtn);
      actions.appendChild(saveBtn);

      card.appendChild(topDiv);
      card.appendChild(actions);
      resourceGrid.appendChild(card);
    });
  }

  function handleToggleOfflineSave(resourceId) {
    var result = Logic.toggleSavedResource(state.savedIds, resourceId);
    state.savedIds = result.savedIds;
    persistSavedResources(state.savedIds);
    updateSavedCounter();
    renderResources();

    // Also keep Lesson Preview modal button in sync if currently open
    if (currentPreviewLesson && currentPreviewLesson.id === resourceId) {
      updateLessonModalSaveButton(resourceId);
    }
  }

  // Subject Filter Buttons
  subjectButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      state.activeSubject = button.getAttribute('data-subject') || 'all';
      subjectButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn === button);
      });
      renderResources();
    });
  });

  // Regional Language Switcher Buttons
  languageButtons.forEach(function (button) {
    button.addEventListener('click', function () {
      state.activeLanguage = button.getAttribute('data-lang') || 'en';
      languageButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn === button);
      });
      renderResources();
    });
  });

  // Saved Offline Toggle Button
  if (savedOnlyBtn) {
    savedOnlyBtn.addEventListener('click', function () {
      state.savedOnly = !state.savedOnly;
      savedOnlyBtn.setAttribute('aria-pressed', String(state.savedOnly));
      renderResources();
    });
  }

  // Reset Filters Button in Empty State
  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', function () {
      state.activeSubject = 'all';
      state.savedOnly = false;
      if (savedOnlyBtn) {
        savedOnlyBtn.setAttribute('aria-pressed', 'false');
      }
      subjectButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-subject') === 'all');
      });
      renderResources();
    });
  }

  // Footer quick-jump links that filter the Learning Hub subject automatically
  var footerSubjectLinks = document.querySelectorAll('[data-jump-subject]');
  footerSubjectLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      var targetSubject = link.getAttribute('data-jump-subject') || 'all';
      state.activeSubject = targetSubject;
      state.savedOnly = false;
      if (savedOnlyBtn) {
        savedOnlyBtn.setAttribute('aria-pressed', 'false');
      }
      subjectButtons.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-subject') === targetSubject);
      });
      renderResources();
    });
  });

  /* ========================================================================
     4. INTERACTIVE PRACTICE QUIZ
     ======================================================================== */
  var quizProgressEl = document.getElementById('quiz-progress');
  var quizQuestionEl = document.getElementById('quiz-question');
  var quizOptionsEl = document.getElementById('quiz-options');
  var quizFeedbackEl = document.getElementById('quiz-feedback');
  var quizScoreEl = document.getElementById('quiz-score');
  var quizNextBtn = document.getElementById('quiz-next-btn');

  function renderQuizQuestion() {
    if (!quizQuestionEl || !quizOptionsEl) {
      return;
    }

    var total = QUIZ_QUESTIONS.length;
    var current = QUIZ_QUESTIONS[state.quizIndex];
    state.quizAnswered = false;

    quizProgressEl.textContent = 'Question ' + (state.quizIndex + 1) + ' of ' + total;
    quizQuestionEl.textContent = current.question;
    quizScoreEl.textContent = 'Score: ' + state.quizScore + ' / ' + total;
    quizFeedbackEl.hidden = true;
    quizFeedbackEl.textContent = '';
    quizNextBtn.hidden = true;

    quizOptionsEl.innerHTML = '';

    current.options.forEach(function (optionText, index) {
      var optionBtn = document.createElement('button');
      optionBtn.type = 'button';
      optionBtn.className = 'quiz-option-btn';
      optionBtn.textContent = optionText;
      optionBtn.addEventListener('click', function () {
        handleQuizOptionSelect(index);
      });
      quizOptionsEl.appendChild(optionBtn);
    });
  }

  function handleQuizOptionSelect(selectedIndex) {
    if (state.quizAnswered) {
      return;
    }
    state.quizAnswered = true;

    var current = QUIZ_QUESTIONS[state.quizIndex];
    var total = QUIZ_QUESTIONS.length;
    var evaluation = Logic.evaluateQuizAnswer(current, selectedIndex);

    if (evaluation.isCorrect) {
      state.quizScore += 1;
    }

    var optionButtons = quizOptionsEl.querySelectorAll('.quiz-option-btn');
    optionButtons.forEach(function (btn, idx) {
      btn.disabled = true;
      if (idx === current.correctIndex) {
        btn.classList.add('is-correct');
        btn.textContent = current.options[idx] + ' \u2014 Correct';
      } else if (idx === selectedIndex && !evaluation.isCorrect) {
        btn.classList.add('is-wrong');
        btn.textContent = current.options[idx] + ' \u2014 Try again next time';
      }
    });

    quizScoreEl.textContent = 'Score: ' + state.quizScore + ' / ' + total;
    quizFeedbackEl.textContent =
      (evaluation.isCorrect ? 'Correct! ' : 'Not quite — ') + current.explanation;
    quizFeedbackEl.hidden = false;

    quizNextBtn.textContent =
      state.quizIndex < total - 1 ? 'Next Question' : 'See Final Score';
    quizNextBtn.hidden = false;
  }

  function renderQuizSummary() {
    var total = QUIZ_QUESTIONS.length;
    quizProgressEl.textContent = 'Practice Complete';
    quizQuestionEl.textContent =
      'Great work! You scored ' + state.quizScore + ' out of ' + total + '.';
    quizOptionsEl.innerHTML = '';
    quizFeedbackEl.textContent =
      'Students on RuralRise can retake practice quizzes anytime to master each chapter before school exams.';
    quizFeedbackEl.hidden = false;
    quizNextBtn.textContent = 'Retake Quiz';
    quizNextBtn.hidden = false;
  }

  if (quizNextBtn) {
    quizNextBtn.addEventListener('click', function () {
      if (state.quizIndex < QUIZ_QUESTIONS.length - 1) {
        state.quizIndex += 1;
        renderQuizQuestion();
      } else if (quizNextBtn.textContent === 'See Final Score') {
        renderQuizSummary();
      } else {
        // Retake Quiz
        state.quizIndex = 0;
        state.quizScore = 0;
        renderQuizQuestion();
      }
    });
  }

  /* ========================================================================
     5. LESSON PREVIEW MODAL
     ======================================================================== */
  var lessonModal = document.getElementById('lesson-modal');
  var closeLessonModalBtn = document.getElementById('close-lesson-modal');
  var lessonCloseFooterBtn = document.getElementById('lesson-modal-close-btn');
  var lessonMetaEl = document.getElementById('lesson-modal-meta');
  var lessonTitleEl = document.getElementById('lesson-modal-title');
  var lessonRegionalEl = document.getElementById('lesson-modal-regional');
  var lessonSummaryEl = document.getElementById('lesson-modal-summary');
  var lessonPointsEl = document.getElementById('lesson-modal-points');
  var lessonSaveBtn = document.getElementById('lesson-modal-save-btn');
  var currentPreviewLesson = null;

  function updateLessonModalSaveButton(resourceId) {
    if (!lessonSaveBtn) {
      return;
    }
    var isSaved = state.savedIds.indexOf(resourceId) !== -1;
    lessonSaveBtn.textContent = isSaved ? 'Saved Offline' : 'Save Offline';
  }

  function openLessonModal(lesson) {
    if (!lessonModal) {
      return;
    }
    currentPreviewLesson = lesson;
    state.lastFocusedElement = document.activeElement;

    lessonMetaEl.textContent =
      lesson.subject + ' \u00B7 ' + lesson.grade + ' \u00B7 ' + lesson.format + ' (' + lesson.size + ')';
    lessonTitleEl.textContent = lesson.title;

    var regionalText =
      state.activeLanguage !== 'en' && lesson.regional[state.activeLanguage]
        ? lesson.regional[state.activeLanguage]
        : '';
    if (regionalText) {
      lessonRegionalEl.textContent = regionalText;
      lessonRegionalEl.hidden = false;
    } else {
      lessonRegionalEl.hidden = true;
    }

    lessonSummaryEl.textContent = lesson.summary;
    lessonPointsEl.innerHTML = '';
    lesson.points.forEach(function (point) {
      var li = document.createElement('li');
      li.textContent = point;
      lessonPointsEl.appendChild(li);
    });

    updateLessonModalSaveButton(lesson.id);
    lessonModal.hidden = false;
    document.body.style.overflow = 'hidden';
    closeLessonModalBtn.focus();
  }

  function closeLessonModal() {
    if (!lessonModal || lessonModal.hidden) {
      return;
    }
    lessonModal.hidden = true;
    currentPreviewLesson = null;
    document.body.style.overflow = '';
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === 'function') {
      state.lastFocusedElement.focus();
    }
  }

  if (closeLessonModalBtn) {
    closeLessonModalBtn.addEventListener('click', closeLessonModal);
  }
  if (lessonCloseFooterBtn) {
    lessonCloseFooterBtn.addEventListener('click', closeLessonModal);
  }
  if (lessonSaveBtn) {
    lessonSaveBtn.addEventListener('click', function () {
      if (currentPreviewLesson) {
        handleToggleOfflineSave(currentPreviewLesson.id);
      }
    });
  }
  if (lessonModal) {
    lessonModal.addEventListener('click', function (event) {
      if (event.target === lessonModal) {
        closeLessonModal();
      }
    });
  }

  /* ========================================================================
     6. LOGIN MODAL (STUDENT & TEACHER FRONTEND DEMONSTRATION)
     ======================================================================== */
  var loginModal = document.getElementById('login-modal');
  var closeLoginBtn = document.getElementById('close-login-modal');
  var openLoginTriggers = document.querySelectorAll('[data-open-login]');
  var roleTabButtons = document.querySelectorAll('.role-tab');
  var loginForm = document.getElementById('login-form');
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

  function clearLoginErrors() {
    loginEmailError.textContent = '';
    loginPasswordError.textContent = '';
    loginEmailInput.classList.remove('is-invalid');
    loginPasswordInput.classList.remove('is-invalid');
    resetEmailError.textContent = '';
    resetEmailInput.classList.remove('is-invalid');
  }

  function setLoginRole(role) {
    state.loginRole = role === 'teacher' ? 'teacher' : 'student';

    roleTabButtons.forEach(function (tab) {
      var isSelected = tab.getAttribute('data-role') === state.loginRole;
      tab.classList.toggle('active', isSelected);
      tab.setAttribute('aria-selected', String(isSelected));
    });

    if (state.loginRole === 'teacher') {
      loginEmailLabel.textContent = 'Teacher Email';
      loginEmailInput.placeholder = 'teacher@ruralrise.edu.in';
      loginSubmitBtn.textContent = 'Login as Teacher';
    } else {
      loginEmailLabel.textContent = 'Student Email';
      loginEmailInput.placeholder = 'student@ruralrise.edu.in';
      loginSubmitBtn.textContent = 'Login as Student';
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
    loginEmailInput.focus();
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

  openLoginTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var preferredRole = trigger.getAttribute('data-open-login') || 'student';
      openLoginModal(preferredRole);
    });
  });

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

  // Show / Hide Password Toggle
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

  // Handle Login Form Submission (Frontend Demonstration)
  if (loginForm) {
    loginForm.addEventListener('submit', function (event) {
      event.preventDefault();
      clearLoginErrors();

      var validation = Logic.validateLoginForm({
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

      var roleLabel = state.loginRole === 'teacher' ? 'Teacher' : 'Student';
      var cleanEmail = loginEmailInput.value.trim();

      loginSuccessTitle.textContent = roleLabel + ' Demo Login Complete';
      loginSuccessBody.textContent =
        'Signed in as ' +
        cleanEmail +
        ' (' +
        roleLabel +
        ' Demo). This is a frontend preview with no backend authentication.';

      // Update header notice bar so login state is visibly reflected on page
      if (demoSessionBar && demoSessionText) {
        demoSessionText.textContent =
          'Frontend Demo Active: Signed in as ' + roleLabel + ' (' + cleanEmail + ')';
        demoSessionBar.hidden = false;
      }
      if (headerLoginBtn) {
        headerLoginBtn.textContent = roleLabel + ' Demo';
      }

      loginForm.reset();
      showLoginView('success');
    });
  }

  // Demo Sign Out button
  if (demoSignoutBtn) {
    demoSignoutBtn.addEventListener('click', function () {
      if (demoSessionBar) {
        demoSessionBar.hidden = true;
      }
      if (headerLoginBtn) {
        headerLoginBtn.textContent = 'Login';
      }
    });
  }

  // Continue to Learning Hub after Demo Login
  if (continueToHubBtn) {
    continueToHubBtn.addEventListener('click', function () {
      closeLoginModal();
      var hubSection = document.getElementById('learning-hub');
      if (hubSection) {
        hubSection.scrollIntoView({ behavior: 'smooth' });
      }
    });
  }

  // Forgot Password Demo Flow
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
      if (!Logic.isValidEmail(email)) {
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

  // Close open modals or mobile menu with Escape key
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      if (loginModal && !loginModal.hidden) {
        closeLoginModal();
      }
      if (lessonModal && !lessonModal.hidden) {
        closeLessonModal();
      }
      if (menuToggleBtn && menuToggleBtn.getAttribute('aria-expanded') === 'true') {
        setMobileMenuOpen(false);
      }
    }
  });

  /* ========================================================================
     7. CONTACT FORM VALIDATION & SUBMISSION FEEDBACK
     ======================================================================== */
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

      var validation = Logic.validateContactForm({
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

  /* ========================================================================
     INITIAL RENDER ON PAGE LOAD
     ======================================================================== */
  updateSavedCounter();
  renderResources();
  renderQuizQuestion();
});
