/* ==========================================================================
   The Little Secret — Interactive Fairytale Songbook Logic
   ========================================================================== */

const chapters = [
  {
    en: "A Forgotten Magical Love Story",
    fa: "آغاز یک قصه جادویی",
    ordinal: "اول",
    image: "01.jpg",
    envelope: "assets/images/envelopes/envelope-01.jpg",
    audio: "assets/audio/01.mp3"
  },
  {
    en: "The Secret Miniature Garden",
    fa: "باغ مینیاتوری اسرارآمیز",
    ordinal: "دوم",
    image: "02.jpg",
    envelope: "assets/images/envelopes/envelope-02.jpg",
    audio: "assets/audio/02.mp3"
  },
  {
    en: "The Sunrise in Her Eyes",
    fa: "طلوعی در چشم‌های او",
    ordinal: "سوم",
    image: "03.jpg",
    envelope: "assets/images/envelopes/envelope-03.jpg",
    audio: "assets/audio/03.mp3"
  },
  {
    en: "The Secret Library",
    fa: "کتابخانه اسرارآمیز",
    ordinal: "چهارم",
    image: "04.jpg",
    envelope: "assets/images/envelopes/envelope-04.jpg",
    audio: "assets/audio/04.mp3"
  },
  {
    en: "A Waltz Through Time",
    fa: "والسی در گذر زمان",
    ordinal: "پنجم",
    image: "05.jpg",
    envelope: "assets/images/envelopes/envelope-05.jpg",
    audio: "assets/audio/05.mp3"
  },
  {
    en: "The Demons We Learn to Love",
    fa: "شیاطینی که دوست‌داشتنشان را می‌آموزیم",
    ordinal: "ششم",
    image: "06.jpg",
    envelope: "assets/images/envelopes/envelope-06.jpg",
    audio: "assets/audio/06.mp3"
  },
  {
    en: "The Cat and the Moon",
    fa: "گربه و ماه",
    ordinal: "هفتم",
    image: "07.jpg",
    envelope: "assets/images/envelopes/envelope-07.jpg",
    audio: "assets/audio/07.mp3"
  },
  {
    en: "When the Rain Lets You Cry",
    fa: "وقتی باران اجازه گریه می‌دهد",
    ordinal: "هشتم",
    image: "08.jpg",
    envelope: "assets/images/envelopes/envelope-08.jpg",
    audio: "assets/audio/08.mp3"
  },
  {
    en: "The Last Page Was You",
    fa: "آخرین صفحه، تو بودی",
    ordinal: "نهم",
    image: "09.jpg",
    envelope: "assets/images/envelopes/envelope-09.jpg",
    audio: "assets/audio/09.mp3"
  }
];

