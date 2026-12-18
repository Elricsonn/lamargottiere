/* ============================================
   La Margottiere - Shared JavaScript
   ============================================ */

(function() {
  'use strict';

  /* ---- Hamburger Menu Toggle ---- */
  var menuToggle = document.querySelector('.menu-toggle');
  var mainNav = document.querySelector('.main-nav');

  function setMenu(open) {
    menuToggle.classList.toggle('active', open);
    mainNav.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (menuToggle && mainNav) {
    // Le bouton dit aux lecteurs d'écran quel menu il commande et s'il est ouvert
    if (!mainNav.id) mainNav.id = 'menu-principal';
    menuToggle.setAttribute('aria-controls', mainNav.id);
    menuToggle.setAttribute('aria-expanded', 'false');

    menuToggle.addEventListener('click', function() {
      setMenu(!mainNav.classList.contains('open'));
    });

    // Close menu on link click (mobile)
    var navLinks = mainNav.querySelectorAll('a');
    navLinks.forEach(function(link) {
      link.addEventListener('click', function() {
        if (window.innerWidth <= 1024) {
          setMenu(false);
        }
      });
    });
  }

  /* ---- Scroll Animations (IntersectionObserver) ---- */
  var fadeEls = document.querySelectorAll('.fade-in');
  if (fadeEls.length > 0 && 'IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px'
    });
    fadeEls.forEach(function(el) {
      observer.observe(el);
    });
  } else {
    // Fallback: just show them
    fadeEls.forEach(function(el) {
      el.classList.add('visible');
    });
  }

  /* ---- Lightbox with Navigation ---- */
  var lightbox = document.getElementById('lightbox');
  var lightboxImg = document.getElementById('lightbox-img');
  var galleryItems = document.querySelectorAll('.gallery-item');
  var lightboxImages = [];   // { src, alt } de chaque photo de la galerie
  var lightboxIndex = 0;
  var lightboxOpener = null; // la case d'où l'on vient, pour y rendre le focus à la fermeture

  function showLightboxImage() {
    var photo = lightboxImages[lightboxIndex];
    if (!photo || !lightboxImg) return;
    lightboxImg.src = photo.src;
    lightboxImg.alt = photo.alt || 'Photo agrandie';
  }

  function stepLightbox(delta) {
    if (lightboxImages.length === 0) return;
    lightboxIndex = (lightboxIndex + delta + lightboxImages.length) % lightboxImages.length;
    showLightboxImage();
  }

  if (lightbox && galleryItems.length > 0) {
    // Build images array from gallery items
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Photo agrandie');

    galleryItems.forEach(function(item) {
      var img = item.querySelector('img');
      if (!img) return;
      var index = lightboxImages.length;
      lightboxImages.push({ src: img.currentSrc || img.src, alt: img.alt });
      if (item.tagName === 'BUTTON' && !item.getAttribute('aria-label')) {
        item.setAttribute('aria-label', 'Agrandir la photo : ' + img.alt);
      }
      item.addEventListener('click', function() {
        lightboxIndex = index;
        lightboxOpener = item;
        openLightbox();
      });
    });

    // Close button
    var closeBtn = lightbox.querySelector('.lightbox-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        closeLightbox();
      });
    }

    // Prev button
    var prevBtn = lightbox.querySelector('.lightbox-prev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        stepLightbox(-1);
      });
    }

    // Next button
    var nextBtn = lightbox.querySelector('.lightbox-next');
    if (nextBtn) {
      nextBtn.addEventListener('click', function(e) {
        e.stopPropagation();
        stepLightbox(1);
      });
    }

    // Click overlay background to close
    lightbox.addEventListener('click', function(e) {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }

  function openLightbox(src) {
    if (!lightbox || !lightboxImg) return;
    if (typeof src === 'string') {
      lightboxImg.src = src;   // ancien appel direct avec une adresse d'image
    } else {
      showLightboxImage();
    }
    lightbox.style.top = window.scrollY + 'px';
    lightbox.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Le clavier entre dans la visionneuse
    var closeButton = lightbox.querySelector('.lightbox-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    // ... et revient à la photo d'où l'on était parti
    if (lightboxOpener && lightboxOpener.focus) lightboxOpener.focus({ preventScroll: true });
    lightboxOpener = null;
  }

  // Tant que la visionneuse est ouverte, Tab tourne entre ses boutons
  function trapLightboxTab(e) {
    var buttons = lightbox.querySelectorAll('button');
    if (buttons.length === 0) return;
    var first = buttons[0];
    var last = buttons[buttons.length - 1];
    var inside = lightbox.contains(document.activeElement);
    if (e.shiftKey && (!inside || document.activeElement === first)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (!inside || document.activeElement === last)) {
      e.preventDefault();
      first.focus();
    }
  }

  // Make globally available for any inline onclick fallback
  window.openLightbox = openLightbox;
  window.closeLightbox = closeLightbox;

  /* ---- Keyboard Navigation ---- */
  document.addEventListener('keydown', function(e) {
    // Lightbox keyboard nav
    if (lightbox && lightbox.classList.contains('active')) {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        stepLightbox(-1);
      } else if (e.key === 'ArrowRight') {
        stepLightbox(1);
      } else if (e.key === 'Tab') {
        trapLightboxTab(e);
      }
      return;
    }

    // Échap referme le menu du téléphone et rend la main à son bouton
    if (e.key === 'Escape' && mainNav && mainNav.classList.contains('open')) {
      setMenu(false);
      menuToggle.focus();
      return;
    }

    // Slideshow keyboard nav (only when lightbox is not active)
    var track = document.getElementById('slideshow-track');
    if (track) {
      if (e.key === 'ArrowRight' && window.slideNext) window.slideNext();
      if (e.key === 'ArrowLeft' && window.slidePrev) window.slidePrev();
    }
  });

  /* ---- Slideshow with Thumbnails ---- */
  var track = document.getElementById('slideshow-track');
  var thumbsContainer = document.querySelector('.slideshow-thumbs');

  if (track) {
    var current = 0;
    var images = track.querySelectorAll('img');
    var total = images.length;
    var slideTotal = document.getElementById('slide-total');
    var slideCurrent = document.getElementById('slide-current');

    if (slideTotal) slideTotal.textContent = total;

    // Les vignettes sont de vrais boutons (atteignables au clavier) et de petites
    // images : images/chambres/chN/vignettes/n.jpg, à côté des grandes.
    var thumbs = [];
    if (thumbsContainer) {
      images.forEach(function(img, i) {
        var button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', 'Afficher la photo ' + (i + 1) + ' sur ' + total);
        var thumb = document.createElement('img');
        var grande = img.getAttribute('src');
        thumb.src = grande.replace(/\/([^\/]+)$/, '/vignettes/$1');
        thumb.onerror = function() { thumb.onerror = null; thumb.src = grande; };
        thumb.alt = '';
        thumb.width = 144;
        thumb.height = 104;
        button.appendChild(thumb);
        button.addEventListener('click', function() {
          current = i;
          update();
        });
        thumbsContainer.appendChild(button);
        thumbs.push(button);
      });
    }

    // Seule la première photo est chargée d'emblée ; les voisines de la photo
    // affichée le sont à l'avance, pour que le défilement ne montre jamais de vide.
    function preload(i) {
      var img = images[(i + total) % total];
      if (img && img.loading === 'lazy') img.loading = 'eager';
    }

    function update() {
      track.style.transform = 'translateX(-' + (current * 100) + '%)';
      if (slideCurrent) slideCurrent.textContent = current + 1;
      preload(current);
      preload(current + 1);
      preload(current - 1);
      thumbs.forEach(function(t, i) {
        t.classList.toggle('active', i === current);
        if (i === current) {
          t.setAttribute('aria-current', 'true');
        } else {
          t.removeAttribute('aria-current');
        }
      });
    }

    update();

    window.slideNext = function() {
      current = (current + 1) % total;
      update();
    };

    window.slidePrev = function() {
      current = (current - 1 + total) % total;
      update();
    };
  }

  /* ---- Animated Counters ---- */
  var statNumbers = document.querySelectorAll('[data-target]');
  if (statNumbers.length > 0 && 'IntersectionObserver' in window) {
    var counterObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var target = parseInt(el.getAttribute('data-target'), 10);
          var duration = 2000;
          var start = 0;
          var startTime = null;

          function animate(timestamp) {
            if (!startTime) startTime = timestamp;
            var progress = Math.min((timestamp - startTime) / duration, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.floor(eased * target);
            if (progress < 1) {
              requestAnimationFrame(animate);
            } else {
              el.textContent = target;
            }
          }

          requestAnimationFrame(animate);
          counterObserver.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(function(el) {
      counterObserver.observe(el);
    });
  }

  /* ---- Scroll indicator click ---- */
  var scrollIndicator = document.querySelector('.scroll-indicator');
  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', function() {
      var hero = document.querySelector('.hero');
      if (hero) {
        var nextSection = hero.nextElementSibling;
        if (nextSection) {
          nextSection.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  }

})();
