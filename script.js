/* ==========================================================================
   DREAMY PURPLE STORYTELLING DATE APP - 6 SCENES CONTROLLER
   Features: 6-Scene Story Flow, Multi-layer Canvas Sky (Stars & Petals),
   3D Envelope Opening, Viewport-Bounded Dodge Button, Location Picker,
   Dedicated Response Note Page, MockAPI Sync & Date Ticket with Screenshot Tip
   ========================================================================== */

// --- CONFIGURATION ---
const CONFIG = {
  recipientName: "Uyên",
  dateTime: "Cuối tuần này (Thứ Bảy, 05/09) • 18:30",
  defaultNote: "Mong chờ buổi hẹn hò cùng bạn 💜",
  mockApiUrl: "https://6a31097c7bc5e1c612650c3f.mockapi.io/hehe"
};

// State Variables
let currentScene = 1;
let selectedLocations = [];
let userEnteredNote = "";
let dodgeCount = 0;
let lastDodgeTime = 0;
const DODGE_COOLDOWN_MS = 380; // Prevents multi-event burst on PC/Mobile
let isEnvelopeOpened = false;

const dodgeTexts = [
  "Để mình suy nghĩ 🌙",
  "Thật sao? 🥺",
  "Suy nghĩ kỹ chưa? 😭",
  "Năn nỉ đó 👉👈",
  "Nút bé xíu rùi kìa 🤏",
  "Bấm 'Đi chứ!' đi mà 💜"
];

// Initialize on DOM Loaded
document.addEventListener("DOMContentLoaded", () => {
  initApp();
  initStarrySkyCanvas();
  initMusicPlayer();
});

