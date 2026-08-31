/* ==========================================================================
   DATE INVITATION LOGIC - "Uyên đáng yêu"
   Features: 5-Page Flow, Interactive 3D Envelope, Floating Canvas Hearts,
   FormSubmit Integration, Confetti Effects & Live Countdown Timer
   ========================================================================== */

// --- CONFIGURATION ---
const CONFIG = {
  recipientName: "Uyên",
  date: "Cuối tuần này (Thứ Bảy, 05/09)",
  time: "18:30 Tối",
  location: "Một quán cà phê xinh xắn & bất ngờ ☕🌸",
  note: "Hy vọng bạn sẽ dành cho mình một buổi tối thật vui vẻ, ngọt ngào và tràn ngập tiếng cười nhé! 💗",
  
  // Enter your email here to receive responses via FormSubmit.co
  // Example: "yourname@gmail.com"
  formSubmitEmail: "huntertran0703@gmail.com", 
  
  // Date & Time for Countdown Timer (Format: YYYY-MM-DDTHH:MM:SS)
  // Default: Next Saturday 18:30
  targetDateTime: "2026-09-05T18:30:00"
};

// State Variables
let currentPage = 1;
let userChoice = null;
let isEnvelopeOpened = false;
let countdownInterval = null;
let thinkClickCount = 0;

const thinkTexts = [
  "🙈 Để mình suy nghĩ",
  "Thật sao? 🥺",
  "Suy nghĩ kỹ chưa? 😭",
  "Năn nỉ đó 👉👈",
  "Nút bé tí rùi kìa 🤏",
  "Đừng bấm nữa mà... 💔",
  "Bấm 'Đi chứ' đi mà 💗"
];

// DOM Elements
document.addEventListener("DOMContentLoaded", () => {
  initApp();
  initCanvasHearts();
  initMusicPlayer();
});

function initApp() {
  // Populate Config Values
  document.getElementById("display-date").textContent = CONFIG.date;
  document.getElementById("display-time").textContent = CONFIG.time;
  document.getElementById("display-location").textContent = CONFIG.location;
  document.getElementById("display-note").textContent = CONFIG.note;
  document.getElementById("agree-date-text").textContent = CONFIG.date;

  // --- TRANG 1: MỞ ĐẦU ---
  document.getElementById("btn-open-intro").addEventListener("click", () => {
    goToPage(2);
    tryPlayMusic();
  });

  // --- TRANG 2: PHONG BÌ ---
  const envelopeEl = document.getElementById("envelope");
  envelopeEl.addEventListener("click", () => {
    if (!isEnvelopeOpened) {
      isEnvelopeOpened = true;
      envelopeEl.classList.add("open");
      
      // Fire confetti burst upon envelope opening
      fireHeartsConfetti();

      // Wait for envelope open animation to complete, then go to Page 3
      setTimeout(() => {
        goToPage(3);
      }, 1400);
    }
  });

  // --- TRANG 3: LỜI MỜI ---
  const btnAgree = document.getElementById("btn-agree");
  const btnThink = document.getElementById("btn-think");

  btnAgree.addEventListener("click", () => {
    userChoice = "agree";
    showResponsePage("agree");
    goToPage(4);
    fireCelebrationConfetti();
  });

  btnThink.addEventListener("click", () => {
    thinkClickCount++;

    // Calculate new scale values (capped to avoid layout overflow)
    const agreeScale = Math.min(1.5, 1 + thinkClickCount * 0.1);
    const thinkScale = Math.max(0.35, 1 - thinkClickCount * 0.1);
    const thinkOpacity = Math.max(0.4, 1 - thinkClickCount * 0.1);

    // Apply scale & style effects
    btnAgree.style.transform = `scale(${agreeScale})`;
    btnAgree.style.zIndex = "10";

    btnThink.style.transform = `scale(${thinkScale})`;
    btnThink.style.opacity = thinkOpacity;

    // Update text playfully
    const textIndex = Math.min(thinkClickCount, thinkTexts.length - 1);
    btnThink.innerHTML = thinkTexts[textIndex];

    // If clicked 6 times, navigate to think page
    if (thinkClickCount >= 6) {
      userChoice = "think";
      showResponsePage("think");
      goToPage(4);
    }
  });

  // --- TRANG 4: PHẢN HỒI ---
  // Form Agree Submit
  const msgForm = document.getElementById("msg-form");
  msgForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const userMsg = document.getElementById("user-message").value.trim();
    handleFormSubmission(userMsg, "Đi chứ 💗");
  });

  // Reconsider button on Think page
  document.getElementById("btn-reconsider").addEventListener("click", () => {
    userChoice = "agree";
    showResponsePage("agree");
    fireCelebrationConfetti();
  });

  // Toggle Think message box
  const btnSendThinkMsg = document.getElementById("btn-send-think-msg");
  const thinkMsgBox = document.getElementById("think-msg-box");
  btnSendThinkMsg.addEventListener("click", () => {
    thinkMsgBox.classList.toggle("hidden");
  });

  document.getElementById("btn-submit-think").addEventListener("click", () => {
    const thinkMsg = document.getElementById("think-user-message").value.trim();
    handleFormSubmission(thinkMsg, "Để mình suy nghĩ 🙈");
  });

  // --- TRANG 5: KẾT ---
  document.getElementById("btn-replay").addEventListener("click", () => {
    resetApp();
    goToPage(1);
  });
}

