
(() => {
  // Prevent the script from initializing more than once
  if (window.__whatsappHoverBlurInitialized) return;
  window.__whatsappHoverBlurInitialized = true;

  const BLUR_CLASS = "whatsapp-hover-blur";
  const REVEAL_CLASS = "whatsapp-hover-reveal";

  // Elements whose content should be blurred.
  // Keep these as "units" (one chat row, one message, one avatar...).
  // Do NOT add big containers like conversation-panel-messages: a blurred
  // parent keeps its children blurred, and hover would reveal the whole panel.
  // Chat list rows come first, so the whole row (avatar, name, last message)
  // is one unit. Inner avatars/images are skipped as nested.
  const TARGET_SELECTORS = [
    '#pane-side [role="listitem"]',
    '#pane-side [role="row"]',
    '#pane-side [role="gridcell"]',
    // Fallback: chat list names and last-message text (row structure unknown)
    '#pane-side span[dir="auto"]',
    '[data-testid="cell-frame-container"]',
    // Messages: each message is its own unit (see applyBlur below)
    '[data-testid="msg-container"]',
    '[data-testid="conversation-header"]',
    '[data-testid="image-thumb"]',
    '[data-testid="avatar"]',
    '[data-testid="default-user"]',
    'header img',
    'img'
  ];

  let enabled = true;
  let observer;
  let revealedNodes = [];
  let currentRow = null;

  // Each message in the open chat is one unit (data-id is set per message).
  // If WhatsApp's markup has no such elements, fall back to blurring the whole
  // message panel so nothing in the chat is left unprotected.
  const MESSAGE_UNIT_SELECTOR = "#main [data-id]";
  const MESSAGE_PANEL_SELECTOR = '[data-testid="conversation-panel-messages"]';

  function messageSelectors() {
    return document.querySelector(MESSAGE_UNIT_SELECTOR)
      ? [MESSAGE_UNIT_SELECTOR]
      : [MESSAGE_PANEL_SELECTOR];
  }

  // The message row (data-id) is full width. The visible bubble is the
  // first child that is narrower than the row and holds text.
  // Blurring the bubble means hovering anywhere inside it reveals it.
  function findBubble(row) {
    const rowWidth = row.getBoundingClientRect().width;
    if (!rowWidth) return null;

    const search = el => {
      for (const child of el.children) {
        if (
          child.getBoundingClientRect().width < rowWidth * 0.95 &&
          child.textContent.trim() !== ""
        ) {
          return child;
        }
        const deeper = search(child);
        if (deeper) return deeper;
      }
      return null;
    };

    return search(row);
  }

  // Apply blur to matching elements (root itself included, not just its children)
  function applyBlur(root = document) {
    if (!enabled) return;

    try {
      const selectors = [...TARGET_SELECTORS, ...messageSelectors()];

      selectors.forEach(selector => {
        const matches = [...root.querySelectorAll(selector)];
        if (root instanceof Element && root.matches(selector)) {
          matches.unshift(root);
        }

        matches.forEach(match => {
          // For a message row, blur its bubble instead of the full-width row
          const element = match.matches(MESSAGE_UNIT_SELECTOR)
            ? findBubble(match) || match
            : match;

          if (
            element.closest("#whatsapp-hover-blur-popup") ||
            element.classList.contains(BLUR_CLASS)
          ) {
            return;
          }

          // Already inside a blurred unit: the outer unit covers it.
          // Adding blur here would stack filters and break hover reveal.
          const outer = element.parentElement && element.parentElement.closest(`.${BLUR_CLASS}`);
          if (outer) return;

          // Outer unit is being blurred now: drop blur on units nested inside it
          element.querySelectorAll(`.${BLUR_CLASS}`).forEach(inner => {
            inner.classList.remove(BLUR_CLASS, REVEAL_CLASS);
          });

          element.classList.add(BLUR_CLASS);
        });
      });
    } catch (error) {
      // One bad node must not stop the whole extension
      console.warn("WhatsApp Hover Blur: applyBlur failed", error);
    }
  }

  // Find the chat-list row that contains the element: the nearest ancestor
  // inside #pane-side that has an avatar (img) and at least two text spans,
  // with a row-like height. The row's avatar, name and message reveal together.
  function findChatRow(element) {
    const pane = document.querySelector("#pane-side");
    if (!pane || element === pane || !pane.contains(element)) return null;

    // Walk up and keep the largest row-sized container (40–160px tall) that
    // holds blurred parts. This works even when the avatar is not an <img>.
    let best = null;
    let node = element;
    while (node && node !== pane) {
      const height = node.getBoundingClientRect().height;
      if (height > 160) break;
      if (height >= 40 && node.querySelector(`.${BLUR_CLASS}`)) {
        best = node;
      }
      node = node.parentElement;
    }
    return best;
  }

  // Inside the chat: the message bubble under the pointer is revealed, and it
  // is blurred again as soon as the pointer leaves it.
  document.addEventListener("mousemove", event => {
    if (!enabled) return;

    const pointerTarget = event.target;
    if (!(pointerTarget instanceof Element)) return;

    // Any move outside the revealed message (or onto a re-rendered node) blurs it again,
    // even when the pointer is now outside #main (header, sidebar, etc.)
    const revealed = revealedNodes[0];
    if (
      revealed &&
      (!revealed.isConnected || revealed.closest("#main")) &&
      !revealed.contains(pointerTarget)
    ) {
      clearReveal();
    }

    if (!pointerTarget.closest("#main")) return;

    const unit = pointerTarget.closest(`.${BLUR_CLASS}`);

    if (unit) {
      if (revealedNodes[0] === unit) return;
      clearReveal();
      revealedNodes = [unit];
      unit.classList.add(REVEAL_CLASS);
      // Debug: shows which element is revealed (remove once the selector is confirmed)
      console.log("WhatsApp Hover Blur: reveal", unit.tagName, unit.className, Math.round(unit.getBoundingClientRect().width) + "px wide");
    } else if (revealedNodes.length && revealedNodes[0].closest("#main")) {
      clearReveal();
    }
  }, true);

  function clearReveal() {
    revealedNodes.forEach(el => el.classList.remove(REVEAL_CLASS));
    revealedNodes = [];
    currentRow = null;
  }

  // Pointer left the browser window: blur everything again
  document.documentElement.addEventListener("mouseleave", () => {
    if (enabled) clearReveal();
  });

  // Reveal the hovered element, or the whole chat row it belongs to
  function revealElement(element) {
    if (!enabled || !element) return;

    const row = findChatRow(element);

    if (row) {
      if (row === currentRow) return;

      clearReveal();
      currentRow = row;
      revealedNodes = [...row.querySelectorAll(`.${BLUR_CLASS}`)];
      revealedNodes.forEach(el => el.classList.add(REVEAL_CLASS));
      return;
    }

    const target = element.closest(`.${BLUR_CLASS}`);
    if (!target || target === revealedNodes[0]) return;

    // Inside the chat, reveal is decided by the mousemove handler (pointer on
    // real text glyphs), not by hovering the element's box.
    if (element.closest("#main")) return;

    clearReveal();
    revealedNodes = [target];
    target.classList.add(REVEAL_CLASS);
  }

  // Mouse hover events
  document.addEventListener("mouseover", event => {
    if (!enabled) return;
    revealElement(event.target);
  }, true);

  document.addEventListener("mouseout", event => {
    if (!enabled) return;

    const related = event.relatedTarget;

    // Still inside the same element or the same chat row: keep it revealed
    if (related && event.target.contains(related)) return;
    if (related && currentRow && currentRow.contains(related)) return;

    clearReveal();
  }, true);

  // WhatsApp re-renders its React nodes and can overwrite class names, which
  // silently removes our blur class. Re-apply blur whenever classes change.
  // (Our own class changes re-run applyBlur, but it is idempotent, so this settles.)
  let classObserver;
  let blurQueued = false;

  function queueBlur() {
    if (blurQueued) return;
    blurQueued = true;
    requestAnimationFrame(() => {
      blurQueued = false;
      if (enabled) applyBlur();
    });
  }

  // Listen for dynamically loaded WhatsApp elements
  function startObserver() {
    if (observer) observer.disconnect();
    if (classObserver) classObserver.disconnect();

    observer = new MutationObserver(mutations => {
      mutations.forEach(mutation => {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === Node.ELEMENT_NODE) {
            applyBlur(node);
          }
        });
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    classObserver = new MutationObserver(queueBlur);
    classObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ["class"],
      subtree: true
    });
  }

  // Enable extension
  function enableBlur() {
    enabled = true;
    startObserver();
    applyBlur();
    console.log(
      "WhatsApp Hover Blur: enabled, blurred elements =",
      document.querySelectorAll(`.${BLUR_CLASS}`).length
    );
  }

  // Disable extension
  function disableBlur() {
    enabled = false;

    if (observer) observer.disconnect();
    if (classObserver) classObserver.disconnect();

    document.querySelectorAll(
      `.${BLUR_CLASS}, .${REVEAL_CLASS}`
    ).forEach(element => {
      element.classList.remove(BLUR_CLASS, REVEAL_CLASS);
    });

    clearReveal();
  }

  // Listen for popup toggle changes
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local" || !changes.blurEnabled) return;

    if (changes.blurEnabled.newValue) {
      enableBlur();
    } else {
      disableBlur();
    }
  });

  // Read saved extension preference
  chrome.storage.local.get(
    { blurEnabled: true },
    result => {
      if (result.blurEnabled) {
        enableBlur();
      } else {
        disableBlur();
      }
    }
  );

  console.log("WhatsApp Hover Blur initialized.");
})();
