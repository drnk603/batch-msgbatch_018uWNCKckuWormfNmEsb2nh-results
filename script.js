(function() {
  'use strict';

  if (typeof window.__app === 'undefined') {
    window.__app = {};
  }

  var __app = window.__app;

  function debounce(func, wait) {
    var timeout;
    return function() {
      var context = this;
      var args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function() {
        func.apply(context, args);
      }, wait);
    };
  }

  function throttle(func, limit) {
    var inThrottle;
    return function() {
      var args = arguments;
      var context = this;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function() {
          inThrottle = false;
        }, limit);
      }
    };
  }

  function initBurgerMenu() {
    if (__app.burgerInitialized) return;
    __app.burgerInitialized = true;

    var toggle = document.querySelector('.navbar-toggler');
    var navMenu = document.getElementById('navMenu');
    var body = document.body;

    if (!toggle || !navMenu) return;

    function closeMenu() {
      navMenu.classList.remove('show');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    }

    function openMenu() {
      navMenu.classList.add('show');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    }

    function toggleMenu() {
      if (navMenu.classList.contains('show')) {
        closeMenu();
      } else {
        openMenu();
      }
    }

    toggle.addEventListener('click', function(e) {
      e.preventDefault();
      toggleMenu();
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && navMenu.classList.contains('show')) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener('click', function(e) {
      if (navMenu.classList.contains('show') && !navMenu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    var navLinks = navMenu.querySelectorAll('.nav-link');
    for (var i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function() {
        closeMenu();
      });
    }

    var handleResize = debounce(function() {
      if (window.innerWidth >= 1024) {
        closeMenu();
      }
    }, 150);

    window.addEventListener('resize', handleResize, { passive: true });
  }

  function initSmoothScroll() {
    if (__app.smoothScrollInitialized) return;
    __app.smoothScrollInitialized = true;

    function getHeaderHeight() {
      var header = document.querySelector('.l-header, .navbar');
      return header ? header.offsetHeight : 80;
    }

    function smoothScrollTo(target) {
      var offset = getHeaderHeight();
      var targetPosition = target.getBoundingClientRect().top + window.pageYOffset - offset;

      window.scrollTo({
        top: targetPosition,
        behavior: 'smooth'
      });
    }

    document.addEventListener('click', function(e) {
      var target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentElement;
      }

      if (!target) return;

      var href = target.getAttribute('href');
      if (!href || !href.startsWith('#') || href === '#' || href === '#!') return;

      var targetId = href.substring(1);
      var targetElement = document.getElementById(targetId);

      if (targetElement) {
        e.preventDefault();
        smoothScrollTo(targetElement);
        history.pushState(null, '', href);
      }
    });
  }

  function initActiveMenu() {
    if (__app.activeMenuInitialized) return;
    __app.activeMenuInitialized = true;

    var currentPath = window.location.pathname;
    var navLinks = document.querySelectorAll('.nav-link, .c-nav__link');

    for (var i = 0; i < navLinks.length; i++) {
      var link = navLinks[i];
      var linkPath = link.getAttribute('href');

      if (!linkPath || linkPath.startsWith('#')) continue;

      var normalizedLinkPath = linkPath.replace(/^\/\//, '').replace(/\/\/$/, '');
      var normalizedCurrentPath = currentPath.replace(/^\/\//, '').replace(/\/\/$/, '');

      if (normalizedLinkPath === normalizedCurrentPath || 
          (normalizedCurrentPath === '' && (normalizedLinkPath === 'index.html' || normalizedLinkPath === '')) ||
          (normalizedCurrentPath === 'index.html' && normalizedLinkPath === '')) {
        link.setAttribute('aria-current', 'page');
        link.classList.add('active');
      } else {
        link.removeAttribute('aria-current');
        link.classList.remove('active');
      }
    }
  }

  function initFormValidation() {
    if (__app.formsInitialized) return;
    __app.formsInitialized = true;

    var contactForm = document.getElementById('contactForm');
    if (!contactForm) return;

    var patterns = {
      firstName: /^[a-zA-ZÀ-ÿs-']{2,50}$/,
      lastName: /^[a-zA-ZÀ-ÿs-']{2,50}$/,
      email: /^[^s@]+@[^s@]+\.[^s@]+$/,
      phone: /^[+\-ds()]{10,20}$/,
      subject: /^.{2,100}$/,
      message: /^.{10,1000}$/
    };

    var errorMessages = {
      firstName: 'Vul alstublieft een geldige voornaam in (2-50 tekens)',
      lastName: 'Vul alstublieft een geldige achternaam in (2-50 tekens)',
      email: 'Vul alstublieft een geldig e-mailadres in',
      phone: 'Vul alstublieft een geldig telefoonnummer in',
      subject: 'Vul alstublieft een onderwerp in (2-100 tekens)',
      message: 'Vul alstublieft een bericht in (minimaal 10 tekens)',
      privacy: 'U moet akkoord gaan met het privacybeleid'
    };

    function showError(fieldId, message) {
      var field = document.getElementById(fieldId);
      if (!field) return;

      var errorDiv = field.parentElement.querySelector('.c-form__error');
      if (errorDiv) {
        errorDiv.textContent = message;
        errorDiv.style.display = 'block';
      }
      field.classList.add('is-invalid');
      field.parentElement.classList.add('has-error');
    }

    function clearError(fieldId) {
      var field = document.getElementById(fieldId);
      if (!field) return;

      var errorDiv = field.parentElement.querySelector('.c-form__error');
      if (errorDiv) {
        errorDiv.style.display = 'none';
      }
      field.classList.remove('is-invalid');
      field.parentElement.classList.remove('has-error');
    }

    function validateField(fieldId) {
      var field = document.getElementById(fieldId);
      if (!field) return true;

      var value = field.value.trim();

      if (fieldId === 'privacy') {
        if (!field.checked) {
          showError(fieldId, errorMessages[fieldId]);
          return false;
        } else {
          clearError(fieldId);
          return true;
        }
      }

      if (!value) {
        showError(fieldId, 'Dit veld is verplicht');
        return false;
      }

      var pattern = patterns[fieldId];
      if (pattern && !pattern.test(value)) {
        showError(fieldId, errorMessages[fieldId]);
        return false;
      }

      clearError(fieldId);
      return true;
    }

    var fieldIds = ['firstName', 'lastName', 'email', 'phone', 'subject', 'message', 'privacy'];
    for (var i = 0; i < fieldIds.length; i++) {
      (function(fieldId) {
        var field = document.getElementById(fieldId);
        if (field) {
          field.addEventListener('blur', function() {
            validateField(fieldId);
          });
          field.addEventListener('input', function() {
            if (field.parentElement.classList.contains('has-error')) {
              validateField(fieldId);
            }
          });
        }
      })(fieldIds[i]);
    }

    contactForm.addEventListener('submit', function(e) {
      e.preventDefault();
      e.stopPropagation();

      var isValid = true;
      for (var i = 0; i < fieldIds.length; i++) {
        if (!validateField(fieldIds[i])) {
          isValid = false;
        }
      }

      if (!isValid) {
        var firstError = contactForm.querySelector('.has-error');
        if (firstError) {
          firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return false;
      }

      var submitBtn = contactForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        var originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Verzenden...';

        setTimeout(function() {
          window.location.href = 'thank_you.html';
        }, 500);
      }

      return false;
    });
  }

  function initAccordions() {
    if (__app.accordionsInitialized) return;
    __app.accordionsInitialized = true;

    var accordionButtons = document.querySelectorAll('.accordion-button');

    for (var i = 0; i < accordionButtons.length; i++) {
      accordionButtons[i].addEventListener('click', function(e) {
        e.preventDefault();
        
        var button = this;
        var targetId = button.getAttribute('data-bs-target');
        if (!targetId) return;

        var target = document.querySelector(targetId);
        if (!target) return;

        var isExpanded = button.getAttribute('aria-expanded') === 'true';

        if (isExpanded) {
          button.setAttribute('aria-expanded', 'false');
          button.classList.add('collapsed');
          target.classList.remove('show');
        } else {
          button.setAttribute('aria-expanded', 'true');
          button.classList.remove('collapsed');
          target.classList.add('show');
        }
      });
    }
  }

  function initScrollToTop() {
    if (__app.scrollToTopInitialized) return;
    __app.scrollToTopInitialized = true;

    var scrollBtn = document.querySelector('[data-scroll-top]');
    if (!scrollBtn) return;

    function toggleScrollBtn() {
      if (window.pageYOffset > 300) {
        scrollBtn.classList.add('is-visible');
      } else {
        scrollBtn.classList.remove('is-visible');
      }
    }

    var handleScroll = throttle(toggleScrollBtn, 200);
    window.addEventListener('scroll', handleScroll, { passive: true });

    scrollBtn.addEventListener('click', function(e) {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  function initPrivacyModal() {
    if (__app.privacyModalInitialized) return;
    __app.privacyModalInitialized = true;

    var privacyLinks = document.querySelectorAll('a[href*="privacy"]');
    
    for (var i = 0; i < privacyLinks.length; i++) {
      privacyLinks[i].addEventListener('click', function(e) {
        var href = this.getAttribute('href');
        if (href && href.includes('privacy') && !href.startsWith('#')) {
          return;
        }
      });
    }
  }

  function initImageErrorHandling() {
    if (__app.imagesInitialized) return;
    __app.imagesInitialized = true;

    var images = document.querySelectorAll('img');

    function createPlaceholderSVG() {
      return 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"%3E%3Crect width="400" height="300" fill="%23f0f0f0"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="18" fill="%23999"%3EImage not available%3C/text%3E%3C/svg%3E';
    }

    for (var i = 0; i < images.length; i++) {
      images[i].addEventListener('error', function(e) {
        var target = e.target;
        if (target.src !== createPlaceholderSVG()) {
          target.src = createPlaceholderSVG();
          target.style.objectFit = 'contain';
        }
      });
    }
  }

  function initRippleEffect() {
    if (__app.rippleInitialized) return;
    __app.rippleInitialized = true;

    var buttons = document.querySelectorAll('.c-button, .btn');

    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('mouseenter', function() {
        this.classList.add('is-hovered');
      });

      buttons[i].addEventListener('mouseleave', function() {
        this.classList.remove('is-hovered');
      });
    }
  }

  __app.init = function() {
    if (__app.initialized) return;
    __app.initialized = true;

    initBurgerMenu();
    initSmoothScroll();
    initActiveMenu();
    initFormValidation();
    initAccordions();
    initScrollToTop();
    initPrivacyModal();
    initImageErrorHandling();
    initRippleEffect();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', __app.init);
  } else {
    __app.init();
  }

})();