function initApp() {
  // --- SCENE 1: ENVELOPE ---
  const envelopeEl = document.getElementById("envelope");
  const btnOpenEnvelope = document.getElementById("btn-open-envelope");

  function triggerOpenEnvelope() {
    if (!isEnvelopeOpened) {
      isEnvelopeOpened = true;
      envelopeEl.classList.add("open");
      fireVioletPetalsConfetti();
      tryPlayMusic();

      // Smooth zoom transition to Scene 2
      setTimeout(() => {
        goToScene(2);
      }, 1200);
    }
  }

  if (envelopeEl) envelopeEl.addEventListener("click", triggerOpenEnvelope);
  if (btnOpenEnvelope) btnOpenEnvelope.addEventListener("click", triggerOpenEnvelope);

  // --- SCENE 2: THE STORY ---
  const btnToScene3 = document.getElementById("btn-to-scene-3");
  if (btnToScene3) {
    btnToScene3.addEventListener("click", () => {
      goToScene(3);
    });
  }

  // --- SCENE 3: THE QUESTION & VIEWPORT-BOUNDED DODGE BUTTON ---
  const btnAgreeMain = document.getElementById("btn-agree-main");
  const btnDodge = document.getElementById("btn-dodge");

  if (btnAgreeMain) {
    btnAgreeMain.addEventListener("click", () => {
      triggerClimaxEffect();
      goToScene(4);
    });
  }

  if (btnDodge) {
    // Dodge behavior strictly on click or touchstart (NOT on hover)
    btnDodge.addEventListener("touchstart", (e) => handleDodge(e), { passive: false });
    btnDodge.addEventListener("click", (e) => handleDodge(e));
  }

  // --- SCENE 4: DATE LOCATION CARDS (MULTI-SELECT & TOGGLE) ---
  const locationCards = document.querySelectorAll(".location-card");
  const btnToScene5 = document.getElementById("btn-to-scene-5");

  locationCards.forEach(card => {
    card.addEventListener("click", () => {
      // Toggle selected state (select or deselect)
      card.classList.toggle("selected");

      // Recompute selected locations list
      const selectedCards = document.querySelectorAll(".location-card.selected");
      selectedLocations = Array.from(selectedCards).map(c => {
        const locName = c.dataset.location || "";
        const icon = c.dataset.icon || "✨";
        return `${icon} ${locName}`;
      });

      // Enable continue button if at least 1 location is chosen
      if (btnToScene5) {
        btnToScene5.disabled = selectedLocations.length === 0;
      }
    });
  });

  if (btnToScene5) {
    btnToScene5.addEventListener("click", () => {
      fireVioletPetalsConfetti();
      goToScene(5);
    });
  }

  // --- SCENE 5: RESPONSE NOTE PAGE ---
  const btnCreateTicket = document.getElementById("btn-create-ticket");
  const userCustomNote = document.getElementById("user-custom-note");

  if (btnCreateTicket) {
    btnCreateTicket.addEventListener("click", () => {
      const noteVal = userCustomNote ? userCustomNote.value.trim() : "";
      userEnteredNote = noteVal || CONFIG.defaultNote;
      const locationString = selectedLocations.join(", ") || "☕ Cà phê chill";

      const payload = {
        location: locationString,
        note: userEnteredNote
      };

      console.log("Submitting to MockAPI:", payload);

      // Save to MockAPI (sending location and note fields)
      if (CONFIG.mockApiUrl) {
        fetch(CONFIG.mockApiUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        })
          .then(res => res.json())
          .then(data => console.log("MockAPI Saved Successfully:", data))
          .catch(err => console.warn("MockAPI Notice:", err));
      }

      // Populate Ticket Details for Scene 6
      const ticketLocation = document.getElementById("ticket-location");
      if (ticketLocation) {
        ticketLocation.textContent = locationString;
      }

      const ticketTime = document.getElementById("ticket-time");
      if (ticketTime) {
        ticketTime.textContent = CONFIG.dateTime;
      }

      const ticketUserNote = document.getElementById("ticket-user-note");
      if (ticketUserNote) {
        ticketUserNote.textContent = `“${userEnteredNote}”`;
      }

      // Climax confetti & proceed to Scene 6
      fireCelebrationConfetti();
      goToScene(6);
    });
  }

  // --- SCENE 6: DATE TICKET ACTIONS ---
  const btnCopyMsg = document.getElementById("btn-copy-msg");
  if (btnCopyMsg) {
    btnCopyMsg.addEventListener("click", () => {
      const locText = selectedLocations.join(", ") || 'Cà phê chill';
      const copyText = `✨ TẤM VÉ HẸN HÒ ĐẶC BIỆT 🎟️\n💜 Dành cho: ${CONFIG.recipientName}\n📍 Địa điểm: ${locText}\n⏰ Thời gian: ${CONFIG.dateTime}\n📝 Lời nhắn: "${userEnteredNote}"\n\n“Hẹn gặp bạn đáng iu tại ngày đó 💜”`;
      navigator.clipboard.writeText(copyText).then(() => {
        showToast("Đã sao chép lời nhắn! 💜");
      }).catch(() => {
        showToast("Đã lưu thông tin hẹn hò! ✨");
      });
    });
  }

  const btnRestart = document.getElementById("btn-restart");
  if (btnRestart) {
    btnRestart.addEventListener("click", () => {
      resetAppState();
      goToScene(1);
    });
  }
}

// --- SCENE NAVIGATION ---
function goToScene(sceneNum) {
  const currentEl = document.getElementById(`scene-${currentScene}`);
  const nextEl = document.getElementById(`scene-${sceneNum}`);

  if (currentEl) currentEl.classList.remove("active");
  if (nextEl) nextEl.classList.add("active");

  currentScene = sceneNum;
}

