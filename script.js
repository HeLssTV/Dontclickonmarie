/* --- NAVIGATION GLOBALE --- */
function goTo(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  // Cacher la modale si on change d'écran
  document.querySelectorAll(".modal-overlay").forEach(m => m.classList.remove("active"));
}

function closeModal(modalId) {
  document.getElementById(modalId).classList.remove("active");
}

/* --- BOUTON QUITTER QUI DISPARAÎT --- */
const vanishingQuit = document.getElementById("vanishingQuit");

if(vanishingQuit) {
    vanishingQuit.addEventListener("click", (e) => {
    e.preventDefault();
    vanishingQuit.classList.add("btn-vanish");
    });
}

/* --- MEMORY DATA --- */
const emojis = [
  { e: "😍", c: "#ff4d94" },
  { e: "🔥", c: "#ff6b35" },
  { e: "👑", c: "#ffd700" },
  { e: "✨", c: "#e0b0ff" },
  { e: "☂️", c: "#64b5f6" },
  { e: "🙂", c: "#81c784" },
  { e: "🌹", c: "#f06292" },
  { e: "💍", c: "#b0bec5" }
];

let revealed = [];
let lock = false;
let matchedPairs = 0;

function startMemory() {
  goTo("screen-memory");
  buildMemory();
}

function buildMemory() {
  const grid = document.getElementById("grid");
  grid.innerHTML = "";
  revealed = [];
  lock = false;
  matchedPairs = 0;

  let cardsData = [];
  emojis.forEach(item => {
    cardsData.push({ ...item });
    cardsData.push({ ...item });
  });

  cardsData.sort(() => Math.random() - 0.5);

  cardsData.forEach(data => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.emoji = data.e;
    card.dataset.color = data.c;
    card.onclick = () => handleCard(card);
    grid.appendChild(card);
  });
}

function handleCard(card) {
  if (lock || card.classList.contains("matched") || revealed.includes(card)) return;

  card.classList.add("revealed");
  card.textContent = card.dataset.emoji;
  revealed.push(card);

  if (revealed.length === 2) {
    lock = true;
    setTimeout(checkMatch, 900);
  }
}

function checkMatch() {
  const [a, b] = revealed;

  if (a.dataset.emoji === b.dataset.emoji) {
    a.classList.add("matched");
    b.classList.add("matched");
    
    const color = a.dataset.color;
    const gradient = `linear-gradient(135deg, ${color} 0%, ${adjustColor(color, -15)} 100%)`;
    a.style.background = gradient;
    b.style.background = gradient;
    
    matchedPairs++;
    
    if (matchedPairs === emojis.length) {
      setTimeout(() => {
        document.getElementById("modal-win").classList.add("active");
      }, 600);
    }
  } else {
    a.classList.add("fade");
    b.classList.add("fade");
    setTimeout(() => {
      a.classList.remove("revealed", "fade");
      b.classList.remove("revealed", "fade");
      a.textContent = "";
      b.textContent = "";
    }, 600);
  }
  
  revealed = [];
  lock = false;
}

function adjustColor(color, percent) {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = Math.max(0, Math.min(255, (num >> 16) + amt));
  const G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt));
  const B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
  return "#" + ((1 << 24) + (R << 16) + (G << 8) + B).toString(16).slice(1);
}

/* --- JEU DE SEQUENCE (SIMON) --- */
let simonSequence = [];
let userSequence = [];
let simonLevel = 1;
let canClick = false;

const simonButtons = document.querySelectorAll('.simon-btn');
const statusText = document.getElementById('simon-status');

simonButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    if (!canClick) return;
    const id = parseInt(btn.dataset.id);
    flashButton(btn);
    userSequence.push(id);
    checkSimonInput(userSequence.length - 1);
  });
});

function startSimonGame() {
  goTo("screen-sequence");
  simonLevel = 1;
  simonSequence = [];
  nextLevel();
}

function nextLevel() {
  userSequence = [];
  canClick = false;
  
  let seqLength = 0;
  if (simonLevel === 1) seqLength = 3;
  else if (simonLevel === 2) seqLength = 5;
  else if (simonLevel === 3) seqLength = 7;
  else {
    setTimeout(() => {
        document.getElementById("modal-simon-win").classList.add("active");
    }, 500);
    return;
  }

  statusText.textContent = `Niveau ${simonLevel} : Regarde bien...`;
  
  simonSequence = [];
  for (let i = 0; i < seqLength; i++) {
    simonSequence.push(Math.floor(Math.random() * 4));
  }

  setTimeout(() => {
    playSequence();
  }, 1000);
}

async function playSequence() {
  for (let i = 0; i < simonSequence.length; i++) {
    const btnId = simonSequence[i];
    const btn = document.querySelector(`.simon-btn[data-id="${btnId}"]`);
    await flashButton(btn);
    await new Promise(r => setTimeout(r, 300));
  }
  canClick = true;
  statusText.textContent = `Niveau ${simonLevel} : À toi !`;
}

