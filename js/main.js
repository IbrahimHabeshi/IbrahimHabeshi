// Ibrahim Ibrahim: Interactive Portfolio Scripts

(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Header border on scroll
  var header = document.getElementById('site-header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // 2. Active nav link & reveal animations
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav a'));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute('href')); })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          links.forEach(function (a) {
            a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
          });
        }
      });
    }, { rootMargin: '-38% 0px -55% 0px' });
    sections.forEach(function (s) { spy.observe(s); });

    var reveal = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { reveal.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }

  // 3. Portrait & optional initiative media loader
  var portrait = document.getElementById('portrait');
  var portraitImg = portrait && portrait.querySelector('img');
  if (portraitImg) {
    var showPhoto = function () { portrait.classList.add('has-photo'); };
    var hidePhoto = function () { portraitImg.style.display = 'none'; };
    if (portraitImg.complete) {
      (portraitImg.naturalWidth > 0 ? showPhoto : hidePhoto)();
    } else {
      portraitImg.addEventListener('load', showPhoto);
      portraitImg.addEventListener('error', hidePhoto);
    }
  }

  document.querySelectorAll('[data-optional-media]').forEach(function (box) {
    var img = box.querySelector('img');
    if (!img) return;
    if (img.complete && img.naturalWidth > 0) {
      box.classList.add('loaded');
    } else {
      img.addEventListener('load', function () { box.classList.add('loaded'); });
    }
  });

  // 4. Subtle Interactive Hero Background Grid
  var canvas = document.getElementById('ambient-grid');
  if (canvas && !prefersReduced) {
    var ctx = canvas.getContext('2d');
    var mouse = { x: -9999, y: -9999, active: false };
    var width = 0, height = 0, spacing = 36;

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    var heroWrap = canvas.parentElement;
    heroWrap.addEventListener('mousemove', function (e) {
      var rect = heroWrap.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    heroWrap.addEventListener('mouseleave', function () { mouse.active = false; });

    function drawGrid() {
      ctx.clearRect(0, 0, width, height);
      var radius = 170;
      for (var x = spacing / 2; x < width; x += spacing) {
        for (var y = spacing / 2; y < height; y += spacing) {
          var dx = mouse.x - x;
          var dy = mouse.y - y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          var influence = mouse.active && dist < radius ? (1 - dist / radius) : 0;
          var drawX = x - dx * influence * 0.12;
          var drawY = y - dy * influence * 0.12;
          var dotSize = 1 + influence * 1.5;
          var alpha = 0.12 + influence * 0.34;
          ctx.fillStyle = 'rgba(17, 19, 23, ' + alpha.toFixed(3) + ')';
          ctx.beginPath();
          ctx.arc(drawX, drawY, dotSize, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      requestAnimationFrame(drawGrid);
    }
    requestAnimationFrame(drawGrid);
  }

  // 5. Magnetic buttons
  if (!prefersReduced) {
    document.querySelectorAll('.magnetic').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var rect = btn.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = 'translate(' + (x * 0.15).toFixed(1) + 'px, ' + (y * 0.2).toFixed(1) + 'px)';
      });
      btn.addEventListener('mouseleave', function () { btn.style.transform = ''; });
    });
  }

  // 6. Project Category Filter
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var projectItems = Array.prototype.slice.call(document.querySelectorAll('.project-item'));
  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      projectItems.forEach(function (item) {
        var cats = (item.getAttribute('data-category') || '').split(' ');
        item.classList.toggle('hidden', !(filter === 'all' || cats.indexOf(filter) !== -1));
      });
    });
  });

  // 7. Interactive Highlights Stage & Filmstrip
  var filmCards = Array.prototype.slice.call(document.querySelectorAll('.film-card'));
  var stageImg = document.getElementById('stage-img');
  var stageNum = document.getElementById('stage-num');
  var stageCap = document.getElementById('stage-cap');
  var stageCounter = document.getElementById('stage-counter');
  var stageDotsWrap = document.getElementById('stage-dots');
  var activeSlide = 0;

  if (filmCards.length && stageImg) {
    filmCards.forEach(function (_, idx) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'stage-dot' + (idx === 0 ? ' active' : '');
      dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
      dot.addEventListener('click', function () { setSlide(idx); });
      stageDotsWrap.appendChild(dot);
    });
    var dots = Array.prototype.slice.call(stageDotsWrap.querySelectorAll('.stage-dot'));

    function setSlide(idx) {
      activeSlide = (idx + filmCards.length) % filmCards.length;
      var card = filmCards[activeSlide];
      var src = card.getAttribute('data-src');
      var cap = card.getAttribute('data-cap');
      var focus = card.getAttribute('data-focus');
      var numStr = (activeSlide + 1 < 10 ? '0' : '') + (activeSlide + 1);

      stageImg.src = src;
      stageImg.alt = card.querySelector('img').alt;
      stageImg.classList.toggle('top-focus', focus === 'top');
      stageNum.textContent = numStr;
      stageCap.textContent = cap;
      stageCounter.textContent = numStr + ' / 0' + filmCards.length;

      filmCards.forEach(function (c, i) { c.classList.toggle('active', i === activeSlide); });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === activeSlide); });
    }

    filmCards.forEach(function (card, idx) {
      card.addEventListener('click', function () { setSlide(idx); });
    });
  }

  // 8. Full-screen photo inspector
  var dialog = document.getElementById('lightbox');
  var lbImg = document.getElementById('lb-img');
  var lbCap = document.getElementById('lb-cap');
  var stageMediaWrap = document.getElementById('stage-media-wrap');

  function openInspector(idx) {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    activeSlide = (idx + filmCards.length) % filmCards.length;
    var card = filmCards[activeSlide];
    lbImg.src = card.getAttribute('data-src');
    lbImg.alt = card.querySelector('img').alt;
    var numStr = (activeSlide + 1 < 10 ? '0' : '') + (activeSlide + 1);
    lbCap.textContent = numStr + ' — ' + card.getAttribute('data-cap');
    if (!dialog.open) dialog.showModal();
  }

  if (stageMediaWrap && dialog) {
    stageMediaWrap.addEventListener('click', function () { openInspector(activeSlide); });
    document.getElementById('lb-close').addEventListener('click', function () { dialog.close(); });
    document.getElementById('lb-prev').addEventListener('click', function () {
      setSlide(activeSlide - 1);
      openInspector(activeSlide);
    });
    document.getElementById('lb-next').addEventListener('click', function () {
      setSlide(activeSlide + 1);
      openInspector(activeSlide);
    });
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { setSlide(activeSlide - 1); openInspector(activeSlide); }
      if (e.key === 'ArrowRight') { setSlide(activeSlide + 1); openInspector(activeSlide); }
    });
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog) dialog.close();
    });
  }

  // 9. Interactive Inquiry Topic Selector & Email Copy
  var topicPills = Array.prototype.slice.call(document.querySelectorAll('.topic-pill'));
  var composeBtn = document.getElementById('compose-email-btn');
  topicPills.forEach(function (pill) {
    pill.addEventListener('click', function () {
      topicPills.forEach(function (p) { p.classList.remove('active'); });
      pill.classList.add('active');
      var subj = encodeURIComponent(pill.getAttribute('data-subject'));
      var body = pill.getAttribute('data-body');
      if (composeBtn) {
        composeBtn.href = 'mailto:ibrahimi@carleton.edu?subject=' + subj + '&body=' + body;
      }
    });
  });

  var copyBtn = document.getElementById('copy-email');
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email');
      navigator.clipboard.writeText(email).then(function () {
        var original = copyBtn.textContent;
        copyBtn.textContent = 'Copied to clipboard ✓';
        setTimeout(function () { copyBtn.textContent = original; }, 2000);
      });
    });
  }
  // 10. Interactive Inline YouTube Player (Click-to-Play Facade)
  var videoShells = Array.prototype.slice.call(document.querySelectorAll('.video-shell'));
  videoShells.forEach(function (shell) {
    var posterBtn = shell.querySelector('.video-poster');
    if (!posterBtn) return;

    posterBtn.addEventListener('click', function () {
      var videoId = shell.getAttribute('data-video-id');
      var title = shell.getAttribute('data-title') || 'YouTube video player';

      var iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
      iframe.title = title;
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
      iframe.allowFullscreen = true;

      shell.innerHTML = '';
      shell.appendChild(iframe);
    });
  });
})();
