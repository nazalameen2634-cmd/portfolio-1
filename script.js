/* ==========================================================================
   PARTICLE BACKGROUND CANVAS SYSTEM
   ========================================================================== */

const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');

let particles = [];
const particleCount = 65;
const connectionDistance = 110;
const mouse = { x: null, y: null, radius: 150 };

// Resize canvas
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Track mouse position
window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

window.addEventListener('mouseleave', () => {
  mouse.x = null;
  mouse.y = null;
});

// Particle Constructor
class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.vx = (Math.random() - 0.5) * 0.4;
    this.vy = (Math.random() - 0.5) * 0.4;
    this.baseRadius = Math.random() * 2 + 1;
    this.radius = this.baseRadius;
  }

  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 102, 204, 0.35)';
    ctx.fill();
  }

  update() {
    // Basic bounce boundaries
    if (this.x < 0 || this.x > canvas.width) this.vx = -this.vx;
    if (this.y < 0 || this.y > canvas.height) this.vy = -this.vy;

    this.x += this.vx;
    this.y += this.vy;

    // Interactive mouse reactions (slight push away)
    if (mouse.x !== null && mouse.y !== null) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      
      if (dist < mouse.radius) {
        const force = (mouse.radius - dist) / mouse.radius;
        const angle = Math.atan2(dy, dx);
        this.x += Math.cos(angle) * force * 1.5;
        this.y += Math.sin(angle) * force * 1.5;
        this.radius = this.baseRadius * 1.5;
      } else {
        this.radius = this.baseRadius;
      }
    }
    
    this.draw();
  }
}

// Initialize Particle Array
function initParticles() {
  particles = [];
  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }
}
initParticles();

