// Spur Workflows Redesign - Interactive Frontend
(function () {
  function initBasicAutomationsRedesign() {
    // Find the "Basic Automations" heading
    const headings = Array.from(document.querySelectorAll('h2, h3, div, span'));
    const basicHeading = headings.find(
      (el) => el.childNodes.length === 1 && el.textContent.trim() === 'Basic Automations'
    );
    if (!basicHeading) return;
    basicHeading.classList.add('spur-section-title');

    // Locate the section container and the grid of 7 cards
    const section = basicHeading.closest('div')?.parentElement;
    if (!section) return;

    // Remove the subtitle under "Basic Automations" if present
    const subtitle = basicHeading.parentElement.querySelector('p');
    if (subtitle) {
      subtitle.remove();
    }

    // Find the grid container holding the 7 automation cards
    const grid = section.querySelector('.grid');
    if (!grid) return;

    const cards = Array.from(grid.children);
    if (cards.length < 7) return;

    const activeTitles = new Set(['Default Reply', 'Welcome Flow']);
    const activeCards = [];
    const moreCards = [];

    cards.forEach((card) => {
      const text = card.textContent || '';
      const isActive = Array.from(activeTitles).some((t) => text.includes(t));
      if (isActive) {
        activeCards.push(card);
      } else {
        moreCards.push(card);
      }
    });

    // Clear the original grid and rebuild with "Active" + expandable "More defaults"
    const gridClass = grid.className;
    grid.innerHTML = '';

    // 1. Active cards grid (no "Currently active" label)
    const activeGrid = document.createElement('div');
    activeGrid.className = gridClass + ' spur-active-grid';
    activeCards.forEach((c) => {
      const desc = c.querySelector('p');
      if (desc) {
        const text = desc.textContent.trim();
        desc.remove();
        if (text) {
          const overlay = document.createElement('div');
          overlay.className = 'spur-hover-overlay';
          const inner = document.createElement('div');
          inner.className = 'spur-hover-overlay-inner';
          inner.textContent = text;
          overlay.appendChild(inner);
          c.appendChild(overlay);
        }
      }
      // Remove cryptic "0/1" counter text, channel badge boxes, and right-side chevron arrow
      c.querySelectorAll('span').forEach((span) => {
        if (span.textContent && /^\d+\/\d+$/.test(span.textContent.trim())) {
          span.remove();
        }
      });

      // Remove translucent channel badge boxes (small square/rounded badge next to title)
      c.querySelectorAll('div, span').forEach((el) => {
        if (
          el !== c.firstElementChild &&
          !el.classList.contains('spur-active-check') &&
          !el.classList.contains('spur-hover-overlay') &&
          el.children.length <= 1 &&
          el.textContent.trim() === ''
        ) {
          el.remove();
        }
      });

      // Remove the right-side chevron arrow SVG (any SVG not in leading icon or check badge)
      Array.from(c.querySelectorAll('svg')).forEach((svg) => {
        if (!c.firstElementChild.contains(svg) && !svg.closest('.spur-active-check')) {
          svg.remove();
        }
      });

      // Add a circle with a tick mark inside each active card
      const checkBadge = document.createElement('span');
      checkBadge.className = 'spur-active-check';
      checkBadge.setAttribute('aria-label', 'Active');
      checkBadge.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="20 6 9 17 4 12"></polyline>
        </svg>
      `;
      const lastChild = c.lastElementChild;
      if (lastChild && lastChild.classList.contains('spur-hover-overlay')) {
        c.insertBefore(checkBadge, lastChild);
      } else {
        c.appendChild(checkBadge);
      }

      activeGrid.appendChild(c);
    });

    // Circle "+" button to the right of "Welcome Flow"
    const addCircleSlot = document.createElement('div');
    addCircleSlot.className = 'spur-add-circle-slot';
    const addCircleBtn = document.createElement('button');
    addCircleBtn.type = 'button';
    addCircleBtn.className = 'spur-add-circle-btn';
    addCircleBtn.setAttribute('aria-label', 'Add automation');
    addCircleBtn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M12 5v14M5 12h14"/>
      </svg>
    `;
    addCircleBtn.addEventListener('click', () => {
      window.location.href = 'https://legacy-use.spurnow.com/app/automation';
    });
    addCircleSlot.appendChild(addCircleBtn);

    // Always show the 5 inactive cards right beneath Welcome Flow (no "+" button)
    const inactiveTray = document.createElement('div');
    inactiveTray.className = 'spur-inactive-tray is-open';

    const inactiveInner = document.createElement('div');
    inactiveInner.className = 'spur-inactive-tray-inner';

    const inactiveGrid = document.createElement('div');
    inactiveGrid.className = gridClass + ' spur-inactive-grid';

    moreCards.forEach((c) => {
      const desc = c.querySelector('p');
      if (desc) {
        const text = desc.textContent.trim();
        desc.remove();
        if (text) {
          const overlay = document.createElement('div');
          overlay.className = 'spur-hover-overlay';
          const inner = document.createElement('div');
          inner.className = 'spur-hover-overlay-inner';
          inner.textContent = text;
          overlay.appendChild(inner);
          c.appendChild(overlay);
        }
      }
      c.querySelectorAll('span').forEach((span) => {
        if (span.textContent && /^\d+\/\d+$/.test(span.textContent.trim())) {
          span.remove();
        }
      });
      // Remove WhatsApp/channel badge boxes from inactive cards
      c.querySelectorAll('div, span').forEach((el) => {
        if (
          el !== c.firstElementChild &&
          !el.classList.contains('spur-hover-overlay') &&
          el.children.length <= 1 &&
          el.textContent.trim() === ''
        ) {
          el.remove();
        }
      });
      inactiveGrid.appendChild(c);
    });

    inactiveInner.appendChild(inactiveGrid);
    inactiveTray.appendChild(inactiveInner);

    // Build two-column layout: left (active + inactive cards) & right (Automation Coverage gauge)
    const layout = document.createElement('div');
    layout.className = 'spur-basic-layout';

    const leftCol = document.createElement('div');
    leftCol.className = 'spur-basic-left';
    leftCol.append(activeGrid, inactiveTray);

    const activeCount = activeCards.length;
    const totalCount = activeCards.length + moreCards.length;
    const activePct = Math.round((activeCount / totalCount) * 100);

    // Semi-circle arc length (r = 128, PI * 128 ≈ 402.12)
    const arcLen = Math.PI * 128;
    const activeOffset = arcLen * (1 - activeCount / totalCount);

    const coverageCard = document.createElement('div');
    coverageCard.className = 'spur-coverage-card';
    coverageCard.innerHTML = `
      <div class="spur-coverage-top">
        <div class="spur-gauge-wrap">
          <svg viewBox="0 0 320 180" width="320" height="180">
            <path
              d="M 32 156 A 128 128 0 0 1 288 156"
              fill="none"
              stroke="#e5e7eb"
              stroke-width="20"
              stroke-linecap="round"
            />
            <path
              d="M 32 156 A 128 128 0 0 1 288 156"
              fill="none"
              stroke="#1447e6"
              stroke-width="20"
              stroke-linecap="round"
              stroke-dasharray="${arcLen.toFixed(2)}"
              stroke-dashoffset="${activeOffset.toFixed(2)}"
              style="transition: stroke-dashoffset 0.4s cubic-bezier(0.22, 1, 0.36, 1);"
            />
          </svg>
          <div class="spur-gauge-center">
            <div class="spur-gauge-value">${activePct}%</div>
          </div>
        </div>
      </div>
      <div class="spur-coverage-divider"></div>
      <div class="spur-coverage-title">Automation Coverage</div>
      <div class="spur-coverage-desc">
        <div class="spur-coverage-desc-inner">Automate more tasks by activating the remaining options.</div>
      </div>
    `;

    layout.append(leftCol, coverageCard);
    grid.replaceWith(layout);
  }

  function removeNewWorkflowButton() {
    const buttons = Array.from(document.querySelectorAll('button, a'));
    const newWorkflowBtn = buttons.find(
      (el) => el.textContent && el.textContent.trim().includes('New Workflow')
    );
    if (newWorkflowBtn) {
      newWorkflowBtn.remove();
    }
  }

  function enhancePageTitle() {
    const h1 = Array.from(document.querySelectorAll('h1')).find(
      (el) => el.textContent && el.textContent.trim() === 'Workflows'
    );
    if (h1) {
      h1.classList.add('spur-page-title');
      const subtitle = h1.parentElement?.querySelector('p');
      if (subtitle) {
        subtitle.textContent =
          'Automate replies, welcome messages, and customer follow-ups across your connected channels. Basic automations run automatically, while custom workflows let you trigger actions from store events.';
      }
    }
  }

  function initSidebarWorkflowsSubpages() {
    const sidebarLinks = Array.from(document.querySelectorAll('a, button'));
    const workflowsNav = sidebarLinks.find(
      (el) =>
        el.textContent &&
        el.textContent.trim() === 'Workflows' &&
        !el.closest('main') &&
        el.tagName.toLowerCase() !== 'h1'
    );
    if (!workflowsNav) return;

    // Make "Workflows" non-clickable without triggering aria-disabled opacity
    workflowsNav.removeAttribute('href');
    workflowsNav.removeAttribute('data-active');
    workflowsNav.removeAttribute('aria-disabled');
    workflowsNav.classList.add('spur-sidebar-parent-disabled');
    workflowsNav.addEventListener('click', (e) => e.preventDefault());

    // Create subpages container
    const submenu = document.createElement('div');
    submenu.className = 'spur-sidebar-submenu';

    const subpages = [
      { id: 'basic-automations', label: 'Basic Automations' },
      { id: 'your-workflows', label: 'Your Workflows' },
    ];

    const links = subpages.map((sp) => {
      const a = document.createElement('a');
      a.href = '#' + sp.id;
      a.className = 'spur-sidebar-sublink';
      a.textContent = sp.label;
      a.dataset.subpage = sp.id;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        setActiveSubpage(sp.id);
      });
      submenu.appendChild(a);
      return a;
    });

    function setActiveSubpage(id) {
      links.forEach((l) => l.classList.toggle('is-active', l.dataset.subpage === id));
      if (window.location.hash !== '#' + id) {
        history.replaceState(null, '', '#' + id);
      }

      const h1 = Array.from(document.querySelectorAll('h1')).find(
        (el) => el.textContent && el.textContent.trim() === 'Workflows'
      );
      const pageHeader = h1 ? h1.closest('div')?.parentElement : null;
      const basicHeading = Array.from(document.querySelectorAll('.spur-section-title')).find(
        (el) => el.textContent && el.textContent.trim() === 'Basic Automations'
      );
      const yourWorkflowsHeading = Array.from(document.querySelectorAll('h2, h3, div, span')).find(
        (el) =>
          el.childNodes.length === 1 &&
          el.textContent.trim() === 'Your Workflows' &&
          !el.closest('.spur-sidebar-submenu')
      );
      const yourWorkflowsEls = [];
      if (yourWorkflowsHeading) {
        let el = yourWorkflowsHeading;
        while (el) {
          yourWorkflowsEls.push(el);
          el = el.nextElementSibling;
        }
      }

      // Basic Automations section = all siblings before the "Your Workflows" heading
      const basicEls = [];
      if (yourWorkflowsHeading) {
        let el = yourWorkflowsHeading.previousElementSibling;
        while (el) {
          if (!(h1 && el.contains(h1))) basicEls.push(el);
          el = el.previousElementSibling;
        }
      }

      const mainEl = document.querySelector('main');
      if (id === 'basic-automations') {
        if (mainEl) mainEl.classList.add('spur-basic-bg');
        if (pageHeader) pageHeader.style.display = 'none';
        yourWorkflowsEls.forEach((el) => (el.style.display = 'none'));
        basicEls.forEach((el) => (el.style.display = ''));
        if (basicHeading) {
          basicHeading.classList.add('is-hero');
          let sub = basicHeading.parentElement.querySelector('.spur-basic-subtitle');
          if (!sub) {
            sub = document.createElement('p');
            sub.className = 'spur-basic-subtitle';
            sub.textContent =
              'Essential automations that are already active for your store. Hover over any card to see when it triggers, or click + to add more.';
            basicHeading.insertAdjacentElement('afterend', sub);
          }
          sub.style.display = '';
        }
      } else {
        if (mainEl) mainEl.classList.remove('spur-basic-bg');
        if (pageHeader) pageHeader.style.display = '';
        yourWorkflowsEls.forEach((el) => (el.style.display = ''));
        basicEls.forEach((el) => (el.style.display = 'none'));
        if (basicHeading) {
          basicHeading.classList.remove('is-hero');
          const sub = basicHeading.parentElement.querySelector('.spur-basic-subtitle');
          if (sub) sub.style.display = 'none';
        }
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    workflowsNav.insertAdjacentElement('afterend', submenu);

    const initial =
      window.location.hash === '#your-workflows' ? 'your-workflows' : 'basic-automations';
    setActiveSubpage(initial);
  }

  function init() {
    enhancePageTitle();
    initBasicAutomationsRedesign();
    removeNewWorkflowButton();
    initSidebarWorkflowsSubpages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();


// Quick Message Preview Drawer on card click
(function () {
  const SAMPLE_MESSAGES = {
    'Default Reply':
      "Hi there! Thanks for reaching out. Our team has received your message and will reply shortly.",
    'Welcome Flow':
      "Welcome to our store! 👋 How can we help you today? Reply with an order number or question anytime.",
    'Customer Follow Up':
      "Hey! Just checking in—did you still need help with your question? Let us know!",
    'Ticket Opened':
      "We've created a support ticket for your request. An agent will be with you soon.",
    'Ticket Closed':
      "Your support ticket has been marked as resolved. Reply anytime if you need anything else!",
    'Story Mention':
      "Thanks so much for mentioning us in your story! ❤️ Here's a quick thank-you from our team.",
    'Live Comment Reply':
      "Thanks for commenting! We've sent you a quick DM with more details.",
  };

  function initPreviewDrawer() {
    const backdrop = document.createElement('div');
    backdrop.className = 'spur-drawer-backdrop';

    const drawer = document.createElement('aside');
    drawer.className = 'spur-preview-drawer';
    drawer.innerHTML = `
      <div class="spur-drawer-header">
        <div class="spur-drawer-title-wrap">
          <span class="spur-drawer-title"></span>
          <span class="spur-drawer-badge"></span>
        </div>
        <button type="button" class="spur-drawer-close" aria-label="Close">×</button>
      </div>
      <div class="spur-drawer-body">
        <div>
          <div class="spur-drawer-section-label">When it triggers</div>
          <div class="spur-drawer-trigger-text"></div>
        </div>
        <div>
          <div class="spur-drawer-section-label">Customer message preview</div>
          <div class="spur-wa-preview-box">
            <div class="spur-wa-bubble"></div>
            <div class="spur-wa-time">12:00 PM · WhatsApp</div>
          </div>
          <textarea class="spur-drawer-textarea" style="display:none;"></textarea>
          <div style="margin-top: 10px;">
            <button type="button" class="spur-drawer-btn-secondary spur-drawer-edit-btn">Edit message</button>
          </div>
        </div>
      </div>
      <div class="spur-drawer-footer">
        <div class="spur-drawer-toggle-row">
          <button type="button" class="spur-switch" role="switch" aria-checked="false" aria-label="Toggle automation">
            <span class="spur-switch-thumb"></span>
          </button>
          <span class="spur-drawer-toggle-label">Turn on</span>
        </div>
        <button type="button" class="spur-drawer-btn-primary spur-drawer-done-btn">Done</button>
      </div>
    `;

    document.body.append(backdrop, drawer);

    const titleEl = drawer.querySelector('.spur-drawer-title');
    const badgeEl = drawer.querySelector('.spur-drawer-badge');
    const triggerEl = drawer.querySelector('.spur-drawer-trigger-text');
    const bubbleEl = drawer.querySelector('.spur-wa-bubble');
    const previewBox = drawer.querySelector('.spur-wa-preview-box');
    const textareaEl = drawer.querySelector('.spur-drawer-textarea');
    const editBtn = drawer.querySelector('.spur-drawer-edit-btn');
    const doneBtn = drawer.querySelector('.spur-drawer-done-btn');
    const closeBtn = drawer.querySelector('.spur-drawer-close');
    const switchBtn = drawer.querySelector('.spur-switch');
    const toggleLabel = drawer.querySelector('.spur-drawer-toggle-label');

    let currentName = '';
    let currentCard = null;
    let isEditing = false;

    function syncCoverageGauge() {
      const activeCount = document.querySelectorAll('.spur-active-grid > *:not(.spur-add-circle-slot)').length;
      const inactiveCount = document.querySelectorAll('.spur-inactive-grid > *').length;
      const total = activeCount + inactiveCount || 7;
      const pct = Math.round((activeCount / total) * 100);
      const valEl = document.querySelector('.spur-gauge-value');
      if (valEl) valEl.textContent = pct + '%';
      const arcPaths = document.querySelectorAll('.spur-gauge-wrap svg path');
      if (arcPaths.length >= 2) {
        const arcLen = Math.PI * 128;
        arcPaths[1].setAttribute('stroke-dashoffset', (arcLen * (1 - activeCount / total)).toFixed(2));
      }
    }

    function updateSwitchUI(isActive) {
      switchBtn.classList.toggle('is-on', isActive);
      switchBtn.setAttribute('aria-checked', String(isActive));
      toggleLabel.textContent = isActive ? 'Turned on' : 'Turned off';
      badgeEl.textContent = isActive ? 'Active' : 'Inactive';
      badgeEl.className = 'spur-drawer-badge ' + (isActive ? 'is-active' : 'is-inactive');
    }

    function closeDrawer() {
      backdrop.classList.remove('is-open');
      drawer.classList.remove('is-open');
      document.querySelector('main')?.classList.remove('spur-drawer-open');
      isEditing = false;
      previewBox.style.display = '';
      textareaEl.style.display = 'none';
      editBtn.textContent = 'Edit message';
    }

    function openDrawer(card, name, triggerText, isActive) {
      currentCard = card;
      currentName = name;
      titleEl.textContent = name;
      updateSwitchUI(isActive);
      triggerEl.textContent = triggerText || 'Runs automatically when triggered.';
      bubbleEl.textContent = SAMPLE_MESSAGES[name] || 'Automated reply message.';
      textareaEl.value = bubbleEl.textContent;
      backdrop.classList.add('is-open');
      drawer.classList.add('is-open');
      document.querySelector('main')?.classList.add('spur-drawer-open');
    }

    switchBtn.addEventListener('click', () => {
      if (!currentCard) return;
      const activeGrid = document.querySelector('.spur-active-grid');
      const inactiveGrid = document.querySelector('.spur-inactive-grid');
      if (!activeGrid || !inactiveGrid) return;

      const currentlyActive = !!currentCard.closest('.spur-active-grid');
      if (currentlyActive) {
        const existingCheck = currentCard.querySelector('.spur-active-check');
        if (existingCheck) existingCheck.remove();
        inactiveGrid.prepend(currentCard);
      } else {
        if (!currentCard.querySelector('.spur-active-check')) {
          const checkBadge = document.createElement('span');
          checkBadge.className = 'spur-active-check';
          checkBadge.setAttribute('aria-label', 'Active');
          checkBadge.innerHTML = `
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          `;
          const overlayEl = currentCard.querySelector('.spur-hover-overlay');
          if (overlayEl) {
            currentCard.insertBefore(checkBadge, overlayEl);
          } else {
            currentCard.appendChild(checkBadge);
          }
        }
        activeGrid.appendChild(currentCard);
      }
      updateSwitchUI(!currentlyActive);
      syncCoverageGauge();
    });

    editBtn.addEventListener('click', () => {
      if (!isEditing) {
        isEditing = true;
        previewBox.style.display = 'none';
        textareaEl.style.display = '';
        textareaEl.focus();
        editBtn.textContent = 'Save preview';
      } else {
        isEditing = false;
        SAMPLE_MESSAGES[currentName] = textareaEl.value;
        bubbleEl.textContent = textareaEl.value;
        previewBox.style.display = '';
        textareaEl.style.display = 'none';
        editBtn.textContent = 'Edit message';
      }
    });

    closeBtn.addEventListener('click', closeDrawer);
    doneBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    document.addEventListener('click', (e) => {
      const card = e.target.closest('.spur-active-grid > *:not(.spur-add-circle-slot), .spur-inactive-grid > *');
      if (!card) return;
      e.preventDefault();
      const name = Object.keys(SAMPLE_MESSAGES).find((k) => card.textContent.includes(k)) || 'Automation';
      const triggerText = card.querySelector('.spur-hover-overlay-inner')?.textContent?.trim() || '';
      const isActive = !!card.closest('.spur-active-grid');
      openDrawer(card, name, triggerText, isActive);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPreviewDrawer);
  } else {
    initPreviewDrawer();
  }
})();
