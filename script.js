/**
 * YesHello.lol - The Gen Z Communication Power Move
 *
 * @author Manaiakalani
 * @version 2.0.0
 */

(function () {
  'use strict';

  // ── Theme Management ──────────────────────────────────────
  const THEME_KEY = 'yeshello-theme';

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) { /* private browsing */ }
  }

  function getPreferredTheme() {
    const stored = storageGet(THEME_KEY);
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#12100e' : '#f4efe6');
    }
    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
      const next = theme === 'dark' ? 'light' : 'dark';
      toggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
      const label = toggle.querySelector('.toggle-label');
      if (label) label.textContent = theme === 'dark' ? 'Dark' : 'Light';
    }
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || getPreferredTheme();
    const next = current === 'dark' ? 'light' : 'dark';
    storageSet(THEME_KEY, next);
    applyTheme(next);
  }

  // Apply theme immediately to prevent flash
  applyTheme(getPreferredTheme());

  // Listen for OS theme changes (only if user hasn't set manual preference)
  var mql = window.matchMedia('(prefers-color-scheme: dark)');
  var onThemeChange = function (e) {
    if (!storageGet(THEME_KEY)) {
      applyTheme(e.matches ? 'dark' : 'light');
    }
  };
  if (mql.addEventListener) {
    mql.addEventListener('change', onThemeChange);
  } else if (mql.addListener) {
    mql.addListener(onThemeChange);
  }

  // ── DOM Ready ─────────────────────────────────────────────
  function onReady(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  onReady(function () {
    // Cache DOM elements
    const els = {
      secretEmoji: document.getElementById('secret-emoji'),
      slangFlyout: document.getElementById('slang-flyout'),
      closeFlyoutBtn: document.getElementById('close-flyout'),
      flyoutSearch: document.getElementById('glossary-search'),
      flyoutCount: document.getElementById('glossary-count'),
      flyoutEmpty: document.getElementById('glossary-empty'),
      glossaryItems: Array.from(document.querySelectorAll('#slang-flyout li')),
      glossaryOpeners: document.querySelectorAll('[data-glossary-open]'),
      goodMessages: document.querySelectorAll('.good-hello .message'),
      titleLive: document.querySelector('.title-live') || document.querySelector('.main-title'),
      toast: document.getElementById('toast'),
      themeToggle: document.getElementById('theme-toggle'),
      twitterBtn: document.querySelector('.share-btn.x-share'),
      copyBtn: document.querySelector('.share-btn.copy'),
      nativeShareBtn: document.querySelector('.share-btn.native-share'),
      terms: document.querySelectorAll('.term[data-term]'),
    };

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Theme Toggle Button ───────────────────────────────
    if (els.themeToggle) {
      els.themeToggle.addEventListener('click', toggleTheme);
    }

    // ── Typing Effect ─────────────────────────────────────
    function typeText(element, text, speed, callback) {
      if (!element) return;
      let i = 0;
      element.textContent = '';
      function tick() {
        if (i < text.length) {
          element.textContent = text.substring(0, ++i);
          setTimeout(tick, speed);
        } else if (callback) {
          callback();
        }
      }
      tick();
    }

    // Title animation
    if (els.titleLive) {
      if (prefersReducedMotion) {
        els.titleLive.textContent = 'Yes, Hello! Bet!';
      } else {
        typeText(els.titleLive, 'Yes, Hello! Bet!', 65, function () {
          els.titleLive.classList.add('typing-animation');
        });
      }
    }

    // Message typing effect (triggered by IntersectionObserver)
    function animateMessages(messages) {
      if (!messages || !messages.length || prefersReducedMotion) return;

      messages.forEach(function (msg, idx) {
        const p = msg.querySelector('p');
        if (!p) return;

        // Keep references to the live child nodes. Restoring these exact nodes
        // (rather than re-parsing innerHTML) preserves the event listeners and
        // ARIA attributes that the .term enhancement attaches to them.
        const originalNodes = Array.from(p.childNodes);
        const senderEl = p.querySelector('.sender');
        const senderText = senderEl ? senderEl.textContent : '';

        // Extract just the text portion after the sender
        const fullText = p.textContent;
        const bodyText = senderText ? fullText.substring(fullText.indexOf(senderText) + senderText.length).trim() : fullText;

        // Clear and prepare for animation. A text node is used for the body so
        // message content is never re-interpreted as HTML.
        const typedNode = document.createTextNode('');
        p.replaceChildren();
        if (senderEl) p.append(senderEl.cloneNode(true), ' ');
        p.append(typedNode);

        const delay = idx === 0 ? 120 : 120 + idx * 750;
        const charSpeed = idx === 0 ? 28 : 34;

        setTimeout(function () {
          let ci = 0;
          const interval = setInterval(function () {
            if (ci >= bodyText.length) {
              clearInterval(interval);
              // Re-attach the original nodes, listeners and all.
              p.replaceChildren.apply(p, originalNodes);
              return;
            }
            typedNode.data = bodyText.substring(0, ++ci);
          }, charSpeed);
        }, delay);
      });
    }

    // Use IntersectionObserver to trigger animations when scrolled into view
    const goodConversation = document.querySelector('.good-hello');
    if (goodConversation && 'IntersectionObserver' in window && !prefersReducedMotion) {
      let animated = false;
      const observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !animated) {
            animated = true;
            animateMessages(els.goodMessages);
            observer.disconnect();
          }
        });
      }, { threshold: 0.3 });
      observer.observe(goodConversation);
    } else {
      animateMessages(els.goodMessages);
    }

    // ── Toast ─────────────────────────────────────────────
    var toastTimeoutId = null;
    function showToast(message, duration) {
      if (!els.toast) return;
      duration = duration || 3000;
      if (toastTimeoutId) clearTimeout(toastTimeoutId);
      els.toast.textContent = message;
      els.toast.classList.remove('hidden');
      toastTimeoutId = setTimeout(function () {
        els.toast.classList.add('hidden');
        toastTimeoutId = null;
      }, duration);
    }

    // ── Clipboard ─────────────────────────────────────────
    function copyLink() {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.href).then(function () {
          showToast('Link copied! Slay! 🔗');
        }, function () {
          showToast('Copy failed - not the vibe 😔');
        });
      } else {
        showToast('Copy not supported in this browser 😔');
      }
    }

    // ── X (Twitter) Share ────────────────────────────────
    function shareOnX() {
      const phrases = [
        "This 'Hello' technique is giving power move!",
        "No cap, just say 'Hello' and make them wait.",
        "The way Gen Z texts is actually genius, bestie!",
        "I finally understood the assignment with this Hello method.",
        "This is literally the most iconic texting strat ever.",
      ];
      const phrase = phrases[Math.floor(Math.random() * phrases.length)];
      const url = 'https://x.com/intent/post?text=' +
        encodeURIComponent(phrase + ' Check it:') +
        '&url=' + encodeURIComponent(window.location.href);
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    // ── Term Tooltips ─────────────────────────────────────
    const descriptions = {
      'filler': 'A phrase used to fill space in conversation',
      'periodt': 'Period with a T - statement is final',
      'no-cap': 'Not lying, telling the truth',
      'tea': 'The truth, gossip, or inside info',
      'giving': 'Resembling or evoking a certain vibe',
      'lowkey': 'Subtle, understated, or secretly',
      'fr': 'For real - emphasize sincerity',
      'mad': 'Very or extremely',
      'why': 'Expressing exasperation or disbelief',
      'silence': 'Strategic pause for effect',
      'deadass': 'Seriously or genuinely',
      'uup': 'Checking if someone is awake/online',
      'bruh': 'Surprise, disbelief, or disappointment',
      'yikes': 'Shock, embarrassment or disgust',
      'cringe': 'Awkward, embarrassing or uncomfortable',
      'nobody': 'Information wasn\'t requested',
      'bestie': 'Term of endearment for friend',
      'squad': 'Close group of friends',
      'sus': 'Suspicious or questionable',
      'mood': 'Relatable or captures a feeling',
      'og': 'Original gangster - authentic or the first',
      'iconic': 'Memorable, influential, or impressive',
      'bet': 'Agreement or confirmation',
      'slay': 'To do something exceptionally well',
      'rizz': 'Charm or ability to attract someone',
      'bussin': 'Really good or amazing',
      'main-character': 'Acting like you\'re the protagonist',
    };

    els.terms.forEach(function (term) {
      const key = term.getAttribute('data-term');
      term.setAttribute('tabindex', '0');
      term.setAttribute('role', 'button');
      if (key && descriptions[key]) {
        term.setAttribute('aria-label', term.textContent + ' - ' + descriptions[key]);
        term.setAttribute('title', descriptions[key]);
      }

      function highlight() {
        term.classList.add('term-highlight');
        setTimeout(function () { term.classList.remove('term-highlight'); }, 1000);
        if (key && descriptions[key]) {
          const label = (term.textContent || '').trim().replace(/[:!?]+$/, '');
          showToast(label + ' — ' + descriptions[key], 3200);
        }
      }

      term.addEventListener('click', function (e) { e.preventDefault(); highlight(); });
      term.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); highlight(); }
      });
    });

    // ── Flyout ────────────────────────────────────────────
    const backdrop = document.getElementById('flyout-backdrop');
    let lastFocusedElement = null;

    function filterGlossary() {
      if (!els.flyoutSearch) return;
      const query = els.flyoutSearch.value.trim().toLowerCase();
      let visible = 0;
      els.glossaryItems.forEach(function (item) {
        const matches = !query || item.textContent.toLowerCase().indexOf(query) !== -1;
        item.hidden = !matches;
        if (matches) visible++;
      });
      if (els.flyoutCount) {
        els.flyoutCount.textContent = query
          ? visible + ' of ' + els.glossaryItems.length + ' terms'
          : els.glossaryItems.length + ' terms';
      }
      if (els.flyoutEmpty) els.flyoutEmpty.hidden = visible > 0;
    }

    function resetGlossaryFilter() {
      if (!els.flyoutSearch) return;
      els.flyoutSearch.value = '';
      filterGlossary();
    }

    function openFlyout(trigger) {
      if (!els.slangFlyout || !els.slangFlyout.classList.contains('hidden')) return;
      lastFocusedElement = trigger || document.activeElement;
      els.slangFlyout.classList.remove('hidden');
      els.slangFlyout.setAttribute('aria-hidden', 'false');
      if (backdrop) {
        backdrop.classList.remove('hidden');
        backdrop.setAttribute('aria-hidden', 'false');
      }
      document.body.style.overflow = 'hidden';
      if (els.secretEmoji) els.secretEmoji.setAttribute('aria-expanded', 'true');
      if (els.flyoutSearch) {
        els.flyoutSearch.focus();
      } else if (els.closeFlyoutBtn) {
        els.closeFlyoutBtn.focus();
      }
    }

    function closeFlyout() {
      if (!els.slangFlyout || els.slangFlyout.classList.contains('hidden')) return;
      els.slangFlyout.classList.add('hidden');
      els.slangFlyout.setAttribute('aria-hidden', 'true');
      if (backdrop) {
        backdrop.classList.add('hidden');
        backdrop.setAttribute('aria-hidden', 'true');
      }
      document.body.style.overflow = '';
      resetGlossaryFilter();
      if (window.location.hash === '#slang-flyout' && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      if (els.secretEmoji) els.secretEmoji.setAttribute('aria-expanded', 'false');
      const restoreTarget = lastFocusedElement || els.secretEmoji;
      if (restoreTarget && typeof restoreTarget.focus === 'function') restoreTarget.focus();
      lastFocusedElement = null;
    }

    if (els.flyoutSearch) {
      els.flyoutSearch.addEventListener('input', filterGlossary);
    }

    // Focus trap - keep Tab/Shift+Tab inside the flyout when open
    function trapFocus(e) {
      if (!els.slangFlyout || els.slangFlyout.classList.contains('hidden')) return;
      if (e.key !== 'Tab') return;

      const focusable = els.slangFlyout.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    if (els.secretEmoji) {
      els.secretEmoji.addEventListener('click', function () { openFlyout(els.secretEmoji); });
      els.secretEmoji.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFlyout(els.secretEmoji); }
      });
    }

    els.glossaryOpeners.forEach(function (opener) {
      opener.addEventListener('click', function () { openFlyout(opener); });
    });

    if (els.closeFlyoutBtn) {
      els.closeFlyoutBtn.addEventListener('click', closeFlyout);
    }

    if (backdrop) {
      backdrop.addEventListener('click', closeFlyout);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && els.slangFlyout && !els.slangFlyout.classList.contains('hidden')) {
        closeFlyout();
      }
      trapFocus(e);
    });

    // Support the manifest shortcut (and deep links) to /#slang-flyout
    function syncFlyoutWithHash() {
      if (window.location.hash === '#slang-flyout') openFlyout(els.secretEmoji);
    }
    window.addEventListener('hashchange', syncFlyoutWithHash);
    syncFlyoutWithHash();

    // ── Share Buttons ─────────────────────────────────────
    if (els.twitterBtn) els.twitterBtn.addEventListener('click', shareOnX);
    if (els.copyBtn) els.copyBtn.addEventListener('click', copyLink);

    // Native Web Share API
    if (els.nativeShareBtn && navigator.share) {
      els.nativeShareBtn.hidden = false;
      els.nativeShareBtn.addEventListener('click', function () {
        navigator.share({
          title: 'Yes, Hello! Bet! - The Gen Z Power Move',
          text: "Just say 'Hello' and make them wait - the Gen Z communication power move.",
          url: window.location.href,
        }).catch(function () {});
      });
    }

    // ── Dynamic Copyright Year ────────────────────────────
    const yearEl = document.getElementById('copyright-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  });
})();
