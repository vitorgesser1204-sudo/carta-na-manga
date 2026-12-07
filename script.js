'use strict';

/* =========================================================
   CARTA NA MANGA — lógica do jogo
   HTML, CSS e JavaScript puro. Sem bibliotecas externas, simbora
   ========================================================= */

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const screens = $$('.screen');
const boardElement = $('#game-board');
const eventOverlay = $('#event-overlay');
const transitionCover = $('#transition-cover');
const toastElement = $('#toast');

const DIFFICULTIES = {
  free: { name: 'Livre', errors: Infinity },
  easy: { name: 'Fácil', errors: 15 },
  normal: { name: 'Normal', errors: 10 },
  hard: { name: 'Difícil', errors: 5 }
};

// Ícones provisórios. Depois você pode trocar por imagens próprias na pasta img.
const DECK = [
  { icon: '🐻', name: 'Golden Freddy', image: 'img/GoldenFreddy-frente.png'   }, 
  { icon: '🖤', name: 'Bendy', image: 'img/Bendy-frente.jpg'                  },
  { icon: '🏔️', name: 'Madeline', image: 'img/Madeline-frente.jpg'            },
  { icon: '💀', name: 'Sans', image: 'img/Sans-frente.jpg'                    },
  { icon: '🐰', name: 'Spring Bonnie', image: 'img/SpringBonnie-frente.jpg'   },
  { icon: '🔱', name: 'Undyne', image: 'img/Undyne-frente.jpg'                },
  { icon: '👩', name: 'Alex', image: 'img/Alex-frente.jpg'                    },
  { icon: '😇', name: 'Alice', image: 'img/Alice-frente.jpg'                  },
  { icon: '👩‍🔬', name: 'Alphys', image: 'img/Alphys-frente.jpg'                },
  { icon: '👑', name: 'Asgore', image: 'img/Asgore-frente.jpg'                },
  { icon: '🤍', name: 'Asriel', image: 'img/Asriel-frente.jpg'                },
  { icon: '🎸', name: 'Bonnie', image: 'img/Bonnie-frente.jpg'                },
  { icon: '🐶', name: 'Boris', image: 'img/Boris-frente.jpg'                  },
  { icon: '🔪', name: 'Chara', image: 'img/Chara-frente.jpg'                  },
  { icon: '🐔', name: 'Chica', image: 'img/Chica-frente.jpg'                  },
  { icon: '💥', name: 'Creeper', image: 'img/Creeper-frente.jpg'              },
  { icon: '☕', name: 'Cuphead', image: 'img/Cuphead-frente.jpg'              },
  { icon: '🐉', name: 'Enderdragon', image: 'img/Enderdragon-frente.jpg'      },
  { icon: '🌻', name: 'Flowey', image: 'img/Flowey-frente.jpg'                },
  { icon: '🦊', name: 'Foxy', image: 'img/Foxy-frente.jpg'                    },
  { icon: '🎤', name: 'Freddy', image: 'img/Freddy-frente.jpg'                },
  { icon: '❤️', name: 'Frisk', image: 'img/Frisk-frente.jpg'                  },
  { icon: '👻', name: 'Herobrine', image: 'img/Herobrine-frente.jpg'          },
  { icon: '🌹', name: 'Hornet', image: 'img/Hornet-frente.jpg'                },  
  { icon: '⚔️', name: 'Knight', image: 'img/Knight-frente.jpg'                },
  { icon: '🤖', name: 'Mettaton', image: 'img/Mettaton-frente.jpg'            },
  { icon: '💚', name: 'Monika', image: 'img/Monika-frente.jpg'                },
  { icon: '🍵', name: 'Mugman', image: 'img/Mugman-frente.jpg'                },
  { icon: '🐱', name: 'Natsuki', image: 'img/Natsuki-frente.jpg'              },
  { icon: '🦴', name: 'Papyrus', image: 'img/Papyrus-frente.png'              },
  { icon: '📽️', name: 'Projectionist', image: 'img/Projectionist-frente.jpg'  },
  { icon: '🎭', name: 'Puppet', image: 'img/Puppet-frente.jpg'                },
  { icon: '🪓', name: 'Sammy', image: 'img/Sammy-frente.jpg'                  },
  { icon: '🪢', name: 'Sayori', image: 'img/Sayori-frente.jpg'                },
  { icon: '❤️‍🩹', name: 'Spring Trap', image: 'img/SpringTrap-frente.jpg'       },
  { icon: '👨', name: 'Steve', image: 'img/Steve-frente.jpg'                  },
  { icon: '🐐', name: 'Toriel', image: 'img/Toriel-frente.jpg'                },
  { icon: '🍢', name: 'Wither', image: 'img/Wither-frente.jpg'                },
  { icon: '📖', name: 'Yuri', image: 'img/Yuri-frente.jpg'                    },    
];
DECK.forEach(({ name, image }) => {
  const teste = new Image();

  teste.onload = () => {
    console.log('OK:', name, image);
  };

  teste.onerror = () => {
    console.error('ERRO:', name, image);
  };

  teste.src = image;
});