function flashButton(btn) {
  return new Promise(resolve => {
    btn.classList.add('lit');
    setTimeout(() => {
      btn.classList.remove('lit');
      resolve();
    }, 400);
  });
}

function checkSimonInput(currentIndex) {
  if (userSequence[currentIndex] !== simonSequence[currentIndex]) {
    statusText.textContent = "Oups ! Réessaie ce niveau...";
    canClick = false;
    setTimeout(() => {
      statusText.textContent = `Niveau ${simonLevel} : On recommence`;
      setTimeout(nextLevelReplay, 1000);
    }, 1000);
    return;
  }

  if (userSequence.length === simonSequence.length) {
    canClick = false;
    statusText.textContent = "Bien joué ! 🎉";
    simonLevel++;
    setTimeout(nextLevel, 1500);
  }
}

function nextLevelReplay() {
  nextLevel();
}

/* --- QUIZ LOGIC --- */
let quizAnswers = { 1: null, 2: null, 3: null };

function startQuiz() { goTo("screen-quiz"); }

function selectOption(questionId, value, btnElement) {
  quizAnswers[questionId] = value;
  const parent = btnElement.parentElement;
  const siblings = parent.querySelectorAll(".quiz-opt");
  siblings.forEach(sib => sib.classList.remove("selected"));
  btnElement.classList.add("selected");
}

function checkQuiz() {
  const correct = { 1: "tortue", 2: "bmw", 3: "faux" };
  let allCorrect = true;
  let allAnswered = true;

  for (let i = 1; i <= 3; i++) {
    if (!quizAnswers[i]) {
      allAnswered = false;
      break;
    }
    if (quizAnswers[i] !== correct[i]) {
      allCorrect = false;
    }
  }

  if (!allAnswered) {
    alert("Hé, réponds à tout avant de vérifier ! 👀");
    return;
  }

  if (allCorrect) {
    document.getElementById("modal-quiz-success").classList.add("active");
  } else {
    document.getElementById("modal-quiz-fail").classList.add("active");
  }
}

/* --- ETAPE : RAISONS & PHOTO --- */
function startReasons() { goTo("screen-reasons"); }

function openInterestedModal() {
  document.getElementById("modal-interested").classList.add("active");
}

/* ==============================================
   JEU DU SAPIN & TRANSITION FINALE
   ============================================== */

let placedOrnaments = 0;
const totalOrnaments = 5;

const treePositions = [
    { t: '30%', l: '40%' }, 
    { t: '45%', l: '30%' }, 
    { t: '48%', l: '60%' }, 
    { t: '65%', l: '20%' }, 
    { t: '68%', l: '55%' }  
];

function startTreeGame() {
    closeModal("modal-interested");
    goTo("screen-tree");
}

function placeOrnament(element) {
    if (element.classList.contains('placed')) return; 

    const pos = treePositions[placedOrnaments];
    const treeContainer = document.getElementById('tree-container');
    
    // Déplacer l'élément dans le DOM du sapin
    element.style.position = 'absolute';
    element.style.zIndex = '100';
    treeContainer.appendChild(element);

    setTimeout(() => {
        element.style.top = pos.t;
        element.style.left = pos.l;
        element.classList.add('placed');
    }, 50);

    placedOrnaments++;

    if (placedOrnaments === totalOrnaments) {
        setTimeout(() => {
            const btn = document.getElementById('btn-lights');
            btn.style.display = 'block';
        }, 600);
    }
}

function lightUpTree() {
    const treeContainer = document.getElementById('tree-container');
    
    // 1. Allumer le sapin
    treeContainer.classList.add('lit');

    // 2. On laisse le sapin allumé pendant 3 secondes
    setTimeout(() => {
        transitionToFinal();
    }, 3000);
}

function transitionToFinal() {
    const currentScreen = document.getElementById('screen-tree');
    const finalScreen = document.getElementById('screen-christmas-final');

    // 1. Faire disparaître le sapin (fade-out complet)
    // On ajoute une classe CSS spécifique pour la sortie
    currentScreen.classList.add('fade-out-exit');

    // 2. Attendre que le sapin ait totalement disparu (1.5s dans le CSS)
    setTimeout(() => {
        // Le sapin est maintenant invisible (opacity: 0)
        // On le désactive complètement (display: none via removal of 'active')
        currentScreen.classList.remove('active', 'fade-out-exit');

        // 3. Préparer l'écran final (display: flex mais opacity: 0 défini par fade-in-enter)
        finalScreen.classList.add('active', 'fade-in-enter');

        // Petit délai technique pour assurer que le navigateur a rendu le display:flex
        // avant de changer l'opacité
        setTimeout(() => {
            // 4. Faire apparaître le message (opacity: 1)
            finalScreen.classList.add('visible');
        }, 100);

    }, 1500); // Doit correspondre à la durée de transition CSS .fade-out-exit
}