// --- SCENE 3 THINK BUTTON SHRINK & AGREE BUTTON GROW LOGIC ---
function handleDodge(e) {
  if (e) {
    if (e.type === "touchstart" || e.type === "click") {
      e.preventDefault();
      e.stopPropagation();
    }
  }

  const now = Date.now();
  if (now - lastDodgeTime < 200) {
    return;
  }
  lastDodgeTime = now;

  const btnDodge = document.getElementById("btn-dodge");
  const btnAgreeMain = document.getElementById("btn-agree-main");
  if (!btnDodge) return;

  dodgeCount++;

  // Step-by-step shrink for Think button (5 clicks to vanish)
  // Click 1: 0.82x | Click 2: 0.64x | Click 3: 0.46x | Click 4: 0.28x | Click 5+: vanished (scale 0)
  const shrinkScale = Math.max(0, 1 - dodgeCount * 0.18);
  btnDodge.style.transform = `scale(${shrinkScale})`;

  // Grow Agree button progressively on each click (1.15x -> 1.30x -> 1.45x -> 1.60x -> 1.80x)
  if (btnAgreeMain) {
    const agreeScale = Math.min(1.8, 1 + dodgeCount * 0.15);
    btnAgreeMain.style.transform = `scale(${agreeScale})`;
    btnAgreeMain.style.zIndex = "10";
  }

  // Update text playfully
  const textIdx = Math.min(dodgeCount, dodgeTexts.length - 1);
  btnDodge.textContent = dodgeTexts[textIdx];

  // Exactly on 5th click, vanish completely into space
  if (dodgeCount >= 5) {
    btnDodge.classList.add("vanished");
  }
}

// --- CLIMAX EFFECTS ---
function triggerClimaxEffect() {
  const screenGlow = document.getElementById("screen-glow");
  if (screenGlow) {
    screenGlow.classList.add("active");
    setTimeout(() => {
      screenGlow.classList.remove("active");
    }, 500);
  }
  fireCelebrationConfetti();
}

// --- TOAST NOTIFICATION ---
function showToast(msg) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add("show");
  setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// --- RESET APP STATE ---
function resetAppState() {
  isEnvelopeOpened = false;
  dodgeCount = 0;
  lastDodgeTime = 0;
  isDodgeAnimating = false;
  selectedLocations = [];
  userEnteredNote = "";

  const envelopeEl = document.getElementById("envelope");
  if (envelopeEl) envelopeEl.classList.remove("open");

  const btnDodge = document.getElementById("btn-dodge");
  if (btnDodge) {
    btnDodge.classList.remove("is-dodging", "vanished");
    btnDodge.style.left = "";
    btnDodge.style.top = "";
    btnDodge.style.transform = "";
    btnDodge.style.pointerEvents = "auto";
    btnDodge.textContent = dodgeTexts[0];
  }

  const btnAgreeMain = document.getElementById("btn-agree-main");
  if (btnAgreeMain) {
    btnAgreeMain.style.transform = "";
    btnAgreeMain.style.zIndex = "";
  }

  const locationCards = document.querySelectorAll(".location-card");
  locationCards.forEach(c => c.classList.remove("selected"));

  const btnToScene5 = document.getElementById("btn-to-scene-5");
  if (btnToScene5) btnToScene5.disabled = true;

  const userCustomNote = document.getElementById("user-custom-note");
  if (userCustomNote) userCustomNote.value = "";
}

// --- CONFETTI EFFECTS ---
function fireCelebrationConfetti() {
  if (typeof confetti !== "function") return;

  confetti({
    particleCount: 80,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#a855f7', '#c084fc', '#e0b0ff', '#fcd34d', '#ffffff']
  });

  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 60,
      origin: { x: 0 },
      colors: ['#8b5cf6', '#e9d5ff', '#fcd34d']
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 60,
      origin: { x: 1 },
      colors: ['#8b5cf6', '#e9d5ff', '#fcd34d']
    });
  }, 300);
}

function fireVioletPetalsConfetti() {
  if (typeof confetti !== "function") return;

  confetti({
    particleCount: 35,
    spread: 90,
    origin: { y: 0.5 },
    scalar: 1.1,
    colors: ['#c084fc', '#e0b0ff', '#ffffff']
  });
}