const POWER_INFO = {
  sus: { name: 'O SUS-pira', icon: '💚', description: 'Recupere um erro permitido. Na dificuldade Livre, este poder não é necessário.' },
  seer: { name: 'O Vidente', icon: '🔮', description: 'Depois de virar sua primeira carta, destaque por alguns segundos o local do par.' },
  all: { name: 'Vira, virou', icon: '🃏', description: 'Revele temporariamente todas as cartas que ainda não foram combinadas.' },
  shield: { name: 'Mais uma vez', icon: '🛡️', description: 'Protege sua próxima tentativa errada. Se você acertar um par, o escudo continua disponível.' },
  eye: { name: 'O Olho do Mal', icon: '👁️', description: 'Depois de virar sua primeira carta, marque quatro cartas que não formam par com ela.' }
};

const CURSES = {
  shuffle: { name: 'O Embaralhamento Sinistro', icon: '🌀', description: 'As cartas que ainda não foram encontradas trocaram de lugar!' },
  flip: { name: 'Virada Mortal!', icon: '🩸', description: 'Uma carta aleatória foi virada sem sua escolha. Não perca a concentração!' },
  block: { name: 'Bloqueamento de cartas', icon: '⛓️', description: 'Algumas cartas foram bloqueadas. Elas voltarão depois da próxima tentativa.' }
};

let game = null;
let currentScreen = 'menu';
let eventCallback = null;
let toastTimer = null;
let audioContext = null;
let currentVolume = Number(localStorage.getItem('cm-volume') ?? 60) / 100;

function getAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

// Efeitos curtos gerados no navegador: não dependem de músicas ou sons protegidos.
function tone(frequency, duration = 0.08, type = 'square', volume = 0.12, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx || currentVolume <= 0) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const startAt = ctx.currentTime + delay;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume * currentVolume), startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + duration + 0.02);
}

function playSound(kind) {
  switch (kind) {
    case 'hover': tone(620, 0.035, 'square', 0.035); break;
    case 'click': tone(420, 0.055, 'square', 0.08); tone(660, 0.045, 'square', 0.05, 0.045); break;
    case 'flip': tone(520, 0.045, 'triangle', 0.07); tone(760, 0.055, 'triangle', 0.05, 0.04); break;
    case 'match': tone(660, 0.09, 'square', 0.08); tone(880, 0.12, 'square', 0.08, 0.08); tone(1100, 0.15, 'square', 0.06, 0.16); break;
    case 'damage': tone(180, 0.16, 'sawtooth', 0.12); tone(110, 0.22, 'sawtooth', 0.1, 0.12); break;
    case 'power': tone(500, 0.07, 'triangle', 0.07); tone(740, 0.08, 'triangle', 0.08, 0.07); tone(980, 0.13, 'triangle', 0.07, 0.15); break;
    case 'curse': tone(440, 0.45, 'sine', 0.11); tone(330, 0.55, 'sine', 0.1, 0.16); tone(220, 0.7, 'sine', 0.09, 0.34); break;
    case 'win': tone(523, 0.12, 'square', 0.08); tone(659, 0.12, 'square', 0.08, 0.12); tone(784, 0.12, 'square', 0.08, 0.24); tone(1046, 0.3, 'square', 0.08, 0.36); break;
    case 'lose': tone(392, 0.2, 'sawtooth', 0.08); tone(311, 0.25, 'sawtooth', 0.08, 0.18); tone(196, 0.45, 'sawtooth', 0.08, 0.4); break;
  }
}

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastElement.classList.remove('visible'), 2300);
}