const screens = ["intro", "letter", "library", "ending"];
const faDigits = (n) => String(n).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);
const pad2 = (n) => String(n).padStart(2, "0");
const formatTime = (s) => {
  if (!isFinite(s) || s < 0) return "۰:۰۰";
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${faDigits(m)}:${faDigits(pad2(r))}`;
};
const imageUrl = (filename) => encodeURI(`assets/images/${filename}`);

// State
let activeScreen = "intro";
let currentPage = 0; // 0..8
let loadedTrack = -1; // track currently loaded in <audio>
const unlocked = new Set(); // All 9 chapters start sealed with their own custom envelope
let lastVolume = 0.85;
let isOpeningEnvelope = false;
let turnTimer = null;

// Elements
const audio = document.getElementById("audio");
const brandHome = document.getElementById("brandHome");
const soundToggle = document.getElementById("soundToggle");
const soundIcon = document.getElementById("soundIcon");
const soundLabel = document.getElementById("soundLabel");

const envelopeStage = document.getElementById("envelopeStage");
const openLetterBtn = document.getElementById("openLetter");
const enterBookBtn = document.getElementById("enterBook");
const lastPageBtn = document.getElementById("lastPage");
const backToLibraryBtn = document.getElementById("backToLibrary");
const restartBtn = document.getElementById("restart");

const bookPage = document.getElementById("bookPage");
const pageChapterBadge = document.getElementById("pageChapterBadge");
const pageRoman = document.getElementById("pageRoman");
const chapterArt = document.getElementById("chapterArt");
const chapterCoverImg = document.getElementById("chapterCoverImg");
const chapterEnvelopeImg = document.getElementById("chapterEnvelopeImg");
const chapterSealNum = document.getElementById("chapterSealNum");
const veilTitle = document.getElementById("veilTitle");
const unsealChapterBtn = document.getElementById("unsealChapterBtn");
const artTrackTitle = document.getElementById("artTrackTitle");
const artCaption = document.getElementById("artCaption");

const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const pageIndicator = document.getElementById("pageIndicator");
const unlockedCount = document.getElementById("unlockedCount");
const chapterList = document.getElementById("chapterList");

const playingDot = document.getElementById("playingDot");
const playerStatusText = document.getElementById("playerStatusText");
const trackTitle = document.getElementById("trackTitle");
const retryAudioBtn = document.getElementById("retryAudioBtn");
const prevTrackBtn = document.getElementById("prevTrack");
const playPauseBtn = document.getElementById("playPause");
const nextTrackBtn = document.getElementById("nextTrack");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const seekInput = document.getElementById("seek");
const playerMuteBtn = document.getElementById("playerMuteBtn");
const volumeSlider = document.getElementById("volumeSlider");

// Initialize audio volume
audio.volume = lastVolume;
volumeSlider.value = String(lastVolume);

// Screen navigation
function showScreen(id) {
  activeScreen = id;
  screens.forEach((s) => {
    const el = document.getElementById(s);
    if (el) el.classList.toggle("active", s === id);
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openIntroEnvelope() {
  if (isOpeningEnvelope) return;
  isOpeningEnvelope = true;
  envelopeStage.classList.add("is-opening");
  setTimeout(() => {
    showScreen("letter");
    envelopeStage.classList.remove("is-opening");
    isOpeningEnvelope = false;
  }, 460);
}

brandHome.addEventListener("click", (e) => {
  e.preventDefault();
  showScreen("intro");
});

envelopeStage.addEventListener("click", openIntroEnvelope);
envelopeStage.addEventListener("keydown", (e) => {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    openIntroEnvelope();
  }
});
openLetterBtn.addEventListener("click", openIntroEnvelope);

enterBookBtn.addEventListener("click", () => {
  showScreen("library");
  renderPage(currentPage, { animate: false });
});

lastPageBtn.addEventListener("click", () => showScreen("ending"));
backToLibraryBtn.addEventListener("click", () => showScreen("library"));
restartBtn.addEventListener("click", () => {
  audio.pause();
  audio.currentTime = 0;
  updatePlaybackUI();
  showScreen("intro");
});

// Build chapter list
function buildChapterList() {
  chapterList.innerHTML = "";
  chapters.forEach((c, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chapter";
    btn.setAttribute("role", "listitem");
    btn.dataset.index = String(i);
    btn.innerHTML = `
      <span class="chapter-num">${pad2(i + 1)}</span>
      <span class="chapter-copy">
        <strong>${c.en}</strong>
        <small>${c.fa}</small>
      </span>
      <span class="chapter-state" aria-hidden="true"></span>
    `;
    btn.addEventListener("click", () => {
      const shouldAutoPlay = unlocked.has(i);
      goToPage(i, { playIfUnlocked: shouldAutoPlay });
    });
    chapterList.appendChild(btn);
  });
}

function updateChapterListUI() {
  const buttons = chapterList.querySelectorAll(".chapter");
  buttons.forEach((btn, i) => {
    const isUnlocked = unlocked.has(i);
    const isSelected = i === currentPage;
    const isPlaying = i === loadedTrack && !audio.paused;

    btn.classList.toggle("selected", isSelected);
    btn.classList.toggle("is-sealed-item", !isUnlocked);
    btn.classList.toggle("is-playing", isPlaying);

    const stateEl = btn.querySelector(".chapter-state");
    if (!isUnlocked) {
      stateEl.textContent = "✉";
      stateEl.title = "پاکت مهر شده";
    } else if (isPlaying) {
      stateEl.textContent = "♫";
      stateEl.title = "در حال پخش";
    } else {
      stateEl.textContent = "✦";
      stateEl.title = "گشوده شده";
    }
  });

  unlockedCount.textContent = `${faDigits(unlocked.size)} از ${faDigits(chapters.length)} پاکت گشوده شده`;
}

// Render storybook page
function renderPage(index, { animate = true } = {}) {
  currentPage = Math.max(0, Math.min(chapters.length - 1, index));
  const chapter = chapters[currentPage];
  const isUnlocked = unlocked.has(currentPage);

  const applyContent = () => {
    pageChapterBadge.textContent = `فصل ${chapter.ordinal}`;
    pageRoman.textContent = `CHAPTER ${pad2(currentPage + 1)} / ${pad2(chapters.length)}`;

    chapterCoverImg.src = imageUrl(chapter.image);
    chapterCoverImg.alt = `کاور فصل ${chapter.ordinal}: ${chapter.fa}`;

    if (chapterEnvelopeImg) {
      chapterEnvelopeImg.src = chapter.envelope;
      chapterEnvelopeImg.alt = `پاکت مهروموم‌شده فصل ${chapter.ordinal}`;
    }

    chapterSealNum.textContent = pad2(currentPage + 1);
    veilTitle.textContent = `پاکت فصل ${chapter.ordinal}`;
    chapterArt.classList.toggle("is-sealed", !isUnlocked);

    artTrackTitle.textContent = isUnlocked ? chapter.en : "پاکت مهروموم‌شده";
    artCaption.textContent = isUnlocked
      ? `فصل ${faDigits(currentPage + 1)} · ${chapter.fa}`
      : `فصل ${faDigits(currentPage + 1)} · برای نمایش تصویر و پخش، مهر را باز کن`;

    pageIndicator.textContent = `برگ ${faDigits(currentPage + 1)} از ${faDigits(chapters.length)}`;
    prevPageBtn.disabled = currentPage === 0;
    nextPageBtn.disabled = currentPage === chapters.length - 1;

    updateChapterListUI();
  };

  if (animate) {
    clearTimeout(turnTimer);
    bookPage.classList.add("is-turning");
    turnTimer = setTimeout(() => {
      applyContent();
      bookPage.classList.remove("is-turning");
    }, 170);
  } else {
    applyContent();
  }
}

function goToPage(index, { playIfUnlocked = false } = {}) {
  const clamped = Math.max(0, Math.min(chapters.length - 1, index));
  renderPage(clamped, { animate: clamped !== currentPage });
  if (playIfUnlocked && unlocked.has(clamped)) {
    loadTrack(clamped, true);
  }
}

prevPageBtn.addEventListener("click", () => goToPage(currentPage - 1));
nextPageBtn.addEventListener("click", () => goToPage(currentPage + 1));

unsealChapterBtn.addEventListener("click", () => {
  unlocked.add(currentPage);
  renderPage(currentPage, { animate: false });
  loadTrack(currentPage, true);
});

// Keyboard page navigation inside library
document.addEventListener("keydown", (e) => {
  if (activeScreen !== "library") return;
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.key === "ArrowLeft") {
    goToPage(currentPage + 1);
  } else if (e.key === "ArrowRight") {
    goToPage(currentPage - 1);
  }
});

// Audio player logic
function setPlayerStatus(text, { playing = false, error = false } = {}) {
  playerStatusText.textContent = text;
  playingDot.classList.toggle("is-playing", playing);
  playingDot.classList.toggle("is-error", error);
  retryAudioBtn.hidden = !error;
}

function updatePlaybackUI() {
  const playing = !audio.paused && !audio.ended;
  playPauseBtn.textContent = playing ? "Ⅱ" : "▶";
  playPauseBtn.setAttribute("aria-label", playing ? "توقف پخش" : "پخش موسیقی");
  if (playing) {
    setPlayerStatus(`در حال پخش · فصل ${faDigits(loadedTrack + 1)}`, { playing: true });
  } else if (retryAudioBtn.hidden) {
    setPlayerStatus(loadedTrack >= 0 ? `آماده · فصل ${faDigits(loadedTrack + 1)}` : "آماده پخش");
  }
  updateChapterListUI();
}

function loadTrack(index, autoplay = false) {
  const clamped = ((index % chapters.length) + chapters.length) % chapters.length;
  const chapter = chapters[clamped];

  // Auto-unlock when played directly via player controls / auto-advance
  unlocked.add(clamped);

  const isSameTrack = loadedTrack === clamped && audio.src.endsWith(chapter.audio);
  loadedTrack = clamped;
  trackTitle.textContent = chapter.en;
  retryAudioBtn.hidden = true;

  if (!isSameTrack) {
    audio.src = chapter.audio;
    currentTimeEl.textContent = "۰:۰۰";
    durationEl.textContent = "۰:۰۰";
    seekInput.value = "0";
  }

  renderPage(clamped, { animate: currentPage !== clamped });

  if (autoplay) {
    setPlayerStatus(`در حال بارگذاری · فصل ${faDigits(clamped + 1)}`);
    audio.play()
      .then(() => {
        updatePlaybackUI();
      })
      .catch(() => {
        // Browser may block autoplay before gesture or file issue
        setPlayerStatus("برای پخش، دکمه پخش را بزن", { playing: false, error: false });
        playPauseBtn.textContent = "▶";
      });
  } else {
    updatePlaybackUI();
  }
}

playPauseBtn.addEventListener("click", () => {
  if (loadedTrack < 0) {
    loadTrack(currentPage, true);
    return;
  }
  // If user navigated to an unlocked page, offer playing current page
  if (audio.paused) {
    if (unlocked.has(currentPage) && loadedTrack !== currentPage) {
      loadTrack(currentPage, true);
      return;
    }
    audio.play()
      .then(() => updatePlaybackUI())
      .catch(() => setPlayerStatus("پخش صدا ناموفق بود", { error: true }));
  } else {
    audio.pause();
    updatePlaybackUI();
  }
});

prevTrackBtn.addEventListener("click", () => {
  const target = loadedTrack <= 0 ? 0 : loadedTrack - 1;
  loadTrack(target, true);
});

nextTrackBtn.addEventListener("click", () => {
  const target = loadedTrack < 0 ? 0 : (loadedTrack + 1) % chapters.length;
  loadTrack(target, true);
});

retryAudioBtn.addEventListener("click", () => {
  const target = loadedTrack >= 0 ? loadedTrack : currentPage;
  audio.load();
  loadTrack(target, true);
});

audio.addEventListener("timeupdate", () => {
  currentTimeEl.textContent = formatTime(audio.currentTime);
  durationEl.textContent = formatTime(audio.duration);
  if (isFinite(audio.duration) && audio.duration > 0) {
    seekInput.value = String((audio.currentTime / audio.duration) * 100);
  }
});

audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("play", updatePlaybackUI);
audio.addEventListener("pause", updatePlaybackUI);

audio.addEventListener("error", () => {
  setPlayerStatus("خطا در بارگذاری فایل صوتی", { error: true });
  playPauseBtn.textContent = "▶";
  updateChapterListUI();
});

audio.addEventListener("ended", () => {
  if (loadedTrack < chapters.length - 1) {
    loadTrack(loadedTrack + 1, true);
  } else {
    updatePlaybackUI();
    showScreen("ending");
  }
});

seekInput.addEventListener("input", (e) => {
  if (isFinite(audio.duration) && audio.duration > 0) {
    audio.currentTime = (Number(e.target.value) / 100) * audio.duration;
  }
});

// Synchronized Mute & Volume Controls
function syncMuteUI() {
  const muted = audio.muted || audio.volume === 0;
  soundToggle.classList.toggle("muted", muted);
  soundToggle.setAttribute("aria-pressed", String(muted));
  soundIcon.textContent = muted ? "♪" : "♫";
  soundLabel.textContent = muted ? "صدا خاموش" : "صدا روشن";
  playerMuteBtn.textContent = muted ? "🔇" : audio.volume < 0.45 ? "🔉" : "🔊";
}

function toggleMute() {
  if (audio.muted || audio.volume === 0) {
    audio.muted = false;
    audio.volume = lastVolume > 0 ? lastVolume : 0.85;
    volumeSlider.value = String(audio.volume);
  } else {
    lastVolume = audio.volume;
    audio.muted = true;
  }
  syncMuteUI();
}

soundToggle.addEventListener("click", toggleMute);
playerMuteBtn.addEventListener("click", toggleMute);

volumeSlider.addEventListener("input", (e) => {
  const val = Number(e.target.value);
  audio.volume = val;
  audio.muted = val === 0;
  if (val > 0) lastVolume = val;
  syncMuteUI();
});

// Initial render
buildChapterList();
renderPage(0, { animate: false });
syncMuteUI();
updatePlaybackUI();

// Passcode Lock Gate
(function initPasscodeGate() {
  const PASSCODE = "230979";
  const STORAGE_KEY = "the_little_secret_unlocked";
  const lockGate = document.getElementById("lockGate");
  const lockCard = document.getElementById("lockCard");
  const lockForm = document.getElementById("lockForm");
  const lockInput = document.getElementById("lockInput");
  const lockError = document.getElementById("lockError");

  if (!lockGate || !lockForm || !lockInput) return;

  const normalizeDigits = (val) =>
    String(val)
      .trim()
      .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
      .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));

  const unlock = (instant = false) => {
    document.body.classList.remove("is-locked");
    lockGate.classList.add("is-unlocked");
    try {
      sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    if (instant) {
      lockGate.style.display = "none";
    } else {
      setTimeout(() => {
        lockGate.style.display = "none";
      }, 680);
    }
  };

  try {
    if (sessionStorage.getItem(STORAGE_KEY) === "1") {
      unlock(true);
      return;
    }
  } catch {}

  document.body.classList.add("is-locked");

  lockForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const entered = normalizeDigits(lockInput.value);
    if (entered === PASSCODE) {
      lockError.textContent = "";
      unlock(false);
    } else {
      lockError.textContent = "رمز اشتباه بود... دوباره امتحان کن ✦";
      lockInput.value = "";
      lockInput.focus();
      lockCard.classList.remove("is-shaking");
      void lockCard.offsetWidth;
      lockCard.classList.add("is-shaking");
    }
  });
})();
