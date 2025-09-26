// ------------- Failsafe Top-20 (om inte definierad någon annanstans) -------------
window.TOP_GENRES = window.TOP_GENRES || [
  { id: "trap",        label: "Trap",        aliases: ["808 Trap","Melodic Trap"] },
  { id: "drill",       label: "Drill",       aliases: ["UK Drill","NY Drill","Chicago Drill"] },
  { id: "afrobeats",   label: "Afrobeats",   aliases: ["Afrobeat","Afro-Fusion"] },
  { id: "amapiano",    label: "Amapiano",    aliases: [] },
  { id: "reggaeton",   label: "Reggaeton",   aliases: ["Latin Trap","Dembow"] },
  { id: "jersey-club", label: "Jersey Club", aliases: [] },
  { id: "phonk",       label: "Phonk",       aliases: ["Memphis"] },
  { id: "lofi",        label: "Lo-Fi",       aliases: ["Chillhop","Study Beats"] },
  { id: "rnb",         label: "R&B",         aliases: ["Neo-Soul"] },
  { id: "pop-rap",     label: "Pop Rap",     aliases: [] },
  { id: "boom-bap",    label: "Boom Bap",    aliases: ["Golden Era","90s Hip-Hop"] },
  { id: "old-school",  label: "Old School",  aliases: [] },
  { id: "jazz-rap",    label: "Jazz Rap",    aliases: ["Jazz Hop"] },
  { id: "soulful",     label: "Soulful",     aliases: ["Sampled"] },
  { id: "dancehall",   label: "Dancehall",   aliases: [] },
  { id: "uk-garage",   label: "UK Garage",   aliases: ["UKG"] },
  { id: "house",       label: "House",       aliases: ["Deep House"] },
  { id: "grime",       label: "Grime",       aliases: ["140"] },
  { id: "dnb",         label: "Drum & Bass", aliases: ["DnB"] },
  { id: "future-bass", label: "Future Bass", aliases: [] },
];

// ------------- Init (kraschsäker) -------------
(function initGenreCarouselSafe() {
  try {
    const vp = document.getElementById('genreViewport');
    const track = document.getElementById('genreTrack');
    const btnPrev = document.getElementById('genrePrev');
    const btnNext = document.getElementById('genreNext');
    const genreStatus = document.getElementById('genreStatus');

    // Om markup saknas: avbryt tyst – låt resten av appen köra
    if (!vp || !track || !btnPrev || !btnNext || !genreStatus) return;

    const GENRES = window.TOP_GENRES.slice(); // kopia
    let start = 0;
    let visibleCount = 1;
    let activeGenreId = null;

    function renderChips() {
      track.innerHTML = GENRES.map(g => `
        <li class="flex-none">
          <button class="pill whitespace-nowrap"
            data-genre-id="${g.id}"
            data-active="${activeGenreId===g.id?'true':'false'}"
            aria-pressed="${activeGenreId===g.id?'true':'false'}">
            ${g.label}
          </button>
        </li>`).join('');
    }

    function measure() {
      // räkna hur många som ryms i viewporten
      const items = [...track.children];
      if (!items.length) return;
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16;
      const vw = vp.clientWidth;
      let used = 0, count = 0;
      for (const li of items) {
        const w = li.offsetWidth;
        if (count && used + gap + w > vw) break;
        used += (count ? gap : 0) + w;
        count++;
      }
      visibleCount = Math.max(1, count);
      clampStart();
      updateArrows();
      applyTranslate();
    }

    function sumWidthUntil(index) {
      const items = [...track.children];
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 16;
      let sum = 0;
      for (let i = 0; i < index; i++) sum += items[i].offsetWidth + (i ? gap : 0);
      return sum;
    }

    function applyTranslate() {
      const x = sumWidthUntil(start);
      track.style.transform = `translateX(-${Math.round(x)}px)`;
    }

    function clampStart() {
      start = Math.min(start, Math.max(0, GENRES.length - visibleCount));
    }

    function updateArrows() {
      btnPrev.hidden = btnPrev.disabled = (start === 0);
      btnNext.hidden = btnNext.disabled = (start + visibleCount >= GENRES.length);
    }

    function next() { 
      if (start + visibleCount < GENRES.length) { 
        start++; 
        applyTranslate(); 
        updateArrows(); 
      } 
    }

    function prev() { 
      if (start > 0) { 
        start--; 
        applyTranslate(); 
        updateArrows(); 
      } 
    }

    function onClickTrack(e) {
      const b = e.target.closest('[data-genre-id]'); 
      if (!b) return;
      const id = b.dataset.genreId;
      activeGenreId = (activeGenreId === id) ? null : id;
      track.querySelectorAll('[data-genre-id]').forEach(x=>{
        const on = x.dataset.genreId === activeGenreId;
        x.dataset.active = on ? 'true':'false';
        x.setAttribute('aria-pressed', on ? 'true':'false');
      });
      window.setActiveGenreFilter?.(activeGenreId);
      window.applyFilters?.();
    }

    function initCarousel() {
      renderChips();
      measure();
      btnNext.addEventListener('click', next);
      btnPrev.addEventListener('click', prev);
      track.addEventListener('click', onClickTrack);
      addEventListener('resize', () => { measure(); });
      // font-load eller layout-skiften
      new ResizeObserver(() => measure()).observe(vp);
      
      // Garantera att vi börjar med full lista (ingen genre vald)
      window.setActiveGenreFilter?.(null);
      window.applyFilters?.();
    }

    initCarousel();
  } catch (err) {
    // Svälj fel så resten av appen inte dör
    console.warn('[genreCarousel] init fel (ignorerat):', err);
  }
})();