function transitionTo(screenName, callback) {
  transitionCover.classList.remove('active');
  // Força a reinicialização da animação CSS.
  void transitionCover.offsetWidth;
  transitionCover.classList.add('active');
  setTimeout(() => {
    screens.forEach((screen) => {
      const active = screen.id === `screen-${screenName}`;
      screen.hidden = !active;
      screen.classList.toggle('active', active);
    });
    currentScreen = screenName;
    if (typeof callback === 'function') callback();
  }, 270);
  setTimeout(() => transitionCover.classList.remove('active'), 650);
}

function shuffle(array) {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function readSetup() {
  const difficulty = $('input[name="difficulty"]:checked')?.value || 'free';
  const boardSize = $('input[name="boardSize"]:checked')?.value || '4x4';
  const [columns, rows] = boardSize.split('x').map(Number);
  return { difficulty, boardSize, columns, rows, total: columns * rows };
}

function startGame() {
  const setup = readSetup();
  const difficulty = DIFFICULTIES[setup.difficulty];
  const pairCount = setup.total / 2;
  const chosen = [DECK[0], ...shuffle(DECK.slice(1)).slice(0, pairCount - 1)];

  console.table(chosen.map(item => ({
    personagem: item.name,
    imagem: item.image
  })));

  const cardPairs = chosen.flatMap((item, index) => [
    { id: `${index}-a`, pairId: index, icon: item.icon, name: item.name, image: item.image, flipped: false, matched: false, blocked: false },
    { id: `${index}-b`, pairId: index, icon: item.icon, name: item.name, image: item.image, flipped: false, matched: false, blocked: false }
    
  ]);

  game = {
    ...setup,
    difficultyName: difficulty.name,
    maxErrors: difficulty.errors,
    errorsLeft: difficulty.errors,
    attempts: 0,
    pairsFound: 0,
    selected: [],
    locked: false,
    powerProgress: 0,
    powers: [],
    shield: false,
    blockedIds: [],
    completed: false
  };
  game.cards = shuffle(cardPairs);
  renderBoard();
  updateHud();
  updatePowerInventory();
  $('#game-status').textContent = 'Vire duas cartas para começar.';
  transitionTo('game');
}

function renderBoard() {
  if (!game) return;
  boardElement.innerHTML = '';
  boardElement.style.gridTemplateColumns = `repeat(${game.columns}, minmax(0, 1fr))`;
  boardElement.style.maxWidth = game.columns >= 6 ? '900px' : game.columns === 5 ? '790px' : '670px';
  game.cards.forEach((card, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'memory-card';
    button.dataset.cardId = card.id;
    button.dataset.index = String(index);
    button.setAttribute('aria-label', card.matched ? `Par encontrado: ${card.name}` : card.flipped ? card.name : `Carta ${index + 1}, virada para baixo`);
    button.innerHTML = `
      <span class="card-inner card-back" aria-hidden="true"></span>
      <span class="card-inner card-front" aria-hidden="true">${card.image ? `<img class="card-image" src="${card.image}" alt="">` : `<span class="card-emoji">${card.icon}</span>`}<span class="card-badge">${String(index + 1).padStart(2, '0')}</span></span>`;
    button.addEventListener('click', () => flipCard(card.id));
    boardElement.appendChild(button);
    updateCardElement(card);
  });
}

function updateCardElement(card) {
  const element = boardElement.querySelector(`[data-card-id="${CSS.escape(card.id)}"]`);
  if (!element) return;
  element.classList.toggle('flipped', card.flipped || card.matched);
  element.classList.toggle('matched', card.matched);
  element.classList.toggle('blocked', card.blocked);
  element.disabled = card.matched || card.blocked || game?.locked || false;
  element.setAttribute('aria-label', card.matched ? `Par encontrado: ${card.name}` : card.flipped ? card.name : `Carta virada para baixo: ${card.name}`);
}

function updateHud() {
  if (!game) return;
  $('#errors-left').textContent = game.maxErrors === Infinity ? '∞' : String(game.errorsLeft);
  $('#pairs-found').textContent = `${game.pairsFound} / ${game.total / 2}`;
  $('#attempts').textContent = String(game.attempts);
  $('#power-meter-fill').style.width = `${(game.powerProgress / 3) * 100}%`;
  $('#power-meter-label').textContent = `${game.powerProgress} / 3 pares`;
}

function updatePowerInventory() {
  const container = $('#power-inventory');
  container.innerHTML = '';
  if (!game || game.powers.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-inventory';
    empty.textContent = 'Seus poderes aparecerão aqui.';
    container.appendChild(empty);
    return;
  }
  game.powers.forEach((power, index) => {
    const info = POWER_INFO[power];
    const button = document.createElement('button');
    button.className = 'power-use';
    button.type = 'button';
    button.innerHTML = `${info.icon} ${info.name}<small>CLIQUE PARA USAR</small>`;
    button.addEventListener('click', () => usePower(index));
    container.appendChild(button);
  });
}

function flipCard(cardId) {
  if (!game || game.completed || game.locked || eventOverlay.classList.contains('visible')) return;
  const card = game.cards.find((item) => item.id === cardId);
  if (!card || card.flipped || card.matched || card.blocked) return;
  if (game.selected.length >= 2) return;

  card.flipped = true;
  game.selected.push(card.id);
  playSound('flip');
  updateCardElement(card);

  if (game.selected.length === 1) {
    $('#game-status').textContent = 'Agora encontre o par desta carta.';
    return;
  }

  game.attempts += 1;
  const first = game.cards.find((item) => item.id === game.selected[0]);
  const second = card;
  game.locked = true;
  updateHud();

  if (first.pairId === second.pairId) {
    setTimeout(() => handleMatch(first, second), 520);
  } else {
    setTimeout(() => handleMismatch(first, second), 850);
  }
}

function handleMatch(first, second) {
  if (!game || game.completed) return;
  first.matched = true;
  second.matched = true;
  first.flipped = false;
  second.flipped = false;
  game.selected = [];
  game.locked = false;
  updateCardElement(first);
  updateCardElement(second);
  game.pairsFound += 1;
  game.powerProgress += 1;
  playSound('match');
  $('#game-status').textContent = 'Boa! Você encontrou um par.';
  releaseBlockedCards();
  updateHud();

  if (game.pairsFound >= game.total / 2) {
    finishGame(true);
    return;
  }

  if (game.powerProgress >= 3) {
    game.powerProgress = 0;
    updateHud();
    grantRandomPower();
  }
  maybeTriggerCurse();
}

function handleMismatch(first, second) {
  if (!game || game.completed) return;
  first.flipped = false;
  second.flipped = false;

  game.selected = [];
  game.locked = false;

  updateCardElement(first);
  updateCardElement(second);
  
  releaseBlockedCards();

  if (game.shield) {
    game.shield = false;
    $('#game-status').textContent = 'O escudo Mais uma vez protegeu você!';
    showToast('O escudo foi consumido. Nenhum erro perdido!');
  } else if (game.errorsLeft !== Infinity) {
    game.errorsLeft -= 1;
    playSound('damage');
    $('#game-status').textContent = 'Não formou par. Você perdeu um erro.';
  } else {
    $('#game-status').textContent = 'Não formou par. Tente memorizar as posições.';
    playSound('damage');
  }

  updateHud();
  if (game.errorsLeft !== Infinity && game.errorsLeft <= 0) {
    finishGame(false);
    return;
  }
  maybeTriggerCurse();
}

function maybeTriggerCurse() {
  if (!game || game.completed || eventOverlay.classList.contains('visible')) return;
  if (Math.random() >= 0.124) return;
  const eligible = ['shuffle', 'flip'];
  if (game.cards.filter((card) => !card.matched).length > 2) eligible.push('block');
  const curse = eligible[Math.floor(Math.random() * eligible.length)];
  applyCurse(curse);
}

function applyCurse(curseKey) {
  const info = CURSES[curseKey];
  if (!info || !game) return;
  if (curseKey === 'shuffle') {
    const freeIndexes = [];
    const freeCards = [];
    game.cards.forEach((card, index) => {
      if (!card.matched) { freeIndexes.push(index); freeCards.push(card); }
    });
    const mixed = shuffle(freeCards);
    freeIndexes.forEach((index, position) => { game.cards[index] = mixed[position]; });
    renderBoard();
  } else if (curseKey === 'flip') {
    // A carta surpresa é revelada depois que o jogador fechar o aviso.
  } else if (curseKey === 'block') {
    const remaining = game.cards.filter((card) => !card.matched && !card.flipped);
    const count = remaining.length <= 6 ? 1 : 4;
    game.blockedIds = shuffle(remaining).slice(0, count).map((card) => card.id);
    game.cards.forEach((card) => { card.blocked = game.blockedIds.includes(card.id); updateCardElement(card); });
  }

  playSound('curse');
  showEvent('curse', info.name, info.icon, info.description, () => {
    if (curseKey === 'flip') revealRandomCard();
  });
}

function releaseBlockedCards() {
  if (!game || game.blockedIds.length === 0) return;
  game.cards.forEach((card) => {
    if (game.blockedIds.includes(card.id)) {
      card.blocked = false;
      updateCardElement(card);
    }
  });
  game.blockedIds = [];
  showToast('As cartas bloqueadas foram liberadas.');
}



function revealRandomCard() {
  if (!game || game.completed) return;

  const currentGame = game;

  const candidates = currentGame.cards.filter(
    (card) => !card.matched && !card.flipped && !card.blocked
  );

  if (!candidates.length) return;

  const chosen = candidates[
    Math.floor(Math.random() * candidates.length)
  ];

  chosen.flipped = true;

  // A carta sorteada será a primeira seleção.
  currentGame.selected = [chosen.id];

  // O jogador precisa poder escolher a segunda carta.
  currentGame.locked = false;

  playSound('flip');
  updateCardElement(chosen);

  $('#game-status').textContent =
    'A Virada Mortal escolheu sua primeira carta! Encontre o par!';
  
  updateHud();
}



function grantRandomPower() {
  if (!game) return;
  const keys = Object.keys(POWER_INFO);
  const power = keys[Math.floor(Math.random() * keys.length)];
  game.powers.push(power);
  updatePowerInventory();
  const info = POWER_INFO[power];
  playSound('power');
  showEvent('power', info.name, info.icon, info.description, () => {
    $('#game-status').textContent = `Poder recebido: ${info.name}.`;
  });
}

function usePower(inventoryIndex) {
  if (!game || game.completed || game.locked || eventOverlay.classList.contains('visible')) return;
  const power = game.powers[inventoryIndex];
  if (!power) return;
  const firstCard = game.selected.length === 1 ? game.cards.find((card) => card.id === game.selected[0]) : null;

  if ((power === 'seer' || power === 'eye') && !firstCard) {
    showToast('Vire a primeira carta antes de usar esse poder.');
    return;
  }
  if (power === 'sus' && (game.maxErrors === Infinity || game.errorsLeft >= game.maxErrors)) {
    showToast('Você não precisa recuperar um erro agora.');
    return;
  }

  game.powers.splice(inventoryIndex, 1);
  updatePowerInventory();
  playSound('power');

  if (power === 'sus') {
    game.errorsLeft += 1;
    updateHud();
    $('#game-status').textContent = 'O SUS-pira recuperou um erro permitido!';
    showToast('💚 Você recuperou um erro!');
  } else if (power === 'shield') {
    game.shield = true;
    $('#game-status').textContent = 'Mais uma vez está ativo para sua próxima tentativa errada.';
    showToast('🛡️ Seu próximo erro está protegido.');
  
} else if (power === 'all') {
  const currentGame = game;

  const hidden = currentGame.cards.filter(
    (card) => !card.matched && !card.flipped && !card.blocked
  );

  currentGame.locked = true;

  hidden.forEach((card) => {
    card.flipped = true;
    updateCardElement(card);
  });

  $('#game-status').textContent =
    'Todas as cartas foram reveladas por três segundos!';

  setTimeout(() => {
    // Não interfere em uma nova partida.
    if (game !== currentGame) return;

    hidden.forEach((card) => {
      card.flipped = false;
    });

    currentGame.locked = false;

    hidden.forEach((card) => {
      updateCardElement(card);
    });
  }, 3000);

  } else if (power === 'seer') {
    const partner = game.cards.find((card) => card.pairId === firstCard.pairId && card.id !== firstCard.id && !card.matched);
    if (partner) highlightCards([partner.id], 'hint-good', 2400);
  } else if (power === 'eye') {
    const wrongCards = shuffle(game.cards.filter((card) => !card.matched && card.id !== firstCard.id && card.pairId !== firstCard.pairId)).slice(0, 4);
    highlightCards(wrongCards.map((card) => card.id), 'hint-bad', 2400);
  }
}

function highlightCards(ids, className, duration) {
  ids.forEach((id) => boardElement.querySelector(`[data-card-id="${CSS.escape(id)}"]`)?.classList.add(className));
  showToast(className === 'hint-good' ? '🔮 O par foi destacado!' : '👁️ Estas cartas não formam o par.');
  setTimeout(() => ids.forEach((id) => boardElement.querySelector(`[data-card-id="${CSS.escape(id)}"]`)?.classList.remove(className)), duration);
}

function showEvent(type, title, icon, description, callback) {
  eventCallback = callback || null;
  $('#event-type').textContent = type === 'curse' ? 'MALDIÇÃO DESPERTADA' : 'PODER CONQUISTADO';
  $('#event-title').textContent = title;
  $('#event-icon').textContent = icon;
  $('#event-description').textContent = description;
  eventOverlay.classList.toggle('curse', type === 'curse');
  eventOverlay.classList.add('visible');
  eventOverlay.setAttribute('aria-hidden', 'false');
  $('#event-confirm').focus();
}

function closeEvent() {
  eventOverlay.classList.remove('visible');
  eventOverlay.setAttribute('aria-hidden', 'true');
  const callback = eventCallback;
  eventCallback = null;
  if (typeof callback === 'function') callback();
}

function finishGame(won) {
  if (!game || game.completed) return;
  game.completed = true;
  game.locked = true;
  const resultTitle = $('#result-title');
  $('#result-icon').textContent = won ? '🏆' : '💀';
  $('#result-kicker').textContent = won ? 'VOCÊ CONSEGUIU!' : 'FIM DE JOGO';
  resultTitle.innerHTML = won ? 'MISSION COMPLETE.<br><span>RESPECT.</span>' : 'GAME OVER.<br><span>TRY AGAIN.</span>';
  $('#result-message').textContent = won ? 'Todos os pares foram encontrados. Mandou bem!' : 'Suas tentativas acabaram. O baralho venceu desta vez.';
  $('#result-stats').textContent = `Pares: ${game.pairsFound}/${game.total / 2} · Tentativas: ${game.attempts} · Dificuldade: ${game.difficultyName}`;
  $('#result-actions').hidden = true;
  $('#result-wait').hidden = false;
  playSound(won ? 'win' : 'lose');
  transitionTo('result', () => {
    setTimeout(() => {
      if (currentScreen !== 'result') return;
      $('#result-actions').hidden = false;
      $('#result-wait').hidden = true;
    }, 3000);
  });
}

function goToMenu() {
  game = null;
  transitionTo('menu');
}

function testSound() {
  playSound('damage');
}

function saveVolume(value) {
  currentVolume = Number(value) / 100;
  localStorage.setItem('cm-volume', String(value));
  $('#volume-value').textContent = `${value}%`;
}

// Navegação dos botões principais.
$$('[data-go]').forEach((button) => {
  button.addEventListener('click', () => {
    playSound('click');
    transitionTo(button.dataset.go);
  });
});

// Pequeno som ao passar o mouse em botões.
document.addEventListener('pointerover', (event) => {
  if (event.target.closest('button.menu-button, button.action-button, button.segmented-control button')) playSound('hover');
});

document.addEventListener('click', (event) => {
  if (event.target.closest('button') && !event.target.closest('#game-board button')) playSound('click');
});

$('#start-game').addEventListener('click', startGame);
$('#event-confirm').addEventListener('click', closeEvent);
$('#quit-game').addEventListener('click', () => {
  const shouldQuit = window.confirm('Deseja sair da partida e voltar ao menu? O progresso atual será perdido.');
  if (shouldQuit) goToMenu();
});
$('#back-to-menu').addEventListener('click', goToMenu);
$('#play-again').addEventListener('click', () => startGame());
$('#test-sound').addEventListener('click', testSound);

$('#volume').value = String(Math.round(currentVolume * 100));
saveVolume($('#volume').value);
$('#volume').addEventListener('input', (event) => saveVolume(event.target.value));

const savedTextSize = localStorage.getItem('cm-text-size') || 'medium';
function setTextSize(size) {
  document.body.classList.remove('text-small', 'text-large');
  if (size === 'small') document.body.classList.add('text-small');
  if (size === 'large') document.body.classList.add('text-large');
  $$('[data-text-size]').forEach((button) => button.classList.toggle('selected', button.dataset.textSize === size));
  localStorage.setItem('cm-text-size', size);
}
setTextSize(savedTextSize);
$$('[data-text-size]').forEach((button) => button.addEventListener('click', () => setTextSize(button.dataset.textSize)));

// Atalho Escape fecha o aviso atual; não encerra uma partida sem confirmação.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && eventOverlay.classList.contains('visible')) closeEvent();
});