// --- BACKGROUND MUSIC PLAYER ---
const FALLBACK_MUSIC_URL = "https://cdn.pixabay.com/audio/2024/11/29/audio_8e1e4e3637.mp3";

function initMusicPlayer() {
  const musicBtn = document.getElementById("music-btn");
  const bgMusic = document.getElementById("bg-music");
  if (!musicBtn || !bgMusic) return;

  bgMusic.volume = 0.5;

  bgMusic.addEventListener("error", () => {
    if (bgMusic.src !== FALLBACK_MUSIC_URL && !bgMusic.src.includes("audio_8e1e4e3637.mp3")) {
      console.warn("Switching to online music fallback");
      bgMusic.src = FALLBACK_MUSIC_URL;
      bgMusic.load();
    }
  });

  musicBtn.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        musicBtn.classList.add("playing");
      }).catch(err => {
        console.log("Audio play error:", err);
        bgMusic.src = FALLBACK_MUSIC_URL;
        bgMusic.play().then(() => musicBtn.classList.add("playing")).catch(e => console.log(e));
      });
    } else {
      bgMusic.pause();
      musicBtn.classList.remove("playing");
    }
  });
}

function tryPlayMusic() {
  const musicBtn = document.getElementById("music-btn");
  const bgMusic = document.getElementById("bg-music");
  if (bgMusic && bgMusic.paused) {
    bgMusic.play().then(() => {
      if (musicBtn) musicBtn.classList.add("playing");
    }).catch(err => {
      console.log("Autoplay prevented until user gesture");
    });
  }
}

// --- CANVAS MULTI-LAYER: TWINKLING STARS & FALLING VIOLET PETALS ---
function initStarrySkyCanvas() {
  const canvas = document.getElementById("sky-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // 1. Twinkling Stars
  const starsCount = Math.min(Math.floor(width / 14), 70);
  const stars = [];

  for (let i = 0; i < starsCount; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 1.6 + 0.4,
      alpha: Math.random() * 0.8 + 0.2,
      twinkleSpeed: Math.random() * 0.03 + 0.01,
      color: Math.random() > 0.3 ? "#ffffff" : "#fef08a"
    });
  }

  // 2. Falling Petals & Glow Particles
  const petalCount = Math.min(Math.floor(width / 35), 22);
  const petals = [];

  class PetalParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -20;
      this.size = Math.random() * 8 + 6;
      this.speedY = Math.random() * 0.7 + 0.3;
      this.speedX = Math.random() * 0.5 + 0.2;
      this.swingAngle = Math.random() * Math.PI * 2;
      this.swingSpeed = Math.random() * 0.02 + 0.01;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotSpeed = Math.random() * 0.02 - 0.01;
      this.opacity = Math.random() * 0.4 + 0.25;
      this.color = Math.random() > 0.4 ? "rgba(192, 132, 252, " : "rgba(224, 176, 255, ";
    }

    update() {
      this.y += this.speedY;
      this.swingAngle += this.swingSpeed;
      this.x += Math.sin(this.swingAngle) * 0.8;
      this.rotation += this.rotSpeed;

      if (this.y > height + 20) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.rotation);
      ctx.fillStyle = this.color + this.opacity + ")";

      ctx.beginPath();
      ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }

  for (let i = 0; i < petalCount; i++) {
    petals.push(new PetalParticle());
  }

  function renderSky() {
    ctx.clearRect(0, 0, width, height);

    // Draw Stars
    stars.forEach(star => {
      star.alpha += star.twinkleSpeed;
      if (star.alpha > 1 || star.alpha < 0.2) {
        star.twinkleSpeed = -star.twinkleSpeed;
      }
      ctx.save();
      ctx.globalAlpha = Math.max(0.1, Math.min(1, star.alpha));
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Draw Petals
    petals.forEach(p => {
      p.update();
      p.draw();
    });

    requestAnimationFrame(renderSky);
  }

  renderSky();
}
