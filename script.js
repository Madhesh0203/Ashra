/* ==========================================================================
   ASHRA ARCHITECTS & INTERIORS - DYNAMIC LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ==========================================================================
  // 1. PRELOADER & INITIALIZATION
  // ==========================================================================
  const preloader = document.getElementById('preloader');
  const progress = document.querySelector('.preloader-progress');
  
  // Simulate loading progress
  let width = 0;
  const interval = setInterval(() => {
    if (width >= 100) {
      clearInterval(interval);
      setTimeout(() => {
        preloader.style.opacity = '0';
        preloader.style.visibility = 'hidden';
        document.body.style.overflowY = 'auto';
        
        // Start marquee animations
        initializeMarquees();
      }, 500);
    } else {
      width += Math.floor(Math.random() * 15) + 5;
      if (width > 100) width = 100;
      progress.style.width = width + '%';
    }
  }, 100);

  // ==========================================================================
  // 2. CUSTOM CURSOR + MOUSE TRACKING SPOTLIGHT
  // ==========================================================================
  const cursorDot = document.querySelector('.cursor-dot');
  const cursorRing = document.querySelector('.cursor-ring');
  const interactiveElements = document.querySelectorAll('a, button, input, select, textarea, .quiz-option, .service-btn, .project-card, .dot');

  let mouseX = 0, mouseY = 0;
  let ringX = 0, ringY = 0;

  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;

    // Dot follows immediately
    cursorDot.style.left = `${mouseX}px`;
    cursorDot.style.top = `${mouseY}px`;

    // Update CSS custom properties for blueprint grid radial glow
    document.documentElement.style.setProperty('--mouse-x', `${mouseX}px`);
    document.documentElement.style.setProperty('--mouse-y', `${mouseY}px`);
  });

  // Ring follows with smooth lerp lag
  function animateCursorRing() {
    ringX += (mouseX - ringX) * 0.15;
    ringY += (mouseY - ringY) * 0.15;
    cursorRing.style.left = `${ringX}px`;
    cursorRing.style.top = `${ringY}px`;
    requestAnimationFrame(animateCursorRing);
  }
  animateCursorRing();

  // Expand cursor on interactive element hover
  interactiveElements.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursorDot.classList.add('hover-active');
      cursorRing.classList.add('hover-active');
    });
    el.addEventListener('mouseleave', () => {
      cursorDot.classList.remove('hover-active');
      cursorRing.classList.remove('hover-active');
    });
  });

  // ==========================================================================
  // 3. STICKY NAVBAR & NAVIGATION HIGHLIGHTS
  // ==========================================================================
  const header = document.getElementById('site-header');
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.desktop-nav .nav-link');

  window.addEventListener('scroll', () => {
    // Add sticky class on scroll
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    // Scrollspy: Highlight active nav link
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 120)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').slice(1) === current) {
        link.classList.add('active');
      }
    });

    // Update Design Journey Timeline Line fill on scroll
    updateTimelineProgress();
  });

  // Mobile navigation hamburger toggle
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileNav = document.querySelector('.mobile-nav-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-btn');

  mobileToggle.addEventListener('click', () => {
    mobileToggle.classList.toggle('active');
    mobileNav.classList.toggle('active');
    document.body.classList.toggle('no-scroll');
  });

  mobileLinks.forEach(link => {
    link.addEventListener('click', () => {
      mobileToggle.classList.remove('active');
      mobileNav.classList.remove('remove');
      mobileNav.classList.remove('active');
      document.body.classList.remove('no-scroll');
    });
  });

  // ==========================================================================
  // 4. INFINITE SLIDER CAROUSELS (Cloning & Drag-to-Scroll)
  // ==========================================================================
  function initializeMarquees() {
    const currentTrack = document.getElementById('current-projects-track');
    const finishedTrack = document.getElementById('finished-projects-track');

    setupInfiniteMarquee(currentTrack, 'current-slider');
    setupInfiniteMarquee(finishedTrack, 'finished-slider');
  }

  function setupInfiniteMarquee(track, wrapperClass) {
    if (!track) return;
    
    // 1. Clone cards to create a seamless infinite loop
    const cards = Array.from(track.children);
    cards.forEach(card => {
      const clone = card.cloneNode(true);
      track.appendChild(clone);
    });

    // Add CSS class to trigger keyframe scrolling
    const wrapper = track.parentElement;
    wrapper.classList.add('slider-animated');

    // 2. Drag to Scroll handling for touch/mouse
    let isDown = false;
    let startX;
    let scrollLeft;
    let originalTransform = 0;

    wrapper.addEventListener('mousedown', (e) => {
      isDown = true;
      wrapper.classList.remove('slider-animated'); // Stop CSS animation during drag
      
      // Calculate current horizontal shift
      const style = window.getComputedStyle(track);
      const matrix = new WebKitCSSMatrix(style.transform);
      originalTransform = matrix.m41;
      
      startX = e.pageX - wrapper.offsetLeft;
      scrollLeft = originalTransform;
      track.style.transform = `translate3d(${originalTransform}px, 0px, 0px)`;
      track.style.animation = 'none';
    });

    wrapper.addEventListener('mouseleave', () => {
      if (isDown) {
        isDown = false;
        resumeMarquee(track, wrapper);
      }
    });

    wrapper.addEventListener('mouseup', () => {
      if (isDown) {
        isDown = false;
        resumeMarquee(track, wrapper);
      }
    });

    wrapper.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.5; // Scroll speed factor
      let newTransform = scrollLeft + walk;
      
      // Bound the scrolling limits
      const trackWidth = track.scrollWidth / 2;
      if (newTransform > 0) newTransform = -trackWidth;
      if (newTransform < -trackWidth) newTransform = 0;
      
      track.style.transform = `translate3d(${newTransform}px, 0px, 0px)`;
    });

    // Touch events for mobile swiping
    wrapper.addEventListener('touchstart', (e) => {
      isDown = true;
      wrapper.classList.remove('slider-animated');
      const style = window.getComputedStyle(track);
      const matrix = new WebKitCSSMatrix(style.transform);
      originalTransform = matrix.m41;
      startX = e.touches[0].pageX - wrapper.offsetLeft;
      scrollLeft = originalTransform;
      track.style.transform = `translate3d(${originalTransform}px, 0px, 0px)`;
      track.style.animation = 'none';
    });

    wrapper.addEventListener('touchend', () => {
      if (isDown) {
        isDown = false;
        resumeMarquee(track, wrapper);
      }
    });

    wrapper.addEventListener('touchmove', (e) => {
      if (!isDown) return;
      const x = e.touches[0].pageX - wrapper.offsetLeft;
      const walk = (x - startX) * 1.5;
      let newTransform = scrollLeft + walk;
      const trackWidth = track.scrollWidth / 2;
      if (newTransform > 0) newTransform = -trackWidth;
      if (newTransform < -trackWidth) newTransform = 0;
      track.style.transform = `translate3d(${newTransform}px, 0px, 0px)`;
    });
  }

  function resumeMarquee(track, wrapper) {
    // Restore CSS infinite marquee animation
    track.style.transform = '';
    track.style.animation = '';
    wrapper.classList.add('slider-animated');
  }

  // ==========================================================================
  // 5. STAGES TIMELINE PROGRESS TRIGGER
  // ==========================================================================
  function updateTimelineProgress() {
    const timeline = document.querySelector('.journey-timeline');
    if (!timeline) return;

    const progressLine = document.querySelector('.timeline-line-progress');
    const timelineTop = timeline.offsetTop;
    const timelineHeight = timeline.clientHeight;
    const scrollPos = window.scrollY + window.innerHeight / 1.5;

    if (scrollPos > timelineTop) {
      let percent = ((scrollPos - timelineTop) / timelineHeight) * 100;
      if (percent > 100) percent = 100;
      if (percent < 0) percent = 0;
      progressLine.style.height = `${percent}%`;
    } else {
      progressLine.style.height = '0%';
    }
  }

  // ==========================================================================
  // 6. ANIMATED VISIBILITY COUNTERS
  // ==========================================================================
  const counters = document.querySelectorAll('.stat-num');
  const observerOptions = {
    threshold: 0.5,
    rootMargin: '0px'
  };

  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const targetVal = parseFloat(counter.getAttribute('data-target'));
        let count = 0;
        const speed = targetVal / 100;
        
        const updateCount = () => {
          count += speed;
          if (count >= targetVal) {
            counter.innerText = targetVal % 1 === 0 ? targetVal + '+' : targetVal.toFixed(1) + 'M+';
            observer.unobserve(counter);
          } else {
            counter.innerText = targetVal % 1 === 0 ? Math.floor(count) + '+' : count.toFixed(1) + 'M+';
            requestAnimationFrame(updateCount);
          }
        };
        updateCount();
      }
    });
  }, observerOptions);

  counters.forEach(counter => counterObserver.observe(counter));

  // ==========================================================================
  // 7. ARCHITECTURAL STYLE DNA QUIZ
  // ==========================================================================
  const quizSteps = document.querySelectorAll('.quiz-step');
  const prevBtn = document.getElementById('prev-quiz-btn');
  const nextBtn = document.getElementById('next-quiz-btn');
  const progressFill = document.querySelector('.quiz-progress-fill');
  const quizResult = document.querySelector('.quiz-result');
  const resultTitle = document.getElementById('result-title');
  const resultText = document.getElementById('result-text');
  const resetQuizBtn = document.getElementById('reset-quiz-btn');
  const prefillQuizBtn = document.getElementById('prefill-quiz-btn');
  
  let currentStep = 1;
  const selections = {};

  // Quiz Option Click Listener
  document.querySelectorAll('.quiz-option').forEach(option => {
    option.addEventListener('click', function() {
      // Unselect siblings
      const siblings = this.parentElement.querySelectorAll('.quiz-option');
      siblings.forEach(s => s.classList.remove('selected'));
      
      // Select clicked
      this.classList.add('selected');
      
      // Save selection
      const value = this.getAttribute('data-value');
      selections[currentStep] = value;
      
      // Enable next button
      nextBtn.removeAttribute('disabled');
    });
  });

  nextBtn.addEventListener('click', () => {
    if (currentStep < quizSteps.length) {
      currentStep++;
      showStep(currentStep);
    } else {
      showResult();
    }
  });

  prevBtn.addEventListener('click', () => {
    if (currentStep > 1) {
      currentStep--;
      showStep(currentStep);
    }
  });

  resetQuizBtn.addEventListener('click', resetQuiz);

  prefillQuizBtn.addEventListener('click', () => {
    const style = resultTitle.innerText;
    document.getElementById('form-style').value = style;
    
    // Also update project scope selector in form based on style quiz
    const formType = document.getElementById('form-type');
    if (style.includes('Luxury')) {
      formType.value = 'civil-interior';
    } else if (style.includes('Minimalist')) {
      formType.value = 'interior';
    } else {
      formType.value = 'architecture';
    }
    
    // Smooth scroll to form
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    
    // Show confirmation Toast
    showToast('Applied to Form', 'Quiz preference has been set in the Enquiry form.');
  });

  function showStep(step) {
    quizSteps.forEach(s => s.classList.remove('active'));
    quizResult.classList.remove('active');
    
    const targetStep = document.querySelector(`.quiz-step[data-step="${step}"]`);
    targetStep.classList.add('active');
    
    // Enable/disable back buttons
    prevBtn.disabled = step === 1;
    
    // If current step is already selected, enable next button
    if (selections[step]) {
      nextBtn.removeAttribute('disabled');
    } else {
      nextBtn.setAttribute('disabled', 'true');
    }

    // Update progress bar
    const progressPercent = (step / quizSteps.length) * 100;
    progressFill.style.width = `${progressPercent}%`;

    // Handle next button labels
    nextBtn.innerText = step === quizSteps.length ? 'See Results' : 'Next Step';
  }

  function showResult() {
    quizSteps.forEach(s => s.classList.remove('active'));
    quizResult.classList.add('active');
    
    // Calculate results
    const counts = { minimal: 0, luxury: 0, biophilic: 0 };
    Object.values(selections).forEach(val => {
      counts[val] = (counts[val] || 0) + 1;
    });

    let primaryStyle = 'luxury';
    if (counts.minimal > counts.luxury && counts.minimal > counts.biophilic) primaryStyle = 'minimal';
    if (counts.biophilic > counts.luxury && counts.biophilic > counts.minimal) primaryStyle = 'biophilic';

    // Show result contents
    if (primaryStyle === 'luxury') {
      resultTitle.innerText = 'Classical / Contemporary Luxury';
      resultText.innerText = 'You appreciate grand symmetry, high-end materials like marble and polished brass, drop chandeliers, and customized warm ambient coves. Your design profile matches elegant structural spaces.';
    } else if (primaryStyle === 'minimal') {
      resultTitle.innerText = 'Modern Minimalist';
      resultText.innerText = 'You value raw spaces, linear layouts, partition-free open plans, clean slate/concrete textures, and recessed magnetic track light systems. Your style highlights form and architectural honesty.';
    } else {
      resultTitle.innerText = 'Organic Biophilic';
      resultText.innerText = 'You connect with courtyard integrations, natural light optimize skylights, earth-tone brick and terracotta surfaces, and indoor landscaping. Your theme brings nature inside.';
    }

    progressFill.style.width = '100%';
    prevBtn.disabled = true;
    nextBtn.setAttribute('disabled', 'true');
  }

  function resetQuiz() {
    currentStep = 1;
    Object.keys(selections).forEach(key => delete selections[key]);
    document.querySelectorAll('.quiz-option').forEach(opt => opt.classList.remove('selected'));
    showStep(currentStep);
  }

  // ==========================================================================
  // 8. PROJECT ESTIMATOR BUDGET CALCULATOR
  // ==========================================================================
  const serviceButtons = document.querySelectorAll('.service-btn');
  const sqftSlider = document.getElementById('sqft-slider');
  const areaValDisplay = document.getElementById('area-val-display');
  const upgradeAutomation = document.getElementById('upgrade-automation');
  const upgradeEco = document.getElementById('upgrade-eco');
  
  const estBudget = document.getElementById('est-budget');
  const estTime = document.getElementById('est-time');
  const estVisits = document.getElementById('est-visits');
  const estRenders = document.getElementById('est-renders');

  let activeRate = 2500; // default rate per sq ft (turnkey)
  let baseTimeline = 12; // default months
  let activeService = 'Full Turnkey Build';

  serviceButtons.forEach(btn => {
    btn.addEventListener('click', function() {
      serviceButtons.forEach(b => b.classList.remove('active'));
      this.classList.add('active');
      
      activeRate = parseFloat(this.getAttribute('data-rate'));
      baseTimeline = parseInt(this.getAttribute('data-timeline'));
      activeService = this.getAttribute('data-service');
      
      calculateEstimate();
    });
  });

  sqftSlider.addEventListener('input', function() {
    areaValDisplay.innerText = `${parseInt(this.value).toLocaleString()} SQFT`;
    calculateEstimate();
  });

  [upgradeAutomation, upgradeEco].forEach(upgrade => {
    upgrade.addEventListener('change', calculateEstimate);
  });

  function calculateEstimate() {
    const area = parseInt(sqftSlider.value);
    
    // Upgrades calculation multiplier
    let multiplier = 1;
    if (upgradeAutomation.checked) multiplier += parseFloat(upgradeAutomation.getAttribute('data-factor'));
    if (upgradeEco.checked) multiplier += parseFloat(upgradeEco.getAttribute('data-factor'));
    
    // Total calculation
    const baseCost = area * activeRate * multiplier;
    
    // Budget range (+/- 10% representation)
    const lowCost = baseCost * 0.9;
    const highCost = baseCost * 1.1;

    // Convert values to Rupees formatting (Lakhs / Crores scale)
    const lowFormatted = formatRupees(lowCost);
    const highFormatted = formatRupees(highCost);

    estBudget.innerText = `${lowFormatted} - ${highFormatted}`;

    // Timeline calculation based on sqft
    let totalTimeline = baseTimeline;
    if (area > 3000) totalTimeline += 2;
    if (area > 6000) totalTimeline += 3;
    estTime.innerText = `${totalTimeline} Months`;

    // Dynamic metadata display updates
    estVisits.innerText = area > 5000 ? 'Unlimited' : '24 Site Visits';
    estRenders.innerText = area > 4000 ? 'Included (VR)' : '4 Renderings';
  }

  function formatRupees(amount) {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else {
      return `₹${(amount / 100000).toFixed(1)} L`;
    }
  }

  // Pre-fill consultation request from calculator click
  document.getElementById('book-calc-btn').addEventListener('click', () => {
    const area = sqftSlider.value;
    document.getElementById('form-area').value = area;
    
    const formType = document.getElementById('form-type');
    if (activeService.includes('Turnkey')) formType.value = 'civil-interior';
    else if (activeService.includes('Interiors')) formType.value = 'interior';
    else formType.value = 'architecture';

    document.getElementById('form-message').value = `Hi, I estimated my project using the Space Calculator:
- Built-up area: ${area} Sq. Ft.
- Service level: ${activeService}
I would like to request a site consultation.`;

    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    showToast('Consultation Predefined', 'Estimated details applied to Enquiry.');
  });

  // Calculate once on load
  calculateEstimate();

  // ==========================================================================
  // 9. DYNAMIC PORTFOLIO DETAIL MODAL
  // ==========================================================================
  const modal = document.getElementById('project-detail-modal');
  const modalClose = document.querySelector('.modal-close');
  const modalMainImg = document.getElementById('modal-main-img');
  const modalTag = document.getElementById('modal-tag');
  const modalTitle = document.getElementById('modal-title');
  const modalLoc = document.getElementById('modal-loc');
  const modalSpecArea = document.getElementById('modal-spec-area');
  const modalSpecTime = document.getElementById('modal-spec-time');
  const modalSpecStyle = document.getElementById('modal-spec-style');
  const modalSpecStatus = document.getElementById('modal-spec-status');
  const modalDescText = document.getElementById('modal-desc-text');

  // Database of project details
  const projectsData = {
    // Current Projects
    curr1: {
      tag: 'Residential Architecture',
      title: 'The Sapphire Residence',
      loc: 'East Coast Road, Chennai',
      area: '5,800 Sq. Ft.',
      time: 'In Progress (Month 9)',
      style: 'Tropical Minimalist',
      status: 'Structural Fabrication',
      desc: 'An oceanfront luxury residence blending raw board-marked concrete structures with local teak wood ceilings. It features custom double-height glass framing, smart solar-responsive screens, and a central breeze-way connecting all bedrooms to a lap pool facing the Bay of Bengal.',
      img: 'images/project_curr_1.png'
    },
    curr2: {
      tag: 'Luxury Interior Design',
      title: 'Lumina Duplex Penthouse',
      loc: 'OMR Tech Corridor, Chennai',
      area: '4,200 Sq. Ft.',
      time: 'In Progress (Month 4)',
      style: 'Neoclassical Gold',
      status: 'Woodwork & Plumbing',
      desc: 'This project is a bespoke redesign of a tech executive penthouse. Featuring integrated magnetic linear ceiling lighting tracks, customized marble veneer feature walls, hidden pantry cabinets, and custom gold plumbing trims, it brings a luxurious boutique feel to high-rise urban living.',
      img: 'images/project_curr_2.png'
    },
    curr3: {
      tag: 'Commercial Hub',
      title: 'Apex Corporate Plaza',
      loc: 'Indiranagar, Bangalore',
      area: '18,500 Sq. Ft.',
      time: 'In Progress (Month 2)',
      style: 'Industrial High-Tech',
      status: 'Foundation Works',
      desc: 'A structural design-build project for a co-working workspace. The architectural layout integrates internal floating pathways, natural gardens under a giant atrium skylight, and open steel girders. Designed to comply with green building IGBC certification metrics.',
      img: 'images/project_curr_3.png'
    },
    curr4: {
      tag: 'Residential Development',
      title: 'Zircon Luxury Enclave',
      loc: 'Anna Nagar, Chennai',
      area: '8,500 Sq. Ft.',
      time: 'In Progress (Month 11)',
      style: 'Contemporary Minimalist',
      status: 'Finishing Phase',
      desc: 'A premium architectural duplex apartments block housing custom configurations. The structure uses post-tensioned slabs for large column-free interior designs, and finishes include large-format Italian marbles, textured gold facade panels, and perimeter sensor lighting.',
      img: 'images/project_curr_4.png'
    },
    
    // Finished Projects
    fin1: {
      tag: 'Residential Architecture',
      title: 'The Imperial Villa',
      loc: 'Besant Nagar, Chennai',
      area: '6,500 Sq. Ft.',
      time: 'Completed 2025',
      style: 'Contemporary Luxury',
      status: 'Delivered',
      desc: 'Delivered as a turnkey construction, this villa highlights grand structural layouts. The building merges two rectangular volumes separated by a water-flowing central courtyard. The architectural facade is built with local basalt stone walls offset by gold brass structural columns.',
      img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
    },
    fin2: {
      tag: 'Bespoke Interiors',
      title: 'Emerald Culinary Kitchen',
      loc: 'Jubilee Hills, Hyderabad',
      area: '600 Sq. Ft. (Zone)',
      time: 'Completed 2025',
      style: 'Neo-Classical Accent',
      status: 'Delivered',
      desc: 'A luxury kitchen interior showcase featuring integrated custom modular cupboards, custom gold leaf handles, and a statement island table finished in Calacatta Gold marble. High-end appliance bays are hidden behind touch-sensitive veneer boards.',
      img: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=800&q=80'
    },
    fin3: {
      tag: 'Luxury Interior Design',
      title: 'Zenith Master Bedroom',
      loc: 'Koregaon Park, Pune',
      area: '850 Sq. Ft.',
      time: 'Completed 2024',
      style: 'Warm Amber Lounge',
      status: 'Delivered',
      desc: 'A master bedroom redesign focusing on sleep health. The walls feature acoustically insulated fabric panels, dimmable LED lines running along a curved tray ceiling, gold metal partition screens, and custom-made bedside side-tables in walnut root veneer.',
      img: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=800&q=80'
    },
    fin4: {
      tag: 'Commercial Architecture',
      title: 'Infinity Corporate Lobby',
      loc: 'Whitefield, Bangalore',
      area: '12,000 Sq. Ft.',
      time: 'Completed 2024',
      style: 'Grand Double-Height Glass',
      status: 'Delivered',
      desc: 'The corporate entrance lobby features a double-height structural glass wall facing the highway. Interiors showcase floating white plaster ceilings with suspended gold sculptures, a receptionist desk carved from a single block of quartzite stone, and structural metal wall columns.',
      img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80'
    }
  };

  // Open Modal triggers
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', function(e) {
      // Don't open if clicked button is an internal link or action
      // But we want the whole card to be interactive, so triggers on card click
      const projectId = this.getAttribute('data-project');
      const data = projectsData[projectId];
      
      if (data) {
        modalMainImg.src = data.img;
        modalTag.innerText = data.tag;
        modalTitle.innerText = data.title;
        modalLoc.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${data.loc}`;
        modalSpecArea.innerText = data.area;
        modalSpecTime.innerText = data.time;
        modalSpecStyle.innerText = data.style;
        modalSpecStatus.innerText = data.status;
        modalDescText.innerText = data.desc;

        modal.classList.add('active');
        document.body.classList.add('no-scroll');
      }
    });
  });

  // Close Modal
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  function closeModal() {
    modal.classList.remove('active');
    document.body.classList.remove('no-scroll');
  }

  // ==========================================================================
  // 10. TESTIMONIALS SLIDER AUTO-PLAY
  // ==========================================================================
  const slides = document.querySelectorAll('.testimonial-slide');
  const dots = document.querySelectorAll('.test-dots .dot');
  let currentSlide = 0;
  let slideTimer;

  function showSlide(index) {
    slides.forEach(s => s.classList.remove('active'));
    dots.forEach(d => d.classList.remove('active'));
    
    slides[index].classList.add('active');
    dots[index].classList.add('active');
    currentSlide = index;
  }

  function nextSlide() {
    let next = currentSlide + 1;
    if (next >= slides.length) next = 0;
    showSlide(next);
  }

  function startSlideShow() {
    slideTimer = setInterval(nextSlide, 7000);
  }

  function resetSlideShow() {
    clearInterval(slideTimer);
    startSlideShow();
  }

  dots.forEach(dot => {
    dot.addEventListener('click', function() {
      const target = parseInt(this.getAttribute('data-slide'));
      showSlide(target);
      resetSlideShow();
    });
  });

  // Start autoplay
  if (slides.length > 0) {
    startSlideShow();
  }

  // ==========================================================================
  // 11. FORM SUBMISSION VALIDATION & SUCCESS FEEDBACK (Toast)
  // ==========================================================================
  const form = document.getElementById('project-inquiry-form');
  const toast = document.getElementById('toast-notification');
  const toastTitle = document.getElementById('toast-title');
  const toastBody = document.getElementById('toast-body');

  if (form) {
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const name = document.getElementById('form-name').value;
      const phone = document.getElementById('form-phone').value;
      
      // Simple phone verification (10 digits)
      const phoneRegex = /^\d{10}$/;
      if (!phoneRegex.test(phone.replace(/[\s-()]/g, ''))) {
        alert('Please enter a valid 10-digit mobile number.');
        return;
      }
      
      // Simulate form submission
      const submitBtn = this.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerText;
      submitBtn.innerText = 'Submitting Request...';
      submitBtn.disabled = true;
      
      setTimeout(() => {
        // Reset button
        submitBtn.innerText = originalText;
        submitBtn.disabled = false;
        
        // Show success toast
        showToast('Enquiry Received!', `Thank you ${name}. Our design team will contact you within 24 hours.`);
        
        // Reset form
        form.reset();
      }, 1500);
    });
  }

  function showToast(title, message) {
    toastTitle.innerText = title;
    toastBody.innerText = message;
    
    toast.classList.add('active');
    
    // Hide toast after 5 seconds
    setTimeout(() => {
      toast.classList.remove('active');
    }, 5000);
  }

  // ==========================================================================
  // 12. HERO TYPEWRITER EFFECT
  // ==========================================================================
  const typedWord = document.querySelector('.typed-word');
  const words = ['LIFESTYLES', 'LEGACIES', 'DREAMS', 'FUTURES', 'LANDMARKS'];
  let wordIdx = 0;
  let charIdx = 0;
  let isDeleting = false;
  let typeSpeed = 120;

  function typeEffect() {
    const current = words[wordIdx];

    if (isDeleting) {
      typedWord.textContent = current.substring(0, charIdx - 1);
      charIdx--;
      typeSpeed = 60;
    } else {
      typedWord.textContent = current.substring(0, charIdx + 1);
      charIdx++;
      typeSpeed = 120;
    }

    if (!isDeleting && charIdx === current.length) {
      // Pause at end of word
      typeSpeed = 2000;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      wordIdx = (wordIdx + 1) % words.length;
      typeSpeed = 400;
    }

    setTimeout(typeEffect, typeSpeed);
  }

  // Start typewriter after preloader
  setTimeout(typeEffect, 1500);

  // ==========================================================================
  // 13. SCROLL REVEAL (IntersectionObserver)
  // ==========================================================================
  const revealElements = document.querySelectorAll('[data-reveal]');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -60px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // ==========================================================================
  // 14. BACK TO TOP BUTTON WITH SCROLL PROGRESS RING
  // ==========================================================================
  const backToTop = document.getElementById('back-to-top');
  const progressRingFill = document.querySelector('.progress-ring-fill');
  const circumference = 2 * Math.PI * 20; // radius=20

  window.addEventListener('scroll', updateScrollProgress);

  function updateScrollProgress() {
    const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollTop = window.scrollY;
    const progress = scrollTop / scrollHeight;
    const offset = circumference - (progress * circumference);

    if (progressRingFill) {
      progressRingFill.style.strokeDashoffset = offset;
    }

    // Show/hide button
    if (scrollTop > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  }

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ==========================================================================
  // 15. 3D TILT EFFECT ON PROJECT CARDS
  // ==========================================================================
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -5; // Max 5deg
      const rotateY = ((x - centerX) / centerX) * 5;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });

  // ==========================================================================
  // 16. IMAGE SHIMMER LOAD DETECTION
  // ==========================================================================
  document.querySelectorAll('.project-img').forEach(img => {
    const container = img.closest('.project-img-container');
    
    if (img.complete && img.naturalWidth > 0) {
      container.classList.add('loaded');
    } else {
      img.addEventListener('load', () => {
        container.classList.add('loaded');
      });
      img.addEventListener('error', () => {
        container.classList.add('loaded'); // Remove shimmer even on error
      });
    }
  });

  // ==========================================================================
  // 17. HERO PARALLAX EFFECT
  // ==========================================================================
  const heroBg = document.querySelector('.hero-bg-img');

  window.addEventListener('scroll', () => {
    if (heroBg && window.scrollY < window.innerHeight) {
      const speed = 0.4;
      heroBg.style.transform = `scale(1.05) translateY(${window.scrollY * speed}px)`;
    }
  });

});
