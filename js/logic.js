/* ==========================================================================
   RuralRise — Pure Logic Helpers (Vanilla JavaScript)
   Contains beginner-friendly functions for form validation, resource
   filtering, offline saving, and practice quiz grading.
   ========================================================================== */

(function (globalScope) {
  'use strict';

  /**
   * Checks whether an email address has a basic valid structure.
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
   * Validates Login form inputs for Student or Teacher demo login.
   * @param {{ email: string, password: string }} values
   * @returns {{ valid: boolean, errors: { email: string, password: string } }}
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
   * Validates the Contact Us inquiry form fields.
   * @param {{ name: string, email: string, message: string }} values
   * @returns {{ valid: boolean, errors: { name: string, email: string, message: string } }}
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
   * Filters Learning Hub resources by subject and optional saved-only mode.
   * @param {Array} resources
   * @param {string} subject - 'all' or a specific subject name
   * @param {Array<string>} savedIds
   * @param {boolean} savedOnly
   * @returns {Array}
   */
  function filterResources(resources, subject, savedIds, savedOnly) {
    var safeList = Array.isArray(resources) ? resources : [];
    var safeSaved = Array.isArray(savedIds) ? savedIds : [];

    return safeList.filter(function (item) {
      var matchesSubject = subject === 'all' || item.subject === subject;
      var matchesSaved = !savedOnly || safeSaved.indexOf(item.id) !== -1;
      return matchesSubject && matchesSaved;
    });
  }

  /**
   * Toggles a resource ID inside the offline-saved list without mutating input.
   * @param {Array<string>} savedIds
   * @param {string} resourceId
   * @returns {{ savedIds: Array<string>, isNowSaved: boolean }}
   */
  function toggleSavedResource(savedIds, resourceId) {
    var current = Array.isArray(savedIds) ? savedIds.slice() : [];
    var existingIndex = current.indexOf(resourceId);

    if (existingIndex !== -1) {
      current.splice(existingIndex, 1);
      return { savedIds: current, isNowSaved: false };
    }

    current.push(resourceId);
    return { savedIds: current, isNowSaved: true };
  }

  /**
   * Evaluates a student's selected answer for a quiz question.
   * @param {{ correctIndex: number }} question
   * @param {number} selectedIndex
   * @returns {{ isCorrect: boolean }}
   */
  function evaluateQuizAnswer(question, selectedIndex) {
    if (!question || typeof question.correctIndex !== 'number') {
      return { isCorrect: false };
    }
    return { isCorrect: selectedIndex === question.correctIndex };
  }

  var api = {
    isValidEmail: isValidEmail,
    validateLoginForm: validateLoginForm,
    validateContactForm: validateContactForm,
    filterResources: filterResources,
    toggleSavedResource: toggleSavedResource,
    evaluateQuizAnswer: evaluateQuizAnswer,
  };

  /* Export for Node.js unit tests OR attach to browser window */
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    globalScope.RuralRiseLogic = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
