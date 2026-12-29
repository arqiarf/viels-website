/* ==========================================================================
   VielS — Interactive Behavior + Lenis + GSAP ScrollTrigger + Motion
   ========================================================================== */

(function () {
  const cfg = window.SITE_CONFIG;
  if (!cfg) {
    console.error('SITE_CONFIG tidak ditemukan. Pastikan config.js dimuat sebelum script.js.');
    return;
  }

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --- Helpers ---
  function formatRupiah(amount) {
    return 'Rp ' + Number(amount || 0).toLocaleString('id-ID');
  }

  function formatCompactRate(amount) {
    return `Rp ${Math.round(amount / 1000)}rb`;
  }

  function formatDateID(dateStr) {
    if (!dateStr) return '-';
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  function getTodayISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isWeekendDate(dateStr) {
    if (!dateStr) return false;
    const [y, m, d] = dateStr.split('-').map(Number);
    const day = new Date(y, m - 1, d).getDay();
    return day === 0 || day === 6;
  }

  function formatTimeRanges(hours) {
    if (!hours || hours.length === 0) return '-';
    const sorted = Array.from(hours).sort((a, b) => a - b);
    const ranges = [];
    let start = sorted[0];
    let prev = sorted[0];

    for (let i = 1; i <= sorted.length; i++) {
      const current = sorted[i];
      if (current === prev + 1) {
        prev = current;
      } else {
        const s = String(start).padStart(2, '0') + ':00';
        const e = String(prev + 1).padStart(2, '0') + ':00';
        ranges.push(`${s}–${e}`);
        start = current;
        prev = current;
      }
    }
    return ranges.join(', ');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function generateBookingCode() {
    const num = Math.floor(1000 + Math.random() * 9000);
    return `${cfg.brand.bookingPrefix}-${num}`;
  }

  function getNavOffset() {
    return window.innerWidth <= 960 ? 80 : 88;
  }

  const COURT_DIAGRAM_SVG = `
    <svg class="court-diagram" viewBox="0 0 280 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="20" y="14" width="240" height="92" rx="4" stroke="rgba(244,244,245,0.42)" stroke-width="1.4" />
      <rect x="34" y="14" width="212" height="92" stroke="rgba(244,244,245,0.18)" stroke-width="1" />
      <line x1="20" y1="26" x2="260" y2="26" stroke="rgba(244,244,245,0.18)" stroke-width="1" />
      <line x1="20" y1="94" x2="260" y2="94" stroke="rgba(244,244,245,0.18)" stroke-width="1" />
      <line x1="140" y1="10" x2="140" y2="110" stroke="rgba(244,244,245,0.85)" stroke-width="1.8" stroke-dasharray="4 3" />
      <line x1="106" y1="14" x2="106" y2="106" stroke="rgba(244,244,245,0.24)" stroke-width="1" />
      <line x1="174" y1="14" x2="174" y2="106" stroke="rgba(244,244,245,0.24)" stroke-width="1" />
      <line x1="20" y1="60" x2="106" y2="60" stroke="rgba(244,244,245,0.24)" stroke-width="1" />
      <line x1="174" y1="60" x2="260" y2="60" stroke="rgba(244,244,245,0.24)" stroke-width="1" />
    </svg>
  `;

  const ARROW_SVG = `
    <svg class="btn-arrow" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3.5 9h10.5" />
      <path d="M9.5 4.5 14 9l-4.5 4.5" />
    </svg>
  `;

  // --- DOM References ---
  const navLinksWrap = document.getElementById('navLinks');
  const navIndicator = document.getElementById('navIndicator');
  const navButtons = document.querySelectorAll('[data-nav]');
  const mobileToggle = document.getElementById('mobileToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const profileTrigger = document.getElementById('profileTrigger');
  const profileDropdown = document.getElementById('profileDropdown');
  const toast = document.getElementById('sectionToast');
  const toastText = document.getElementById('sectionToastText');

  const btnHeroBook = document.getElementById('btnHeroBook');
  const btnHeroCourts = document.getElementById('btnHeroCourts');
  const courtsGrid = document.getElementById('courtsGrid');
  const courtTabsEl = document.getElementById('courtTabs');
  const scheduleDate = document.getElementById('scheduleDate');
  const slotsGrid = document.getElementById('slotsGrid');
  const rateTypeBadge = document.getElementById('rateTypeBadge');
  const summarySelection = document.getElementById('summarySelection');
  const summaryTotal = document.getElementById('summaryTotal');
  const btnResetSlots = document.getElementById('btnResetSlots');
  const btnProceedBooking = document.getElementById('btnProceedBooking');

  const pricingGrid = document.getElementById('pricingGrid');
  const addonsBarList = document.getElementById('addonsBarList');
  const faqList = document.getElementById('faqList');

  const bookingModal = document.getElementById('bookingModal');
  const bookingModalTitle = document.getElementById('bookingModalTitle');
  const bookingModalSubtitle = document.getElementById('bookingModalSubtitle');
  const bookingForm = document.getElementById('bookingForm');
  const bookingReceipt = document.getElementById('bookingReceipt');
  const modalSummaryCourt = document.getElementById('modalSummaryCourt');
  const modalSummarySlot = document.getElementById('modalSummarySlot');
  const modalSummaryTotal = document.getElementById('modalSummaryTotal');
  const modalAddonsEl = document.getElementById('modalAddons');
  const paymentOptionsEl = document.getElementById('paymentOptions');
  const receiptCodeEl = document.getElementById('receiptCode');
  const receiptDetailsEl = document.getElementById('receiptDetails');
  const btnSendWhatsApp = document.getElementById('btnSendWhatsApp');

  // --- State ---
  const courtMap = new Map(cfg.courts.map((c) => [c.id, c]));
  let activeCourtId = cfg.courts[0]?.id || 'court-1';
  let selectedHours = new Set();
  let checkoutContext = null;
  let selectedAddonIds = new Set();
  let selectedPaymentId = cfg.paymentMethods[0]?.id || 'qris';
  let toastTimer = null;
  let lenis = null;

  // --- Smooth Scroll Helper (Lenis when available, native fallback) ---
  function scrollToTarget(targetId) {
    const el = document.getElementById(targetId);
    if (!el) return;
    const offset = targetId === 'home' ? 0 : -getNavOffset();
    if (lenis) {
      lenis.scrollTo(el, { offset, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // --- Toast ---
  function showToast(message) {
    toastText.textContent = message;
    toast.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 2400);
  }

  // --- Populate Brand & Footer ---
  function renderBrandAndFooter() {
    document.title = `${cfg.brand.name} — Sewa Lapangan Badminton Online`;
    document.querySelectorAll('[data-brand-name]').forEach((el) => {
      el.textContent = cfg.brand.name;
    });

    const dropdownEmail = document.getElementById('dropdownEmail');
    if (dropdownEmail) dropdownEmail.textContent = cfg.contact.email;

    const footerTagline = document.getElementById('footerTagline');
    if (footerTagline) footerTagline.textContent = cfg.brand.tagline;

    const footerEmail = document.getElementById('footerEmail');
    if (footerEmail) {
      footerEmail.textContent = cfg.contact.email;
      footerEmail.href = `mailto:${cfg.contact.email}`;
    }

    const footerHours = document.getElementById('footerHours');
    if (footerHours) {
      footerHours.innerHTML = cfg.hours.scheduleRows
        .map(
          (row) =>
            `<li><span>${escapeHtml(row.label)}</span><strong>${escapeHtml(row.value)}</strong></li>`
        )
        .join('');
    }

    const footerContact = document.getElementById('footerContact');
    if (footerContact) {
      footerContact.innerHTML = `
        <li>${escapeHtml(cfg.contact.address)}</li>
        <li>WA: <strong>${escapeHtml(cfg.contact.whatsappDisplay)}</strong></li>
        <li>IG: <strong>${escapeHtml(cfg.contact.instagram)}</strong></li>
        <li>
          <a href="${escapeHtml(cfg.contact.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="footer-maps-link">
            Buka di Google Maps
          </a>
        </li>
      `;
    }

    const footerCopyright = document.getElementById('footerCopyright');
    if (footerCopyright) {
      footerCopyright.textContent = `© ${cfg.brand.copyrightYear} ${cfg.brand.name}. Semua hak dilindungi.`;
    }
  }

  // --- Render Courts ---
  function renderCourts() {
    if (!courtsGrid) return;
    courtsGrid.innerHTML = cfg.courts
      .map((court) => {
        const visualClass = court.image ? 'court-visual court-visual--photo' : 'court-visual';
        const visualMedia = court.image
          ? `<img class="court-photo" src="${escapeHtml(court.image)}" alt="${escapeHtml(court.name)}" loading="lazy" />`
          : COURT_DIAGRAM_SVG;
        const tagClass = court.featured ? 'court-tag court-tag--light' : 'court-tag';
        const btnClass = court.featured ? 'btn btn-primary court-btn' : 'btn btn-ghost court-btn';
        const btnInner = court.featured
          ? `<span>Pilih Jadwal</span>${ARROW_SVG}`
          : 'Pilih Jadwal';

        return `
          <article class="court-card${court.featured ? ' court-card--featured' : ''}" data-motion-card>
            <div class="${visualClass}">
              <span class="court-number">${escapeHtml(court.number)}</span>
              <span class="${tagClass}">${escapeHtml(court.tag)}</span>
              ${visualMedia}
            </div>
            <div class="court-body">
              <div class="court-top">
                <h3 class="court-name">${escapeHtml(court.name)}</h3>
                <div class="court-price"><strong>${formatCompactRate(court.dayRate)}</strong>/jam</div>
              </div>
              <p class="court-desc">${escapeHtml(court.description)}</p>
              <ul class="spec-list">
                ${court.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
              </ul>
              <button type="button" class="${btnClass}" data-select-court="${escapeHtml(court.id)}">
                ${btnInner}
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    courtsGrid.querySelectorAll('[data-select-court]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectCourt(btn.dataset.selectCourt, true);
      });
    });
  }

  // --- Render Court Tabs ---
  function renderCourtTabs() {
    if (!courtTabsEl) return;
    courtTabsEl.innerHTML = cfg.courts
      .map((court) => {
        const active = court.id === activeCourtId;
        return `
          <button
            type="button"
            class="court-tab${active ? ' is-active' : ''}"
            role="tab"
            aria-selected="${active}"
            data-court-tab="${escapeHtml(court.id)}"
          >
            ${escapeHtml(court.shortLabel)}
          </button>
        `;
      })
      .join('');

    courtTabsEl.querySelectorAll('[data-court-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        selectCourt(tab.dataset.courtTab, false);
      });
    });
  }

  // --- Render Pricing & Addons ---
  function renderPricing() {
    if (pricingGrid) {
      pricingGrid.innerHTML = cfg.pricingPlans
        .map((plan) => {
          const btnClass = plan.featured ? 'btn btn-primary price-btn' : 'btn btn-ghost price-btn';
          const btnInner = plan.featured
            ? `<span>${escapeHtml(plan.ctaLabel)}</span>${ARROW_SVG}`
            : escapeHtml(plan.ctaLabel);
          const badgeHtml = plan.badge
            ? `<div class="price-badge">${escapeHtml(plan.badge)}</div>`
            : '';

          return `
            <article class="price-card${plan.featured ? ' price-card--featured' : ''}" data-motion-card>
              ${badgeHtml}
              <div class="price-plan">${escapeHtml(plan.name)}</div>
              <div class="price-meta">${escapeHtml(plan.meta)}</div>
              <div class="price-amount">
                <strong>${escapeHtml(plan.priceLabel)}</strong>
                <span>${escapeHtml(plan.unit)}</span>
              </div>
              <ul class="spec-list">
                ${plan.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
              </ul>
              <button type="button" class="${btnClass}" data-plan-id="${escapeHtml(plan.id)}">
                ${btnInner}
              </button>
            </article>
          `;
        })
        .join('');

      pricingGrid.querySelectorAll('[data-plan-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const plan = cfg.pricingPlans.find((p) => p.id === btn.dataset.planId);
          if (!plan) return;
          if (plan.actionType === 'schedule') {
            selectCourt(plan.targetCourt || activeCourtId, true);
          } else {
            openCheckoutModal({
              title: `Paket ${plan.name}`,
              slotLabel: plan.meta,
              baseTotal: plan.packagePrice,
              isPackage: true,
            });
          }
        });
      });
    }

    if (addonsBarList) {
      addonsBarList.innerHTML = cfg.addons
        .map(
          (addon) => `
            <div class="addon-item">
              <span>${escapeHtml(addon.name)}</span>
              <strong>${formatRupiah(addon.price)}${addon.unitLabel ? ' ' + escapeHtml(addon.unitLabel) : ''}</strong>
            </div>
          `
        )
        .join('');
    }
  }

  // --- Render FAQ Accordion ---
  function renderFaqs() {
    if (!faqList) return;
    faqList.innerHTML = cfg.faqs
      .map(
        (item, index) => `
          <div class="faq-item${index === 0 ? ' is-open' : ''}">
            <button type="button" class="faq-question" aria-expanded="${index === 0}">
              <span>${escapeHtml(item.question)}</span>
              <svg class="faq-icon" viewBox="0 0 20 20" aria-hidden="true">
                <line x1="10" y1="4" x2="10" y2="16" />
                <line x1="4" y1="10" x2="16" y2="10" />
              </svg>
            </button>
            <div class="faq-answer">${escapeHtml(item.answer)}</div>
          </div>
        `
      )
      .join('');

    faqList.querySelectorAll('.faq-question').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', String(isOpen));
      });
    });
  }

  // --- Render Checkout Modal Options ---
  function renderCheckoutOptions() {
    if (modalAddonsEl) {
      modalAddonsEl.innerHTML = cfg.addons
        .map(
          (addon) => `
            <label class="addon-check">
              <span class="addon-check-left">
                <input type="checkbox" value="${escapeHtml(addon.id)}" data-addon-check />
                <span>${escapeHtml(addon.name)}</span>
              </span>
              <span class="addon-check-price">+${Math.round(addon.price / 1000)}rb</span>
            </label>
          `
        )
        .join('');

      modalAddonsEl.querySelectorAll('[data-addon-check]').forEach((input) => {
        input.addEventListener('change', () => {
          if (input.checked) {
            selectedAddonIds.add(input.value);
          } else {
            selectedAddonIds.delete(input.value);
          }
          updateModalTotal();
        });
      });
    }

    if (paymentOptionsEl) {
      paymentOptionsEl.innerHTML = cfg.paymentMethods
        .map((method, idx) => {
          const active = idx === 0;
          return `
            <label class="payment-pill${active ? ' is-active' : ''}">
              <input type="radio" name="paymentMethod" value="${escapeHtml(method.id)}" ${active ? 'checked' : ''} />
              <span>${escapeHtml(method.label)}</span>
            </label>
          `;
        })
        .join('');

      paymentOptionsEl.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
        radio.addEventListener('change', () => {
          selectedPaymentId = radio.value;
          paymentOptionsEl.querySelectorAll('.payment-pill').forEach((pill) => {
            pill.classList.toggle('is-active', pill.querySelector('input').checked);
          });
        });
      });
    }
  }

  // --- Schedule Logic ---
  function getSlotRate(courtId, hour, dateStr) {
    const court = courtMap.get(courtId);
    if (!court) return 0;
    const isPrime = isWeekendDate(dateStr) || hour >= 17;
    return isPrime ? court.primeRate : court.dayRate;
  }

  function getBookedHours(courtId, dateStr) {
    const booked = new Set();
    const seedStr = `${courtId}-${dateStr}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) % 997;
    }
    const candidateHours = [9, 10, 12, 15, 17, 18, 19, 20, 21];
    candidateHours.forEach((h, idx) => {
      if ((hash + idx * 7 + h) % 3 === 0) {
        booked.add(h);
      }
    });
    return booked;
  }

  function renderSummary() {
    const sorted = Array.from(selectedHours).sort((a, b) => a - b);
    const court = courtMap.get(activeCourtId);
    const dateStr = scheduleDate.value;

    if (sorted.length === 0 || !court) {
      summarySelection.textContent = 'Belum ada slot dipilih.';
      summaryTotal.textContent = 'Rp 0';
      btnProceedBooking.disabled = true;
      btnResetSlots.hidden = true;
      return;
    }

    const total = sorted.reduce((sum, h) => sum + getSlotRate(activeCourtId, h, dateStr), 0);
    const rangeLabel = formatTimeRanges(sorted);
    summarySelection.textContent = `${court.name} · ${formatDateID(dateStr)} · ${rangeLabel} (${sorted.length} jam)`;
    summaryTotal.textContent = formatRupiah(total);
    btnProceedBooking.disabled = false;
    btnResetSlots.hidden = false;
  }

  function renderSlots() {
    if (!slotsGrid || !scheduleDate) return;
    const dateStr = scheduleDate.value;
    const weekend = isWeekendDate(dateStr);
    rateTypeBadge.textContent = weekend ? 'Tarif Akhir Pekan' : 'Tarif Hari Kerja';

    const bookedHours = getBookedHours(activeCourtId, dateStr);
    selectedHours.forEach((h) => {
      if (bookedHours.has(h)) selectedHours.delete(h);
    });

    const startHour = weekend ? cfg.hours.weekendOpen : cfg.hours.weekdayOpen;
    const endHour = weekend ? cfg.hours.weekendClose : cfg.hours.weekdayClose;
    slotsGrid.innerHTML = '';

    for (let h = startHour; h <= endHour; h++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-btn';

      const isBooked = bookedHours.has(h);
      const isSelected = selectedHours.has(h);
      const rate = getSlotRate(activeCourtId, h, dateStr);

      if (isBooked) {
        btn.classList.add('is-booked');
        btn.disabled = true;
      } else if (isSelected) {
        btn.classList.add('is-selected');
      }

      const timeStr = `${String(h).padStart(2, '0')}:00 – ${String(h + 1).padStart(2, '0')}:00`;
      const metaText = isBooked ? 'Terisi' : `${Math.round(rate / 1000)}rb`;
      btn.innerHTML = `<span class="slot-time">${timeStr}</span><span class="slot-meta">${metaText}</span>`;

      if (!isBooked) {
        btn.addEventListener('click', () => {
          if (selectedHours.has(h)) {
            selectedHours.delete(h);
            btn.classList.remove('is-selected');
          } else {
            selectedHours.add(h);
            btn.classList.add('is-selected');
          }
          renderSummary();
        });
      }

      slotsGrid.appendChild(btn);
    }

    renderSummary();
  }

  function selectCourt(courtId, shouldScroll) {
    if (!courtMap.has(courtId)) return;
    activeCourtId = courtId;
    selectedHours.clear();
    if (courtTabsEl) {
      courtTabsEl.querySelectorAll('[data-court-tab]').forEach((tab) => {
        const active = tab.dataset.courtTab === courtId;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }
    renderSlots();

    if (shouldScroll) {
      scrollToTarget('jadwal');
      showToast(`Menampilkan jadwal ${courtMap.get(courtId).name}`);
    }
  }

  // --- Sliding Nav Indicator (animate-ui style) ---
  function moveNavIndicator(label) {
    if (!navLinksWrap || !navIndicator) return;
    const activeBtn = navLinksWrap.querySelector(`.nav-link[data-nav="${label}"]`);
    if (!activeBtn || activeBtn.offsetWidth === 0) return;
    navIndicator.style.width = `${activeBtn.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeBtn.offsetLeft}px)`;
    navIndicator.style.opacity = '1';
  }

  function updateActivePill(label) {
    navButtons.forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.nav === label);
    });
    moveNavIndicator(label);
  }

  const SECTION_MAP = {
    Beranda: 'home',
    Lapangan: 'lapangan',
    Jadwal: 'jadwal',
    Harga: 'harga',
  };

  function setActiveNav(label) {
    updateActivePill(label);
    mobileDrawer.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
    const targetId = SECTION_MAP[label];
    if (targetId) scrollToTarget(targetId);
  }

  navButtons.forEach((btn) => {
    btn.addEventListener('click', () => setActiveNav(btn.dataset.nav));
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href').slice(1);
      if (targetId && document.getElementById(targetId)) {
        e.preventDefault();
        scrollToTarget(targetId);
      }
    });
  });

  window.addEventListener('resize', () => {
    const activeBtn = navLinksWrap?.querySelector('.nav-link.is-active');
    if (activeBtn) moveNavIndicator(activeBtn.dataset.nav);
  });

  const observedSections = ['home', 'lapangan', 'jadwal', 'harga']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const sectionIdToLabel = {
    home: 'Beranda',
    lapangan: 'Lapangan',
    jadwal: 'Jadwal',
    harga: 'Harga',
  };

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const label = sectionIdToLabel[visible[0].target.id];
          if (label) updateActivePill(label);
        }
      },
      { rootMargin: '-28% 0px -56% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    observedSections.forEach((el) => observer.observe(el));
  }

  // --- Mobile Drawer & Profile Dropdown ---
  function closeProfileDropdown() {
    profileDropdown.classList.remove('is-open');
    profileTrigger.setAttribute('aria-expanded', 'false');
  }

  mobileToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = mobileDrawer.classList.toggle('is-open');
    mobileToggle.setAttribute('aria-expanded', String(isOpen));
    closeProfileDropdown();
  });

  profileTrigger.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = profileDropdown.classList.toggle('is-open');
    profileTrigger.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.classList.remove('is-open');
    mobileToggle.setAttribute('aria-expanded', 'false');
  });

  profileDropdown.querySelectorAll('.dropdown-item').forEach((item) => {
    item.addEventListener('click', () => {
      closeProfileDropdown();
      showToast(`Membuka ${item.dataset.action}`);
    });
  });

  document.addEventListener('click', (e) => {
    if (!profileDropdown.contains(e.target) && !profileTrigger.contains(e.target)) {
      closeProfileDropdown();
    }
    if (!mobileDrawer.contains(e.target) && !mobileToggle.contains(e.target)) {
      mobileDrawer.classList.remove('is-open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
  });

  // --- Checkout Modal Logic ---
  function getSelectedAddons() {
    return cfg.addons.filter((a) => selectedAddonIds.has(a.id));
  }

  function updateModalTotal() {
    if (!checkoutContext) return;
    const addonsSum = getSelectedAddons().reduce((sum, a) => sum + a.price, 0);
    modalSummaryTotal.textContent = formatRupiah(checkoutContext.baseTotal + addonsSum);
  }

  function openCheckoutModal(context) {
    checkoutContext = context;
    selectedAddonIds.clear();
    selectedPaymentId = cfg.paymentMethods[0]?.id || 'qris';

    bookingForm.reset();
    bookingForm.hidden = false;
    bookingReceipt.hidden = true;
    bookingModalTitle.textContent = 'Konfirmasi Booking';
    bookingModalSubtitle.textContent = 'Lengkapi data pemesan untuk menerbitkan kode booking.';

    if (paymentOptionsEl) {
      paymentOptionsEl.querySelectorAll('.payment-pill').forEach((pill, idx) => {
        const input = pill.querySelector('input');
        input.checked = idx === 0;
        pill.classList.toggle('is-active', idx === 0);
      });
    }

    modalSummaryCourt.textContent = context.title;
    modalSummarySlot.textContent = context.slotLabel;
    updateModalTotal();

    bookingModal.classList.add('is-open');
    bookingModal.setAttribute('aria-hidden', 'false');
    if (lenis) lenis.stop();
    closeProfileDropdown();
  }

  function closeBookingModal() {
    bookingModal.classList.remove('is-open');
    bookingModal.setAttribute('aria-hidden', 'true');
    if (lenis) lenis.start();
  }

  btnHeroBook.addEventListener('click', () => scrollToTarget('jadwal'));
  btnHeroCourts.addEventListener('click', () => scrollToTarget('lapangan'));

  btnResetSlots.addEventListener('click', () => {
    selectedHours.clear();
    renderSlots();
  });

  btnProceedBooking.addEventListener('click', () => {
    const sorted = Array.from(selectedHours).sort((a, b) => a - b);
    if (sorted.length === 0) return;
    const court = courtMap.get(activeCourtId);
    const dateStr = scheduleDate.value;
    const baseTotal = sorted.reduce((sum, h) => sum + getSlotRate(activeCourtId, h, dateStr), 0);

    openCheckoutModal({
      title: court.name,
      slotLabel: `${formatDateID(dateStr)} · ${formatTimeRanges(sorted)} (${sorted.length} jam)`,
      baseTotal,
      isPackage: false,
    });
  });

  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeBookingModal);
  });

  bookingModal.addEventListener('click', (e) => {
    if (e.target === bookingModal) closeBookingModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeBookingModal();
      closeProfileDropdown();
      mobileDrawer.classList.remove('is-open');
      mobileToggle.setAttribute('aria-expanded', 'false');
    }
  });

  bookingForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!checkoutContext) return;

    const customerName = document.getElementById('customerName').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const customerEmail = document.getElementById('customerEmail').value.trim();
    const addons = getSelectedAddons();
    const addonsSum = addons.reduce((sum, a) => sum + a.price, 0);
    const grandTotal = checkoutContext.baseTotal + addonsSum;
    const paymentMethod =
      cfg.paymentMethods.find((m) => m.id === selectedPaymentId)?.label || selectedPaymentId;
    const bookingCode = generateBookingCode();
    const addonsText = addons.length > 0 ? addons.map((a) => a.name).join(', ') : 'Tidak ada';

    receiptCodeEl.textContent = bookingCode;
    receiptDetailsEl.innerHTML = `
      <div class="modal-summary-row"><span>Pemesan</span><strong>${escapeHtml(customerName)}</strong></div>
      <div class="modal-summary-row"><span>WhatsApp</span><strong>${escapeHtml(customerPhone)}</strong></div>
      <div class="modal-summary-row"><span>Email</span><strong>${escapeHtml(customerEmail)}</strong></div>
      <div class="modal-summary-row"><span>Pilihan</span><strong>${escapeHtml(checkoutContext.title)}</strong></div>
      <div class="modal-summary-row"><span>Jadwal</span><strong>${escapeHtml(checkoutContext.slotLabel)}</strong></div>
      <div class="modal-summary-row"><span>Tambahan</span><strong>${escapeHtml(addonsText)}</strong></div>
      <div class="modal-summary-row"><span>Pembayaran</span><strong>${escapeHtml(paymentMethod)}</strong></div>
      <div class="modal-summary-row modal-summary-row--total"><span>Total Bayar</span><strong>${formatRupiah(grandTotal)}</strong></div>
    `;

    const waMessage = [
      `Halo ${cfg.brand.name}, saya ingin konfirmasi booking:`,
      ``,
      `Kode Booking: ${bookingCode}`,
      `Nama/Tim: ${customerName}`,
      `No. WA: ${customerPhone}`,
      `Email: ${customerEmail}`,
      `Pilihan: ${checkoutContext.title}`,
      `Jadwal: ${checkoutContext.slotLabel}`,
      `Tambahan: ${addonsText}`,
      `Pembayaran: ${paymentMethod}`,
      `Total: ${formatRupiah(grandTotal)}`,
    ].join('\n');

    btnSendWhatsApp.href = `https://wa.me/${cfg.contact.whatsappNumber}?text=${encodeURIComponent(waMessage)}`;

    bookingModalTitle.textContent = 'Ringkasan Booking';
    bookingModalSubtitle.textContent = 'Simpan kode booking dan kirim ke WhatsApp admin.';
    bookingForm.hidden = true;
    bookingReceipt.hidden = false;
  });

  // --- Subtle Pointer Sheen on Cards (lightweight animate-ui feel) ---
  function initPointerSheen() {
    document.querySelectorAll('.court-card, .price-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', `${x}px`);
        card.style.setProperty('--my', `${y}px`);
      });
    });
  }

  // --- Split Headings Into Words for GSAP Word-by-Word Reveal ---
  function splitWords(el) {
    const lineSpans = el.querySelectorAll('.hero-title-line');
    const targets = lineSpans.length > 0 ? Array.from(lineSpans) : [el];
    const allWordInners = [];

    targets.forEach((node) => {
      const text = node.textContent.trim();
      if (!text) return;
      const words = text.split(/\s+/);
      node.innerHTML = words
        .map(
          (w) =>
            `<span class="word-mask"><span class="word-inner">${escapeHtml(w)}</span></span>`
        )
        .join(' ');
      node.querySelectorAll('.word-inner').forEach((w) => allWordInners.push(w));
    });

    return allWordInners;
  }

  // --- Initialize Lenis, GSAP + ScrollTrigger, and Motion ---
  function initAnimations() {
    if (prefersReducedMotion) return;

    // 1. Lenis Smooth Scroll
    if (typeof window.Lenis === 'function') {
      lenis = new window.Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
    }

    // 2. GSAP + ScrollTrigger (Word-by-Word Reveal & Hero Art Parallax)
    if (window.gsap && window.ScrollTrigger) {
      const gsap = window.gsap;
      gsap.registerPlugin(window.ScrollTrigger);

      if (lenis) {
        lenis.on('scroll', window.ScrollTrigger.update);
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      }

      // Hero heading word-by-word reveal on load
      const heroTitle = document.querySelector('[data-word-reveal="hero"]');
      if (heroTitle) {
        const heroWords = splitWords(heroTitle);
        gsap.from(heroWords, {
          yPercent: 112,
          opacity: 0,
          duration: 0.9,
          stagger: 0.085,
          ease: 'power3.out',
          delay: 0.08,
        });
      }

      // Subtle fade-in for supporting hero copy & art stage
      gsap.from(['#heroEyebrow', '.hero-subtitle', '.hero-actions'], {
        y: 16,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power2.out',
        delay: 0.2,
      });

      // Scroll-triggered word-by-word reveal for section headings
      document.querySelectorAll('[data-word-reveal="scroll"]').forEach((heading) => {
        const words = splitWords(heading);
        gsap.from(words, {
          yPercent: 115,
          opacity: 0,
          duration: 0.8,
          stagger: 0.055,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 86%',
            once: true,
          },
        });
      });

      // Subtle parallax depth across the curved glass background layers
      const heroTrigger = {
        trigger: '#home',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      };

      gsap.to('#bgRibbonLayer', { y: -24, ease: 'none', scrollTrigger: heroTrigger });
      gsap.to('#bgWaveLayer', { y: -48, ease: 'none', scrollTrigger: heroTrigger });
      gsap.to('#heroCopy', { y: -38, opacity: 0.52, ease: 'none', scrollTrigger: heroTrigger });
    } else if (lenis) {
      // Fallback RAF loop for Lenis when GSAP isn't available
      function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
      }
      requestAnimationFrame(raf);
    }

    // 3. Motion (Card entrances + tactile hover spring effects)
    if (window.Motion && typeof window.Motion.animate === 'function') {
      const { animate, inView, stagger } = window.Motion;

      // Entrance stagger for cards in each section (run once per group)
      const animatedOnce = new Set();
      const groupSelectors = ['#courtsGrid', '#pricingGrid'];
      groupSelectors.forEach((selector) => {
        const container = document.querySelector(selector);
        if (!container) return;
        const cards = container.querySelectorAll('[data-motion-card]');
        if (cards.length === 0) return;

        if (typeof inView === 'function') {
          inView(
            container,
            () => {
              if (animatedOnce.has(container)) return;
              animatedOnce.add(container);
              animate(
                cards,
                { opacity: [0, 1], y: [24, 0] },
                {
                  duration: 0.65,
                  delay: typeof stagger === 'function' ? stagger(0.08) : 0,
                  ease: [0.22, 1, 0.36, 1],
                }
              );
            },
            { amount: 0.15 }
          );
        }
      });

      // Entrance for standalone panels (schedule panel & addons strip)
      document.querySelectorAll('.schedule-panel, .addons-strip').forEach((panel) => {
        if (typeof inView === 'function') {
          inView(
            panel,
            () => {
              if (animatedOnce.has(panel)) return;
              animatedOnce.add(panel);
              animate(
                panel,
                { opacity: [0, 1], y: [20, 0] },
                { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
              );
            },
            { amount: 0.15 }
          );
        }
      });

      // Motion hover lift on court & pricing cards
      document.querySelectorAll('.court-card, .price-card').forEach((card) => {
        card.addEventListener('pointerenter', () => {
          animate(card, { y: -4 }, { duration: 0.28, ease: [0.22, 1, 0.36, 1] });
        });
        card.addEventListener('pointerleave', () => {
          animate(card, { y: 0 }, { duration: 0.32, ease: [0.22, 1, 0.36, 1] });
        });
      });
    }
  }

  // --- Init ---
  renderBrandAndFooter();
  renderCourts();
  renderCourtTabs();
  renderPricing();
  renderFaqs();
  renderCheckoutOptions();

  if (scheduleDate) {
    const today = getTodayISO();
    scheduleDate.value = today;
    scheduleDate.min = today;
    scheduleDate.addEventListener('change', () => {
      selectedHours.clear();
      renderSlots();
    });
  }

  renderSlots();
  initPointerSheen();
  initAnimations();

  // Position sliding indicator once fonts/layout settle
  requestAnimationFrame(() => moveNavIndicator('Beranda'));
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => moveNavIndicator('Beranda'));
  }
})();
