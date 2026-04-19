(function () {
  var overlay;
  var overlayImage;
  var overlayPrev;
  var overlayNext;
  var overlayClose;
  var overlayCounter;
  var activeItems = [];
  var activeIndex = -1;

  function getImageUrl(anchor) {
    var image = anchor.querySelector('img');
    if (!image) return '';

    return (
      image.getAttribute('data-lazy-image') ||
      image.getAttribute('data-src') ||
      image.currentSrc ||
      image.src ||
      ''
    );
  }

  function getGalleryRoot(anchor) {
    return anchor.closest('[data-block-id]') || anchor.closest('.images-block') || document.body;
  }

  function getGalleryItems(anchor) {
    var root = getGalleryRoot(anchor);
    var anchors = Array.prototype.slice.call(
      root.querySelectorAll('a.js-launch-full-screen-gallery')
    );

    return anchors
      .map(function (item, index) {
        var sequence = parseInt(item.getAttribute('data-gallery-item-sequence') || '', 10);
        return {
          anchor: item,
          imageUrl: getImageUrl(item),
          order: Number.isNaN(sequence) ? index + 1 : sequence
        };
      })
      .filter(function (item) {
        return !!item.imageUrl;
      })
      .sort(function (left, right) {
        return left.order - right.order;
      });
  }

  function updateCounter() {
    if (!overlayCounter) return;
    if (!activeItems.length || activeIndex < 0) {
      overlayCounter.textContent = '';
      return;
    }

    overlayCounter.textContent = activeIndex + 1 + ' / ' + activeItems.length;
  }

  function updateButtons() {
    var hasItems = activeItems.length > 1;
    if (overlayPrev) overlayPrev.style.display = hasItems ? 'flex' : 'none';
    if (overlayNext) overlayNext.style.display = hasItems ? 'flex' : 'none';
  }

  function showActiveImage() {
    if (!overlay || activeIndex < 0 || activeIndex >= activeItems.length) return;

    overlayImage.src = activeItems[activeIndex].imageUrl;
    updateCounter();
    updateButtons();
  }

  function ensureOverlay() {
    if (overlay) return;

    overlay = document.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = [
      'position:fixed',
      'inset:0',
      'display:none',
      'align-items:center',
      'justify-content:center',
      'padding:24px',
      'background:rgba(0,0,0,0.92)',
      'z-index:2147483647',
      'cursor:zoom-out'
    ].join(';');

    var overlayFrame = document.createElement('div');
    overlayFrame.style.cssText = [
      'position:relative',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'width:100%',
      'height:100%',
      'cursor:default'
    ].join(';');

    overlayImage = document.createElement('img');
    overlayImage.style.cssText = [
      'max-width:100%',
      'max-height:100%',
      'display:block',
      'box-shadow:0 8px 30px rgba(0,0,0,0.45)',
      'cursor:auto'
    ].join(';');

    overlayPrev = document.createElement('button');
    overlayPrev.type = 'button';
    overlayPrev.setAttribute('aria-label', 'Previous image');
    overlayPrev.textContent = '‹';
    overlayPrev.style.cssText = [
      'position:absolute',
      'left:16px',
      'top:50%',
      'transform:translateY(-50%)',
      'width:52px',
      'height:52px',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'border:0',
      'border-radius:999px',
      'background:rgba(0,0,0,0.45)',
      'color:#fff',
      'font-size:36px',
      'line-height:1',
      'cursor:pointer'
    ].join(';');

    overlayNext = document.createElement('button');
    overlayNext.type = 'button';
    overlayNext.setAttribute('aria-label', 'Next image');
    overlayNext.textContent = '›';
    overlayNext.style.cssText = [
      'position:absolute',
      'right:16px',
      'top:50%',
      'transform:translateY(-50%)',
      'width:52px',
      'height:52px',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'border:0',
      'border-radius:999px',
      'background:rgba(0,0,0,0.45)',
      'color:#fff',
      'font-size:36px',
      'line-height:1',
      'cursor:pointer'
    ].join(';');

    overlayClose = document.createElement('button');
    overlayClose.type = 'button';
    overlayClose.setAttribute('aria-label', 'Close gallery');
    overlayClose.textContent = '×';
    overlayClose.style.cssText = [
      'position:absolute',
      'top:16px',
      'right:16px',
      'width:44px',
      'height:44px',
      'display:flex',
      'align-items:center',
      'justify-content:center',
      'border:0',
      'border-radius:999px',
      'background:rgba(0,0,0,0.45)',
      'color:#fff',
      'font-size:32px',
      'line-height:1',
      'cursor:pointer'
    ].join(';');

    overlayCounter = document.createElement('div');
    overlayCounter.style.cssText = [
      'position:absolute',
      'left:16px',
      'top:16px',
      'padding:8px 12px',
      'border-radius:999px',
      'background:rgba(0,0,0,0.45)',
      'color:#fff',
      'font:14px/1.2 Arial,sans-serif'
    ].join(';');

    overlayFrame.addEventListener('click', function (event) {
      event.stopPropagation();
    });

    overlayPrev.addEventListener('click', function (event) {
      event.stopPropagation();
      showPrevious();
    });

    overlayNext.addEventListener('click', function (event) {
      event.stopPropagation();
      showNext();
    });

    overlayClose.addEventListener('click', function (event) {
      event.stopPropagation();
      closeOverlay();
    });

    overlayFrame.appendChild(overlayPrev);
    overlayFrame.appendChild(overlayImage);
    overlayFrame.appendChild(overlayNext);
    overlayFrame.appendChild(overlayClose);
    overlayFrame.appendChild(overlayCounter);
    overlay.appendChild(overlayFrame);
    overlay.addEventListener('click', closeOverlay);
    document.addEventListener('keydown', function (event) {
      if (!overlay || overlay.style.display === 'none') return;
      if (event.key === 'Escape') {
        closeOverlay();
      } else if (event.key === 'ArrowLeft') {
        showPrevious();
      } else if (event.key === 'ArrowRight') {
        showNext();
      }
    });
    document.body.appendChild(overlay);
  }

  function openOverlay(items, index) {
    if (!items || !items.length || index < 0 || index >= items.length) return;

    ensureOverlay();
    activeItems = items;
    activeIndex = index;
    showActiveImage();
    overlay.style.display = 'flex';
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function showPrevious() {
    if (activeItems.length < 2) return;
    activeIndex = (activeIndex - 1 + activeItems.length) % activeItems.length;
    showActiveImage();
  }

  function showNext() {
    if (activeItems.length < 2) return;
    activeIndex = (activeIndex + 1) % activeItems.length;
    showActiveImage();
  }

  function closeOverlay() {
    if (!overlay) return;
    overlay.style.display = 'none';
    overlay.setAttribute('aria-hidden', 'true');
    overlayImage.removeAttribute('src');
    activeItems = [];
    activeIndex = -1;
    updateCounter();
    document.body.style.overflow = '';
  }

  function prepareAnchors() {
    var anchors = document.querySelectorAll('a.js-launch-full-screen-gallery');
    anchors.forEach(function (anchor) {
      var imageUrl = getImageUrl(anchor);
      if (!anchor.getAttribute('href')) {
        anchor.setAttribute('href', imageUrl || '#');
      }
      anchor.setAttribute('target', '_self');
    });
  }

  function onClick(event) {
    var target = event.target;
    if (!target || !target.closest) return;

    var anchor = target.closest('a.js-launch-full-screen-gallery');
    if (!anchor) return;

    var items = getGalleryItems(anchor);
    var index = items.findIndex(function (item) {
      return item.anchor === anchor;
    });

    event.preventDefault();
    if (event.stopImmediatePropagation) event.stopImmediatePropagation();
    event.stopPropagation();

    openOverlay(items, index);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', prepareAnchors, { once: true });
  } else {
    prepareAnchors();
  }

  document.addEventListener('click', onClick, true);
})();