// Page Navigation Function
function goToPage(pageNum) {
  const currentEl = document.getElementById(`page-${currentPage}`);
  const nextEl = document.getElementById(`page-${pageNum}`);

  if (currentEl) currentEl.classList.remove("active");
  if (nextEl) nextEl.classList.add("active");

  currentPage = pageNum;

  // Triggers for specific pages
  if (pageNum === 5) {
    fireCelebrationConfetti();
    startCountdown();
  }
}

// Toggle display between Response A (Agree) and Response B (Think)
function showResponsePage(type) {
  const agreeCard = document.getElementById("response-agree");
  const thinkCard = document.getElementById("response-think");

  if (type === "agree") {
    agreeCard.classList.remove("hidden");
    thinkCard.classList.add("hidden");
  } else {
    thinkCard.classList.remove("hidden");
    agreeCard.classList.add("hidden");
  }
}

// Form Submission (FormSubmit API integration + local fallback)
function handleFormSubmission(messageText, choiceText) {
  const btnSend = document.getElementById("btn-send-msg");
  const btnText = btnSend ? btnSend.querySelector(".btn-text") : null;
  const btnSpinner = btnSend ? btnSend.querySelector(".btn-spinner") : null;
  const formStatus = document.getElementById("form-status");

  if (btnText) btnText.textContent = "Đang gửi...";

  const payload = {
    choice: choiceText,
    message: messageText || "(Không nhắn thêm)",
    dateInvited: CONFIG.date,
    timestamp: new Date().toLocaleString("vi-VN")
  };

  console.log("Submitting Invitation Response:", payload);

  // If email is configured, send via FormSubmit API
  if (CONFIG.formSubmitEmail) {
    fetch(`https://formsubmit.co/ajax/${CONFIG.formSubmitEmail}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(response => response.json())
      .then(data => {
        console.log("FormSubmit Success:", data);
        proceedToEndingPage();
      })
      .catch(err => {
        console.warn("FormSubmit Network Notice:", err);
        proceedToEndingPage();
      });
  } else {
    // Local fallback when no FormSubmit email is specified
    setTimeout(() => {
      proceedToEndingPage();
    }, 600);
  }
}

function proceedToEndingPage() {
  goToPage(5);
}

// Reset State
function resetApp() {
  isEnvelopeOpened = false;
  userChoice = null;
  thinkClickCount = 0;

  const btnAgree = document.getElementById("btn-agree");
  const btnThink = document.getElementById("btn-think");
  if (btnAgree) {
    btnAgree.style.transform = "";
    btnAgree.style.zIndex = "";
  }
  if (btnThink) {
    btnThink.style.transform = "";
    btnThink.style.opacity = "";
    btnThink.innerHTML = `<span class="btn-icon">🙈</span> Để mình suy nghĩ`;
  }

  const envelopeEl = document.getElementById("envelope");
  if (envelopeEl) envelopeEl.classList.remove("open");
  
  const userMsgInput = document.getElementById("user-message");
  if (userMsgInput) userMsgInput.value = "";
  
  const thinkMsgInput = document.getElementById("think-user-message");
  if (thinkMsgInput) thinkMsgInput.value = "";
  
  const thinkMsgBox = document.getElementById("think-msg-box");
  if (thinkMsgBox) thinkMsgBox.classList.add("hidden");

  if (countdownInterval) clearInterval(countdownInterval);
}

// --- COUNTDOWN TIMER ---
function startCountdown() {
  if (countdownInterval) clearInterval(countdownInterval);

  const targetDate = new Date(CONFIG.targetDateTime).getTime();

  function updateTimer() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      document.getElementById("timer-days").textContent = "00";
      document.getElementById("timer-hours").textContent = "00";
      document.getElementById("timer-mins").textContent = "00";
      document.getElementById("timer-secs").textContent = "00";
      clearInterval(countdownInterval);
      return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById("timer-days").textContent = String(days).padStart(2, '0');
    document.getElementById("timer-hours").textContent = String(hours).padStart(2, '0');
    document.getElementById("timer-mins").textContent = String(minutes).padStart(2, '0');
    document.getElementById("timer-secs").textContent = String(seconds).padStart(2, '0');
  }

  updateTimer();
  countdownInterval = setInterval(updateTimer, 1000);
}

// --- CONFETTI EFFECTS ---
function fireCelebrationConfetti() {
  if (typeof confetti !== "function") return;

  // Burst 1: Center fireworks
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
    colors: ['#f7b2c1', '#f9cad7', '#ffe8a3', '#ffffff']
  });

  // Burst 2: Side cannons after 300ms
  setTimeout(() => {
    confetti({
      particleCount: 50,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: ['#f2a1b3', '#ffe8a3', '#f7c4cf']
    });
    confetti({
      particleCount: 50,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: ['#f2a1b3', '#ffe8a3', '#f7c4cf']
    });
  }, 300);
}

function fireHeartsConfetti() {
  if (typeof confetti !== "function") return;

  confetti({
    particleCount: 40,
    spread: 100,
    origin: { y: 0.5 },
    scalar: 1.2,
    colors: ['#f7b2c1', '#f7c4cf', '#ffffff']
  });
}

// --- BACKGROUND MUSIC PLAYER ---
const FALLBACK_MUSIC_URL = "https://cdn.pixabay.com/audio/2024/11/29/audio_8e1e4e3637.mp3";

function initMusicPlayer() {
  const musicBtn = document.getElementById("music-btn");
  const bgMusic = document.getElementById("bg-music");

  if (!musicBtn || !bgMusic) return;

  bgMusic.volume = 0.5;

  // If local thanhxuan.mp3 fails, fallback to online stream
  bgMusic.addEventListener("error", () => {
    if (bgMusic.src !== FALLBACK_MUSIC_URL && !bgMusic.src.includes("audio_8e1e4e3637.mp3")) {
      console.warn("Local file failed to load, switching to online music fallback");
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
        // Retry with fallback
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
      // Browsers require explicit user click before playing audio
      console.log("Audio autoplay prevented until click");
    });
  }
}

// --- CANVAS FLOATING HEARTS ANIMATION ---
function initCanvasHearts() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener("resize", () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = Math.min(Math.floor(width / 25), 35);

  class HeartParticle {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 20;
      this.size = Math.random() * 12 + 8;
      this.speedY = Math.random() * 0.5 + 0.2;
      this.speedX = Math.sin(Math.random() * Math.PI) * 0.3;
      this.opacity = Math.random() * 0.3 + 0.1;
      this.swingSpeed = Math.random() * 0.015 + 0.004;
      this.swingAngle = Math.random() * Math.PI * 2;
      this.color = Math.random() > 0.3 ? "#f7c4cf" : "#f9d5dd";
    }

    update() {
      this.y -= this.speedY;
      this.swingAngle += this.swingSpeed;
      this.x += Math.sin(this.swingAngle) * 0.5;

      if (this.y < -30) {
        this.reset(false);
      }
    }

    draw() {
      ctx.save();
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;
      ctx.translate(this.x, this.y);

      // Draw Heart Shape
      const s = this.size / 15;
      ctx.beginPath();
      ctx.moveTo(0 * s, 0 * s);
      ctx.bezierCurveTo(-5 * s, -5 * s, -10 * s, 1.5 * s, 0 * s, 10 * s);
      ctx.bezierCurveTo(10 * s, 1.5 * s, 5 * s, -5 * s, 0 * s, 0 * s);
      ctx.fill();

      ctx.restore();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new HeartParticle());
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);
    particles.forEach(p => {
      p.update();
      p.draw();
    });
    requestAnimationFrame(animate);
  }

  animate();
}