// Render loop connecting nodes
function animateParticles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Draw grid helper (subtle tech overlay)
  drawGrid();

  particles.forEach(p => p.update());

  // Connect particles
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.hypot(dx, dy);

      if (dist < connectionDistance) {
        const alpha = (1 - dist / connectionDistance) * 0.12;
        ctx.strokeStyle = `rgba(0, 102, 204, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(animateParticles);
}

// Subtle grid lines in canvas background
function drawGrid() {
  const step = 80;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.025)';
  ctx.lineWidth = 0.5;

  for (let x = 0; x < canvas.width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < canvas.height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

animateParticles();

/* ==========================================================================
   ROLE TYPING DYNAMIC TEXT
   ========================================================================== */

const roles = ['Web Developer', 'Graphic Designer', '3D Artist', 'UI/UX Innovator'];
let roleIndex = 0;
let charIndex = 0;
let isDeleting = false;
const roleTextElement = document.getElementById('role-text');
const typeSpeed = 100;
const deleteSpeed = 50;
const delayBetweenRoles = 2000;

function typeRoles() {
  const currentRole = roles[roleIndex];
  
  if (isDeleting) {
    charIndex--;
  } else {
    charIndex++;
  }
  
  roleTextElement.textContent = currentRole.substring(0, charIndex);

  let currentSpeed = isDeleting ? deleteSpeed : typeSpeed;

  if (!isDeleting && charIndex === currentRole.length) {
    currentSpeed = delayBetweenRoles;
    isDeleting = true;
  } else if (isDeleting && charIndex === 0) {
    isDeleting = false;
    roleIndex = (roleIndex + 1) % roles.length;
    currentSpeed = 300;
  }

  setTimeout(typeRoles, currentSpeed);
}

// Start typing loop after DOM loads
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(typeRoles, 1000);
});

/* ==========================================================================
   STICKY NAV SCROLL EVENTS & ACTIVELINKS
   ========================================================================== */

const header = document.getElementById('nav-header');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  // Add sticky class
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }

  // Set active link based on scroll position
  let currentActive = '';
  sections.forEach(sec => {
    const secTop = sec.offsetTop;
    const secHeight = sec.clientHeight;
    if (window.scrollY >= (secTop - varOffsetHeader())) {
      currentActive = sec.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    if (link.getAttribute('href').slice(1) === currentActive) {
      link.classList.add('active');
    }
  });
});

function varOffsetHeader() {
  return window.innerWidth > 768 ? 90 : 80;
}

/* ==========================================================================
   MOBILE NAVIGATION MENU DRAWER
   ========================================================================== */

const menuBtn = document.getElementById('menu-btn');
const navMenu = document.getElementById('nav-menu');

menuBtn.addEventListener('click', () => {
  menuBtn.classList.toggle('open');
  navMenu.classList.toggle('open');
});

// Close menu on nav link clicks
navLinks.forEach(link => {
  link.addEventListener('click', () => {
    menuBtn.classList.remove('open');
    navMenu.classList.remove('open');
  });
});

/* ==========================================================================
   SCROLL REVEAL INTERSECTION OBSERVER
   ========================================================================== */

const revealElements = document.querySelectorAll('.reveal');

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('active');
      
      // If the target is the skills section, animate skill progress bars
      if (entry.target.id === 'skills' || entry.target.querySelector('.skill-bar-fill')) {
        animateSkillsBars();
      }
    }
  });
}, {
  threshold: 0.15,
  rootMargin: '0px 0px -50px 0px'
});

revealElements.forEach(el => revealObserver.observe(el));

// Animate Skills Bar Widths
function animateSkillsBars() {
  const fillBars = document.querySelectorAll('.skill-item-bar');
  fillBars.forEach(item => {
    const percent = item.getAttribute('data-percent');
    const fill = item.querySelector('.skill-bar-fill');
    fill.style.width = `${percent}%`;
  });
}

/* ==========================================================================
   PORTFOLIO FILTERS SYSTEM
   ========================================================================== */

const filterBtns = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    // Remove active state
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filterVal = btn.getAttribute('data-filter');

    portfolioItems.forEach(item => {
      const itemCategory = item.getAttribute('data-category');
      
      if (filterVal === 'all' || itemCategory === filterVal) {
        item.style.display = 'block';
        setTimeout(() => {
          item.style.transform = 'scale(1)';
          item.style.opacity = '1';
        }, 50);
      } else {
        item.style.transform = 'scale(0.8)';
        item.style.opacity = '0';
        setTimeout(() => {
          item.style.display = 'none';
        }, 300);
      }
    });
  });
});

/* ==========================================================================
   INTERACTIVE SANDBOX WINDOW CONTROLLER
   ========================================================================== */

const btnModeCode = document.getElementById('btn-mode-code');
const btnModeDesign = document.getElementById('btn-mode-design');

const paneCode = document.getElementById('pane-code');
const paneTerminal = document.getElementById('pane-terminal');
const paneGraphics = document.getElementById('pane-graphics');

const tabEditor = document.getElementById('tab-editor');
const tabTerminal = document.getElementById('tab-terminal');

const terminalTyper = document.getElementById('terminal-typer');

// Toggle Modes: Code Mode
btnModeCode.addEventListener('click', () => {
  btnModeCode.classList.add('active');
  btnModeDesign.classList.remove('active');
  
  // Slide out graphics
  paneGraphics.classList.remove('active');
  
  // Show editor tabs
  tabEditor.style.display = 'flex';
  tabTerminal.style.display = 'flex';
  
  // Switch to active tab pane
  if (tabEditor.classList.contains('active')) {
    paneCode.style.display = 'flex';
    paneTerminal.style.display = 'none';
  } else {
    paneCode.style.display = 'none';
    paneTerminal.style.display = 'flex';
  }
});

// Toggle Modes: Design Mode
btnModeDesign.addEventListener('click', () => {
  btnModeDesign.classList.add('active');
  btnModeCode.classList.remove('active');
  
  // Show graphics view overlays
  paneGraphics.classList.add('active');
  
  // Hide active editor tabs
  paneCode.style.display = 'none';
  paneTerminal.style.display = 'none';
  tabEditor.style.display = 'none';
  tabTerminal.style.display = 'none';
});

// Tab Switches
tabEditor.addEventListener('click', () => {
  if (btnModeDesign.classList.contains('active')) return;
  tabEditor.classList.add('active');
  tabTerminal.classList.remove('active');
  paneCode.style.display = 'flex';
  paneTerminal.style.display = 'none';
});

tabTerminal.addEventListener('click', () => {
  if (btnModeDesign.classList.contains('active')) return;
  tabTerminal.classList.add('active');
  tabEditor.classList.remove('active');
  paneCode.style.display = 'none';
  paneTerminal.style.display = 'flex';
  
  // Trigger terminal simulated typing command
  startTerminalTyper();
});

// Simulated Terminal Typer
let terminalRunning = false;
function startTerminalTyper() {
  if (terminalRunning) return;
  terminalRunning = true;
  
  const cmd = 'echo "Launching Nazal Ameen Agent... Workspace Loaded."';
  let charPos = 0;
  terminalTyper.textContent = '';
  
  function typeChar() {
    if (charPos < cmd.length) {
      terminalTyper.textContent += cmd.charAt(charPos);
      charPos++;
      setTimeout(typeChar, 70);
    } else {
      // Create response line
      setTimeout(() => {
        const responseLine = document.createElement('div');
        responseLine.className = 'terminal-line';
        responseLine.innerHTML = `<span class="terminal-success">  ✔ [Agent] Launch successful. Portfolio synced at ${new Date().toLocaleTimeString()}</span>`;
        paneTerminal.appendChild(responseLine);
      }, 500);
    }
  }
  typeChar();
}

/* ==========================================================================
   INTERACTIVE MOUSE-TILT 3D CARD HOVER EFFECT
   ========================================================================== */

const tiltCards = document.querySelectorAll('.glass-card, .portfolio-item');

tiltCards.forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left; // Mouse position inside card
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    // Rotate values range from -8 to 8 degrees
    const rotateX = ((centerY - y) / centerY) * 8;
    const rotateY = ((x - centerX) / centerX) * 8;
    
    card.style.transform = `translateY(-5px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    
    // Custom dynamic glow positioning inside gradient layer
    card.style.setProperty('--mouse-x', `${(x / rect.width) * 100}%`);
    card.style.setProperty('--mouse-y', `${(y / rect.height) * 100}%`);
  });
  
  card.addEventListener('mouseleave', () => {
    card.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
  });
});
