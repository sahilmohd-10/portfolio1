/**
 * MOHD SAHIL - PREMIUM NEO-BRUTALIST PORTFOLIO INTERACTIVE LOGIC
 */

document.addEventListener("DOMContentLoaded", () => {
  
  // ==========================================
  // 1. STATE & CONSTANTS
  // ==========================================
  const state = {
    soundEnabled: false,
    theme: localStorage.getItem("theme") || "light",
    atsScanned: false,
    terminalOpen: false,
    snakeGameActive: false,
    matrixActive: false
  };

  // Audio Context (Synthesized sounds)
  let audioCtx = null;

  // Cache DOM
  const body = document.body;
  const sysClock = document.getElementById("sys-clock");
  const soundBtn = document.getElementById("sys-sound-btn");
  const themeBtn = document.getElementById("sys-theme-btn");
  const terminalBtn = document.getElementById("sys-terminal-btn");
  const terminalModal = document.getElementById("terminal-modal");
  const terminalCloseBtn = document.getElementById("terminal-close-btn");
  const terminalClearBtn = document.getElementById("terminal-clear-btn");
  const terminalInput = document.getElementById("terminal-input");
  const terminalOutput = document.getElementById("terminal-output");
  const terminalBody = document.getElementById("terminal-body");
  const scrollProgressBar = document.getElementById("scroll-progress-bar");
  const loaderScreen = document.getElementById("loader-screen");
  const loaderProgress = document.getElementById("loader-progress");
  
  // ==========================================
  // 1.5. LENIS SMOOTH SCROLLING INITIALIZATION
  // ==========================================
  const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smooth: true,
    mouseMultiplier: 1,
    smoothTouch: false
  });

  // Connect Lenis to GSAP ScrollTrigger
  lenis.on('scroll', ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  // Smooth scroll anchor navigation link clicks
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const targetEl = document.querySelector(targetId);
      if (targetEl) {
        lenis.scrollTo(targetEl);
      }
    });
  });
  
  // ==========================================
  // 2. SYNTHESIZED SOUND MODULE (Web Audio API)
  // ==========================================
  function initAudio() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  function playSynthSound(type) {
    if (!state.soundEnabled) return;
    initAudio();
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    
    osc.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    const now = audioCtx.currentTime;

    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.start(now);
      osc.stop(now + 0.1);
    } else if (type === "success") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.setValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.setValueAtTime(783.99, now + 0.2); // G5
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === "fail") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(80, now + 0.25);
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "jump") {
      osc.type = "square";
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.15);
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === "coin") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(987.77, now); // B5
      osc.frequency.setValueAtTime(1318.51, now + 0.08); // E6
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
      osc.start(now);
      osc.stop(now + 0.35);
    }
  }

  // Bind click sounds to general buttons and anchors
  document.querySelectorAll("button, a, input[type='submit'], input[type='checkbox']").forEach(elem => {
    elem.addEventListener("click", () => {
      playSynthSound("click");
    });
  });

  // ==========================================
  // 3. SYSTEM BAR CLOCK & CONTROLS
  // ==========================================
  function updateClock() {
    const timeString = new Date().toLocaleTimeString();
    if (sysClock) {
      sysClock.textContent = timeString;
    }
  }
  setInterval(updateClock, 1000);
  updateClock();

  // Sound Toggle
  soundBtn.addEventListener("click", () => {
    state.soundEnabled = !state.soundEnabled;
    if (state.soundEnabled) {
      soundBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> <span class="btn-text">SOUND: ON</span>';
      soundBtn.classList.add("highlight-btn");
      initAudio();
      playSynthSound("success");
    } else {
      soundBtn.innerHTML = '<i class="fa-solid fa-volume-xmark"></i> <span class="btn-text">SOUND: OFF</span>';
      soundBtn.classList.remove("highlight-btn");
    }
  });

  // Theme Switcher
  function applyTheme(theme) {
    body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    state.theme = theme;
    
    if (theme === "dark") {
      themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i> <span class="btn-text">MODE: DARK</span>';
      themeBtn.classList.add("highlight-btn");
    } else {
      themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i> <span class="btn-text">MODE: LIGHT</span>';
      themeBtn.classList.remove("highlight-btn");
    }
  }
  
  themeBtn.addEventListener("click", () => {
    const nextTheme = state.theme === "light" ? "dark" : "light";
    applyTheme(nextTheme);
    playSynthSound("coin");
  });
  applyTheme(state.theme); // Initial execution

  // ==========================================
  // 4. LOADER TIMING
  // ==========================================
  let progressVal = 0;
  const loadInterval = setInterval(() => {
    progressVal += Math.floor(Math.random() * 20) + 5;
    if (progressVal >= 100) {
      progressVal = 100;
      clearInterval(loadInterval);
      
      // Complete animation
      gsap.to(loaderScreen, {
        y: "-100%",
        duration: 0.65,
        ease: "power3.inOut",
        onComplete: () => {
          loaderScreen.style.display = "none";
          playSynthSound("success");
          triggerLandingReveals();
        }
      });
    }
    loaderProgress.style.width = progressVal + "%";
  }, 80);



  // Scroll Progress Bar calculation
  window.addEventListener("scroll", () => {
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    scrollProgressBar.style.width = scrolled + "%";
  });

  // ==========================================
  // 6. GSAP LANDING ANIMATIONS & SCROLLTRIGGERS
  // ==========================================
  function triggerLandingReveals() {
    gsap.registerPlugin(ScrollTrigger);

    // Hero name reveal text scramble
    const nameReveal = document.getElementById("hero-name-reveal");
    if (nameReveal) {
      const originalText = nameReveal.textContent;
      scrambleText(nameReveal, originalText, 1500);
    }

    // Role text cycle-scramble
    const roleScramble = document.getElementById("hero-role-scramble");
    if (roleScramble) {
      const roles = roleScramble.getAttribute("data-roles").split(", ");
      let currentRoleIdx = 0;
      
      setInterval(() => {
        currentRoleIdx = (currentRoleIdx + 1) % roles.length;
        scrambleText(roleScramble, roles[currentRoleIdx], 1000);
      }, 4000);
    }

    // Hero main blocks entry
    gsap.from(".hero-intro > *", {
      opacity: 0,
      x: -40,
      stagger: 0.12,
      duration: 0.8,
      ease: "power2.out"
    });

    gsap.from(".avatar-card-wrapper", {
      opacity: 0,
      scale: 0.8,
      rotation: -10,
      duration: 1,
      ease: "back.out(1.7)"
    });

    gsap.from(".hero-sticky-note", {
      opacity: 0,
      y: 40,
      stagger: 0.2,
      duration: 0.8,
      ease: "back.out(2)"
    });

    // Scroll triggered Timeline reveals
    document.querySelectorAll(".reveal-on-scroll").forEach((card, index) => {
      gsap.from(card.querySelector(".timeline-card-content"), {
        opacity: 0,
        x: index % 2 === 0 ? -60 : 60,
        duration: 0.8,
        ease: "power2.out",
        scrollTrigger: {
          trigger: card,
          start: "top 85%",
          toggleActions: "play none none none"
        }
      });
      
      gsap.from(card.querySelector(".timeline-dot"), {
        scale: 0,
        duration: 0.5,
        scrollTrigger: {
          trigger: card,
          start: "top 85%"
        }
      });
    });

    // Marker highlights animation on scroll
    document.querySelectorAll(".marker-highlight").forEach((highlight) => {
      gsap.fromTo(highlight, 
        { backgroundSize: "0% 0.3em" },
        { 
          backgroundSize: "100% 0.3em", 
          duration: 0.7,
          scrollTrigger: {
            trigger: highlight,
            start: "top 90%",
            toggleActions: "play none none none"
          }
        }
      );
    });
  }

  // Text Scrambler utility helper
  function scrambleText(element, finalString, durationMs) {
    const chars = "!@#$%^&*()_+~`|}{[]:;?><,./-=";
    const steps = 15;
    const intervalTime = durationMs / steps;
    let stepCount = 0;
    
    const interval = setInterval(() => {
      let tempStr = "";
      for (let i = 0; i < finalString.length; i++) {
        if (i < (finalString.length * (stepCount / steps))) {
          tempStr += finalString[i];
        } else {
          tempStr += chars[Math.floor(Math.random() * chars.length)];
        }
      }
      element.textContent = tempStr;
      
      stepCount++;
      if (stepCount >= steps) {
        element.textContent = finalString;
        clearInterval(interval);
      }
    }, intervalTime);
  }

  // Tilt Card Interactive Motion
  document.querySelectorAll(".tilt-card").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left; // x coordinate inside element
      const y = e.clientY - rect.top;  // y coordinate inside element
      
      const width = rect.width;
      const height = rect.height;
      
      const xRotation = -12 * ((y - height / 2) / (height / 2));
      const yRotation = 12 * ((x - width / 2) / (width / 2));
      
      card.style.transform = `perspective(1000px) rotateX(${xRotation}deg) rotateY(${yRotation}deg) scale(1.01)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)`;
    });
  });

  // Project Drawer opening sliders
  document.querySelectorAll(".drawer-trigger").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const targetId = btn.getAttribute("data-target");
      const drawer = document.getElementById(targetId);
      if (drawer) {
        drawer.classList.add("active");
        playSynthSound("coin");
      }
    });
  });

  document.querySelectorAll(".drawer-close").forEach(btn => {
    btn.addEventListener("click", (e) => {
      const drawer = btn.closest(".project-drawer");
      if (drawer) {
        drawer.classList.remove("active");
        playSynthSound("click");
      }
    });
  });

  // ==========================================
  // 7. DRAGGABLE SKILL VAULT (PointerEvents API)
  // ==========================================
  const dragZone = document.getElementById("draggable-skills-zone");
  let activeDragCard = null;
  let offsetX = 0;
  let offsetY = 0;

  document.querySelectorAll(".drag-card").forEach(card => {
    // Save grid reference properties
    card.setAttribute("data-grid-left", card.offsetLeft);
    card.setAttribute("data-grid-top", card.offsetTop);
    
    card.addEventListener("pointerdown", (e) => {
      // Initiate drag session
      activeDragCard = card;
      card.classList.add("dragging");
      
      const rect = card.getBoundingClientRect();
      // compute click offsets relative to card boundary
      offsetX = e.clientX - rect.left;
      offsetY = e.clientY - rect.top;
      
      // Assign fixed size during drag to prevent collapse
      card.style.width = rect.width + "px";
      card.style.height = rect.height + "px";
      
      // Reposition dynamically
      card.style.left = (e.clientX - offsetX) + "px";
      card.style.top = (e.clientY - offsetY) + "px";
      
      card.setPointerCapture(e.pointerId);
      playSynthSound("jump");
    });

    card.addEventListener("pointermove", (e) => {
      if (activeDragCard !== card) return;
      
      // Dragging tracking
      card.style.left = (e.clientX - offsetX) + "px";
      card.style.top = (e.clientY - offsetY) + "px";
    });

    card.addEventListener("pointerup", (e) => {
      if (activeDragCard !== card) return;
      
      card.classList.remove("dragging");
      card.releasePointerCapture(e.pointerId);
      activeDragCard = null;
      playSynthSound("click");
    });

    // Reset card on double-click
    card.addEventListener("dblclick", () => {
      card.style.position = "";
      card.style.left = "";
      card.style.top = "";
      card.style.width = "";
      card.style.height = "";
      playSynthSound("coin");
    });
  });

  // ==========================================
  // 8. INTERACTIVE TERMINAL ENGINE
  // ==========================================
  function toggleTerminal() {
    state.terminalOpen = !state.terminalOpen;
    if (state.terminalOpen) {
      terminalModal.classList.add("active");
      terminalModal.setAttribute("aria-hidden", "false");
      terminalInput.focus();
      playSynthSound("coin");
    } else {
      terminalModal.classList.remove("active");
      terminalModal.setAttribute("aria-hidden", "true");
      if (state.snakeGameActive) {
        const event = new CustomEvent("exit-snake-game");
        window.dispatchEvent(event);
      }
      playSynthSound("click");
    }
  }

  terminalBtn.addEventListener("click", toggleTerminal);
  terminalCloseBtn.addEventListener("click", toggleTerminal);
  
  // Close triggers on ESC key
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state.terminalOpen) {
      if (state.snakeGameActive) {
        const event = new CustomEvent("exit-snake-game");
        window.dispatchEvent(event);
        return;
      }
      toggleTerminal();
    }
    
    // Command shortcut: Ctrl + K
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      toggleTerminal();
    }
  });

  terminalClearBtn.addEventListener("click", () => {
    terminalOutput.innerHTML = "";
    playSynthSound("click");
  });

  // Terminal submission logic
  terminalInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const commandText = terminalInput.value.trim().toLowerCase();
      terminalInput.value = "";
      
      if (commandText === "") return;
      
      processCommand(commandText);
    }
  });

  function printLine(text, cssClass = "") {
    const line = document.createElement("div");
    line.className = "terminal-response-line " + cssClass;
    line.textContent = text;
    terminalOutput.appendChild(line);
    
    // Keep scroll to bottom
    terminalBody.scrollTop = terminalBody.scrollHeight;
  }

  function processCommand(cmd) {
    // Echo user prompt entry
    printLine("sahil@smvdu:~$ " + cmd, "terminal-prompt-echo");
    playSynthSound("click");

    const tokens = cmd.split(" ");
    const primaryCmd = tokens[0];

    switch (primaryCmd) {
      case "help":
        printLine("Available commands:\n" +
                  "  help       Display these instructions\n" +
                  "  about      Brief statement on Mohd Sahil profile\n" +
                  "  skills     List technical credentials\n" +
                  "  projects   Brief description of focal projects\n" +
                  "  snake      Launch custom Snake Mini-Game inside console\n" +
                  "  matrix     Toggle cascading green matrix rain backdrop\n" +
                  "  theme      Toggle color theme (Light / Dark)\n" +
                  "  contact    View email and location directories\n" +
                  "  clear      Clear command history console\n" +
                  "  exit       Quit terminal interface", "terminal-success");
        break;
      
      case "about":
        printLine("Name: Mohd Sahil\n" +
                  "Domain: AI Engineer | ML Engineer | Data Analyst | Business Analyst\n" +
                  "Education: B.Tech in CSE from Shri Mata Vaishno Devi University (SMVDU)\n" +
                  "Current CGPA: 8.14\n" +
                  "Core Focus: Converting complex data streams into business intelligence and predictive machine models.", "terminal-info");
        break;

      case "skills":
        printLine("Core Technical Inventory:\n" +
                  "  Languages: Python, Java, C, SQL\n" +
                  "  Data Analysis: Pandas, NumPy, Data Cleaning, EDA, Feature Engineering, DAX, Statistics\n" +
                  "  Visualization: Power BI, Matplotlib, Seaborn, Excel, Power Query\n" +
                  "  Databases: MySQL, PostgreSQL, SQLite, JDBC\n" +
                  "  ML & AI: Predictive Modeling, Random Forest, Deep Learning, Groq API, OpenRouter API\n" +
                  "  Tools: Git, GitHub, VS Code, PyCharm, Streamlit, BeautifulSoup, Octoparse", "terminal-success");
        break;

      case "projects":
        printLine("Highlighted Project Indices:\n" +
                  "  [1] PathForge - AI Career Navigator platform (Groq, Socket.io, React)\n" +
                  "  [2] Customer Behavior - RFM analytics machine pipeline\n" +
                  "  [3] Trader Behaviour - SVM anomaly log predictor\n" +
                  "  [4] HR Analytics - Attrition statistics metric deck\n" +
                  "  [5] Library System - Desktop Swing CRUD application with SQLite via JDBC\n" +
                  "  [6] AI Tools Database - LLM pricing api scrapper model", "terminal-info");
        break;

      case "clear":
        terminalOutput.innerHTML = "";
        break;

      case "theme":
        const targetTheme = state.theme === "light" ? "dark" : "light";
        applyTheme(targetTheme);
        printLine("System parameters overridden. Theme set to: " + targetTheme, "terminal-success");
        break;

      case "contact":
        printLine("Communication Directories:\n" +
                  "  Mail: sahilmohammad512@gmail.com\n" +
                  "  Phone: +91-6386241847\n" +
                  "  College: Shri Mata Vaishno Devi University (SMVDU), Katra, J&K\n" +
                  "  Github Repository: https://github.com/sahilmohd-10", "terminal-info");
        break;

      case "exit":
        toggleTerminal();
        break;

      case "snake":
        startTerminalSnakeGame();
        break;

      case "matrix":
        toggleMatrixRain();
        break;

      default:
        printLine("Error: Operation not recognized: '" + cmd + "'. Type 'help' for command syntax guide.", "terminal-error");
        playSynthSound("fail");
    }
  }

  // ==========================================
  // 9. TERMINAL SNAKE GAME
  // ==========================================
  function startTerminalSnakeGame() {
    if (state.snakeGameActive) return;
    state.snakeGameActive = true;
    
    printLine("Initializing retro snake subsystem... Use Arrow keys/WASD/2,4,6,8. Press ESC to quit.", "terminal-success");
    
    // Disable terminal input while playing to prevent key overlaps
    terminalInput.disabled = true;
    terminalInput.placeholder = "[Snake Game Active - Press ESC to Quit]";
    terminalInput.blur();
    
    // Create Nokia 3310 mockup container in output log
    const container = document.createElement("div");
    container.className = "terminal-snake-wrap nokia-phone-body";
    container.innerHTML = `
      <div class="nokia-screen">
        <div class="nokia-status-bar">
          <span>📶 SMVDU</span>
          <span class="nokia-title">SNAKE 3310</span>
          <span>🔋 99%</span>
        </div>
        <div class="nokia-stats">
          <span>SCORE: <span id="snake-score-val">0</span></span>
          <span>HIGH: <span id="snake-high-val">0</span></span>
        </div>
        <div class="canvas-wrap">
          <canvas class="snake-canvas-el" id="snake-canvas" width="240" height="240"></canvas>
        </div>
        <div class="nokia-instructions blink" id="snake-instructions">
          PRESS ANY DIRECTION KEY TO START
        </div>
      </div>
    `;
    terminalOutput.appendChild(container);
    terminalBody.scrollTop = terminalBody.scrollHeight;
    
    // Game initialization
    const canvas = document.getElementById("snake-canvas");
    const ctx = canvas.getContext("2d");
    const gridScale = 12;
    const scoreVal = document.getElementById("snake-score-val");
    const highVal = document.getElementById("snake-high-val");
    const instructions = document.getElementById("snake-instructions");

    let snake = [{x: 5 * gridScale, y: 5 * gridScale}];
    let dir = "RIGHT";
    let food = {x: 10 * gridScale, y: 10 * gridScale};
    let score = 0;
    let highScore = parseInt(localStorage.getItem("snake-high")) || 0;
    highVal.textContent = highScore;

    state.snakeGameRunning = false;
    state.snakeGameOver = false;

    function placeFood() {
      let foodOnSnake = true;
      while (foodOnSnake) {
        food.x = Math.floor(Math.random() * (canvas.width / gridScale)) * gridScale;
        food.y = Math.floor(Math.random() * (canvas.height / gridScale)) * gridScale;
        foodOnSnake = checkSelfCollision(food, snake);
      }
    }

    function draw() {
      // Clear Screen (Nokia yellowish-green LCD background)
      ctx.fillStyle = "#c2cda6";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw Food (Nokia retro insect shape)
      ctx.fillStyle = "#0f380f";
      ctx.fillRect(food.x + 4, food.y + 4, 4, 4); // center 4x4
      ctx.fillRect(food.x + 2, food.y + 5, 2, 2); // left wing
      ctx.fillRect(food.x + 8, food.y + 5, 2, 2); // right wing
      ctx.fillRect(food.x + 5, food.y + 2, 2, 2); // top wing
      ctx.fillRect(food.x + 5, food.y + 8, 2, 2); // bottom wing

      // Draw Snake
      snake.forEach((part, idx) => {
        ctx.fillStyle = "#0f380f";
        if (idx === 0) {
          // Draw head block
          ctx.fillRect(part.x, part.y, gridScale, gridScale);
          // Draw eyes (in screen color `#c2cda6`)
          ctx.fillStyle = "#c2cda6";
          if (dir === "UP" || dir === "DOWN") {
            ctx.fillRect(part.x + 2, part.y + (dir === "UP" ? 2 : 8), 2, 2);
            ctx.fillRect(part.x + 8, part.y + (dir === "UP" ? 2 : 8), 2, 2);
          } else {
            ctx.fillRect(part.x + (dir === "LEFT" ? 2 : 8), part.y + 2, 2, 2);
            ctx.fillRect(part.x + (dir === "LEFT" ? 2 : 8), part.y + 8, 2, 2);
          }
        } else {
          // Draw body block with a 1px border inside to look pixelated/grid-like
          ctx.fillRect(part.x + 1, part.y + 1, gridScale - 2, gridScale - 2);
        }
      });
    }

    // Keyboard bindings interception
    const snakeKeysHandler = (e) => {
      if (!state.snakeGameActive) {
        window.removeEventListener("keydown", snakeKeysHandler);
        return;
      }
      
      const key = e.key.toLowerCase();

      if (state.snakeGameOver) {
        if (e.key === " " || key === "enter") {
          // Restart Game
          snake = [{x: 5 * gridScale, y: 5 * gridScale}];
          dir = "RIGHT";
          score = 0;
          scoreVal.textContent = score;
          state.snakeGameOver = false;
          state.snakeGameRunning = false;
          instructions.textContent = "PRESS ANY DIRECTION KEY TO START";
          instructions.classList.add("blink");
          placeFood();
          draw();
          playSynthSound("click");
          e.preventDefault();
        }
        return;
      }

      // Check for navigation keys (WASD, Arrows, Numpad 2/4/6/8)
      let newDir = null;
      if (key === "arrowup" || key === "w" || key === "2") newDir = "UP";
      else if (key === "arrowdown" || key === "s" || key === "8") newDir = "DOWN";
      else if (key === "arrowleft" || key === "a" || key === "4") newDir = "LEFT";
      else if (key === "arrowright" || key === "d" || key === "6") newDir = "RIGHT";

      if (newDir) {
        e.preventDefault();
        
        // Prevent 180 degree turns
        if (newDir === "UP" && dir !== "DOWN") dir = "UP";
        else if (newDir === "DOWN" && dir !== "UP") dir = "DOWN";
        else if (newDir === "LEFT" && dir !== "RIGHT") dir = "LEFT";
        else if (newDir === "RIGHT" && dir !== "LEFT") dir = "RIGHT";

        // Start game loop if not running
        if (!state.snakeGameRunning) {
          state.snakeGameRunning = true;
          instructions.textContent = "USE ARROWS / WASD / 2,4,6,8";
          instructions.classList.remove("blink");
          playSynthSound("click");
          gameLoop();
        }
      }
    };
    window.addEventListener("keydown", snakeKeysHandler);

    function gameLoop() {
      if (!state.snakeGameActive || !state.terminalOpen || !state.snakeGameRunning || state.snakeGameOver) {
        return;
      }

      // Move Head
      let headX = snake[0].x;
      let headY = snake[0].y;

      if (dir === "UP") headY -= gridScale;
      else if (dir === "DOWN") headY += gridScale;
      else if (dir === "LEFT") headX -= gridScale;
      else if (dir === "RIGHT") headX += gridScale;

      const newHead = {x: headX, y: headY};

      // Collision checks
      if (headX < 0 || headX >= canvas.width || headY < 0 || headY >= canvas.height || checkSelfCollision(newHead, snake)) {
        printLine("GAME OVER. Score: " + score, "terminal-error");
        playSynthSound("fail");
        state.snakeGameOver = true;
        state.snakeGameRunning = false;
        instructions.innerHTML = `GAME OVER!<br>Press SPACE/ENTER to restart`;
        instructions.classList.add("blink");
        return;
      }

      snake.unshift(newHead);

      // Eat Food check
      if (headX === food.x && headY === food.y) {
        score++;
        scoreVal.textContent = score;
        if (score > highScore) {
          highScore = score;
          highVal.textContent = highScore;
          localStorage.setItem("snake-high", highScore);
        }
        playSynthSound("coin");
        placeFood();
      } else {
        snake.pop();
      }

      // Draw frame
      draw();

      setTimeout(gameLoop, 120);
    }

    function checkSelfCollision(head, bodyArr) {
      for (let i = 0; i < bodyArr.length; i++) {
        if (head.x === bodyArr[i].x && head.y === bodyArr[i].y) return true;
      }
      return false;
    }

    const exitSnakeGame = () => {
      state.snakeGameActive = false;
      state.snakeGameRunning = false;
      state.snakeGameOver = false;
      window.removeEventListener("keydown", snakeKeysHandler);
      window.removeEventListener("exit-snake-game", exitSnakeGame);
      
      // Re-enable terminal input
      terminalInput.disabled = false;
      terminalInput.placeholder = "Type command here...";
      terminalInput.focus();
      
      printLine("Exited retro snake subsystem.", "terminal-info");
    };
    
    window.addEventListener("exit-snake-game", exitSnakeGame);

    placeFood();
    draw(); // Draw initial static frame
  }

  // ==========================================
  // 10. EASTER EGG MATRIX RAIN FALL
  // ==========================================
  let canvasMatrix = null;
  let ctxMatrix = null;
  let matrixInterval = null;

  function toggleMatrixRain() {
    state.matrixActive = !state.matrixActive;
    
    if (state.matrixActive) {
      printLine("Constructing digital construct simulation layer...", "terminal-success");
      
      // Inject matrix canvas overlay if missing
      let canvas = document.getElementById("matrix-canvas");
      if (!canvas) {
        canvas = document.createElement("canvas");
        canvas.id = "matrix-canvas";
        body.appendChild(canvas);
      }
      canvasMatrix = canvas;
      ctxMatrix = canvasMatrix.getContext("2d");
      canvasMatrix.classList.add("active");
      
      resizeMatrixCanvas();
      window.addEventListener("resize", resizeMatrixCanvas);

      // Columns configuration
      const columns = Math.floor(canvasMatrix.width / 20);
      const drops = Array(columns).fill(1);

      function drawMatrix() {
        ctxMatrix.fillStyle = "rgba(0, 0, 0, 0.05)";
        ctxMatrix.fillRect(0, 0, canvasMatrix.width, canvasMatrix.height);
        
        ctxMatrix.fillStyle = "#1DF11D";
        ctxMatrix.font = "15px Space Mono";

        for (let i = 0; i < drops.length; i++) {
          const char = String.fromCharCode(Math.floor(Math.random() * 96) + 33);
          const x = i * 20;
          const y = drops[i] * 20;

          ctxMatrix.fillText(char, x, y);

          if (y > canvasMatrix.height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i]++;
        }
      }
      matrixInterval = setInterval(drawMatrix, 35);
      playSynthSound("success");
    } else {
      printLine("Deactivating overlay matrices.", "terminal-info");
      if (canvasMatrix) {
        canvasMatrix.classList.remove("active");
      }
      clearInterval(matrixInterval);
      window.removeEventListener("resize", resizeMatrixCanvas);
      playSynthSound("click");
    }
  }

  function resizeMatrixCanvas() {
    if (canvasMatrix) {
      canvasMatrix.width = window.innerWidth;
      canvasMatrix.height = window.innerHeight;
    }
  }

  // ==========================================
  // 11. GITHUB API METRICS LOADER
  // ==========================================
  const githubUser = "sahilmohd-10";
  const reposContainer = document.getElementById("github-repo-list");
  const followerVal = document.getElementById("git-followers");
  const repoVal = document.getElementById("git-repos");
  const starVal = document.getElementById("git-stars");
  const contribMatrix = document.getElementById("contrib-matrix");

  async function fetchGitHubData() {
    try {
      // Parallel requests
      const [userRes, reposRes] = await Promise.all([
        fetch(`https://api.github.com/users/${githubUser}`),
        fetch(`https://api.github.com/users/${githubUser}/repos?per_page=10&sort=updated`)
      ]);

      if (!userRes.ok || !reposRes.ok) {
        throw new Error("GitHub Rate limit or API error. Reverting to local fallback metrics.");
      }

      const userData = await userRes.json();
      const reposData = await reposRes.json();

      // UI stats mapping
      followerVal.textContent = userData.followers || "12";
      repoVal.textContent = userData.public_repos || "16";
      
      // Stars aggregation
      let stars = 0;
      reposData.forEach(repo => {
        stars += repo.stargazers_count || 0;
      });
      starVal.textContent = stars || "4";

      // Recent lists dynamic loading
      if (reposContainer && reposData.length > 0) {
        reposContainer.innerHTML = "";
        const selectRepos = reposData.slice(0, 3);
        selectRepos.forEach(repo => {
          const item = document.createElement("li");
          item.innerHTML = `
            <a href="${repo.html_url}" target="_blank" rel="noopener">${repo.name}</a>
            <span class="badge-cyan">${repo.language || "Markdown"}</span>
          `;
          reposContainer.appendChild(item);
        });
      }

    } catch (err) {
      console.warn(err.message);
      // Clean fallback indices
      followerVal.textContent = "18";
      repoVal.textContent = "16";
      starVal.textContent = "8";
    }
  }

  fetchGitHubData();

  // ==========================================
  // 12. ATS RESUME SIMULATOR & DOCUMENT TOGGLES
  // ==========================================
  const btnViewText = document.getElementById("btn-view-text");
  const btnViewDoc = document.getElementById("btn-view-doc");
  const textView = document.getElementById("resume-text-view");
  const docView = document.getElementById("resume-doc-view");

  if (btnViewText && btnViewDoc && textView && docView) {
    btnViewText.addEventListener("click", () => {
      btnViewText.classList.add("active");
      btnViewDoc.classList.remove("active");
      textView.classList.add("active");
      docView.classList.remove("active");
      playSynthSound("click");
    });

    btnViewDoc.addEventListener("click", () => {
      btnViewDoc.classList.add("active");
      btnViewText.classList.remove("active");
      docView.classList.add("active");
      textView.classList.remove("active");
      playSynthSound("click");
    });
  }

  const runAtsBtn = document.getElementById("run-ats-scan-btn");
  const atsGauge = document.getElementById("ats-gauge-fill");
  const atsScoreText = document.getElementById("ats-score-val");
  const atsResultContainer = document.getElementById("ats-result-container");
  const atsFeedback = document.getElementById("ats-score-feedback");

  if (runAtsBtn) {
    runAtsBtn.addEventListener("click", () => {
      playSynthSound("jump");
      atsResultContainer.classList.remove("hidden");
      
      // Score calculation
      const checkboxes = document.querySelectorAll(".ats-keyword-chk");
      let checkedCount = 0;
      checkboxes.forEach(chk => {
        if (chk.checked) checkedCount++;
      });

      const totalCheckboxes = checkboxes.length;
      // score logic math bounds
      const rawRatio = checkedCount / totalCheckboxes;
      const score = Math.floor(60 + (rawRatio * 38)); // Range 60% to 98%
      
      // Animate meter scale
      atsGauge.style.width = "0%";
      atsScoreText.textContent = "0%";
      atsFeedback.textContent = "Initiating parser pipeline...";

      setTimeout(() => {
        atsGauge.style.width = score + "%";
        
        // Counter text animation loop
        let textVal = 0;
        const countInt = setInterval(() => {
          textVal += 2;
          if (textVal >= score) {
            textVal = score;
            clearInterval(countInt);
            playSynthSound("success");
          }
          atsScoreText.textContent = textVal + "%";
        }, 15);

        // Feedback statement mappings
        if (score >= 90) {
          atsFeedback.innerHTML = `<span class="terminal-success">EXCELLENT COMPATIBILITY index!</span> Mohd Sahil's B.Tech CSE background, CGPA 8.14, and ML profiles are a matching pipeline layout for your requirements. Ready to dispatch.`;
        } else if (score >= 78) {
          atsFeedback.innerHTML = `<span class="terminal-info">HIGH COMPATIBILITY fit.</span> Core frameworks matched. Select additional filters like LLMs/Prompt Eng or Power BI to enhance score compatibility metrics.`;
        } else {
          atsFeedback.innerHTML = `<span class="terminal-error">BASIC FIT.</span> Select additional programming keywords to align the semantic weights checker.`;
        }

      }, 500);

    });
  }


  // ==========================================
  // 14. LEAFLET INTERACTIVE MAP POSITION & GEOLOCATION
  // ==========================================
  const mapElement = document.getElementById("map-element");
  if (mapElement) {
    // Katra, Jammu & Kashmir (SMVDU Campus Area)
    const smvduCoords = [32.9423, 74.9578];
    const map = L.map('map-element', {
      center: smvduCoords,
      zoom: 12,
      scrollWheelZoom: false,
      zoomControl: true
    });

    // Custom dark tile layout styling if dark mode selected, otherwise standard
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // Styling custom marker element for SMVDU
    const customIcon = L.divIcon({
      className: 'brutalist-map-marker',
      html: `<div style="background-color: var(--clr-pink); width:18px; height:18px; border:3px solid #111; box-shadow:2px 2px 0px #111;"></div>`,
      iconSize: [20, 20]
    });

    L.marker(smvduCoords, { icon: customIcon })
      .addTo(map)
      .bindPopup(`<b>SMVDU Campus</b><br>Mohd Sahil's Alma Mater.`)
      .openPopup();

    // Check for user live location (Geolocation API)
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = [position.coords.latitude, position.coords.longitude];
          map.setView(userCoords, 13);
          
          const userIcon = L.divIcon({
            className: 'brutalist-user-marker',
            html: `<div style="background-color: var(--clr-yellow); width:18px; height:18px; border:3px solid #111; box-shadow:2px 2px 0px #111; border-radius: 50%;"></div>`,
            iconSize: [20, 20]
          });
          
          L.marker(userCoords, { icon: userIcon })
            .addTo(map)
            .bindPopup(`<b>Your Live Location</b><br>You are here!`)
            .openPopup();
        },
        (error) => {
          console.warn("Geolocation blocked or failed. Using default SMVDU campus location.");
        }
      );
    }
  }

  // ==========================================
  // 15. CONTACT FORM SEND SUBMISSION
  // ==========================================
  const contactForm = document.getElementById("contact-form");
  const successBanner = document.getElementById("form-success-banner");
  
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      
      const sendBtn = document.getElementById("contact-send-btn");
      sendBtn.disabled = true;
      sendBtn.innerHTML = '<span class="btn-face"><i class="fa-solid fa-spinner fa-spin"></i> TRANSMITTING...</span>';
      
      playSynthSound("jump");
      
      // Extract values
      const name = document.getElementById("contact-name").value;
      const email = document.getElementById("contact-email").value;
      const message = document.getElementById("contact-message").value;

      // Construct mailto link
      const subject = encodeURIComponent("Portfolio Contact from " + name);
      const body = encodeURIComponent(
        "Hi Sahil,\n\n" +
        message + "\n\n" +
        "You can reply to me at: " + email + "\n\n" +
        "Best regards,\n" +
        name
      );
      const mailtoUrl = `mailto:sahilmohammad512@gmail.com?subject=${subject}&body=${body}`;
      
      // Simulate pipeline transition
      setTimeout(() => {
        contactForm.reset();
        contactForm.classList.add("hidden");
        successBanner.classList.remove("hidden");
        playSynthSound("success");
        
        // Confetti burst
        if (typeof confetti === "function") {
          confetti({
            particleCount: 100,
            spread: 70,
            origin: { y: 0.7 }
          });
        }
        
        // Open user's email client
        window.location.href = mailtoUrl;
      }, 1500);
    });
  }

});
