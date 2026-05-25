const set1 = [
    { eng: "create", esp: "Crear", img: "🎨" },
    { eng: "data", esp: "Datos", img: "📊" },
    { eng: "device", esp: "Dispositivo", img: "📱" },
    { eng: "invention", esp: "Invento", img: "💡" },
    { eng: "machine", esp: "Máquina", img: "⚙️" },
    { eng: "rare", esp: "Raro / Escaso", img: "💎" },
    { eng: "research", esp: "Investigación", img: "🔬" },
    { eng: "technology", esp: "Tecnología", img: "🚀" },
    { eng: "application", esp: "Aplicación", img: "💻" },
    { eng: "automatic", esp: "Automático", img: "🤖" },
    { eng: "decision", esp: "Decisión", img: "🔀" },
    { eng: "digital", esp: "Digital", img: "🔢" },
    { eng: "download", esp: "Descargar", img: "📥" },
    { eng: "process", esp: "Proceso", img: "🔄" },
    { eng: "screen", esp: "Pantalla", img: "🖥️" },
    { eng: "upload", esp: "Subir archivo", img: "📤" }
];

const set2 = [
    { eng: "browse", esp: "Navegar", img: "🌐" },
    { eng: "errands", esp: "Mandados / Tareas", img: "🏃‍♂️" },
    { eng: "improve", esp: "Mejorar", img: "📈" },
    { eng: "know", esp: "Saber / Conocer", img: "🧠" },
    { eng: "latest", esp: "Lo último / Reciente", img: "🆕" },
    { eng: "plans", esp: "Planes", img: "📅" },
    { eng: "project", esp: "Proyecto", img: "📁" },
    { eng: "sure", esp: "Seguro", img: "✅" },
    { eng: "able", esp: "Capaz", img: "💪" },
    { eng: "access", esp: "Acceso", img: "🔑" },
    { eng: "area", esp: "Área / Zona", img: "🗺️" },
    { eng: "available", esp: "Disponible", img: "🟢" },
    { eng: "change", esp: "Cambiar", img: "🔀" },
    { eng: "control", esp: "Control", img: "🎮" },
    { eng: "develop", esp: "Desarrollar", img: "🛠️" },
    { eng: "engineer", esp: "Ingeniero/a", img: "👷" },
    { eng: "automatically", esp: "Automáticamente", img: "⚡" }
];

let currentVocabulary = [];
let cards = [];
let flippedCards = [];
let moves = 0;
let matches = 0;
let canFlip = false;
let timerInterval = null;
let timeLeft = 0;
let isPracticeMode = false;

function formatTime(seconds) {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

function startGame() {
    document.getElementById('config-panel').querySelectorAll('select, button').forEach(el => el.disabled = true);

    const setVal = document.getElementById('set-select').value;
    const timeVal = parseInt(document.getElementById('time-select').value);
    
    currentVocabulary = (setVal === "1") ? set1 : set2;
    timeLeft = timeVal;
    isPracticeMode = (timeVal === 0);

    cards = [];
    flippedCards = [];
    moves = 0;
    matches = 0;
    document.getElementById('moves').innerText = moves;
    document.getElementById('matches').innerText = matches;
    document.getElementById('total-matches').innerText = currentVocabulary.length;
    
    const timerDisplay = document.getElementById('timer');
    timerDisplay.classList.remove('warning');
    timerDisplay.innerText = isPracticeMode ? "Libre" : formatTime(timeLeft);

    currentVocabulary.forEach((item, index) => {
        cards.push({ id: index, type: 'eng', content: item.eng, matchId: index });
        cards.push({ id: index, type: 'esp', content: item.esp, img: item.img, matchId: index });
    });

    for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
    }

    const grid = document.getElementById('game-grid');
    grid.innerHTML = '';

    cards.forEach((card, index) => {
        const cardElement = document.createElement('div');
        cardElement.classList.add('card', 'flipped');
        cardElement.dataset.index = index;

        const inner = document.createElement('div');
        inner.classList.add('card-inner');

        const back = document.createElement('div');
        back.classList.add('card-back');
        back.innerText = "❓";

        const front = document.createElement('div');
        if (card.type === 'eng') {
            front.classList.add('card-front', 'eng');
            front.innerHTML = `<div class="word">${card.content}</div><span class="type-tag">EN</span>`;
        } else {
            front.classList.add('card-front', 'esp');
            front.innerHTML = `<div class="illustration">${card.img}</div><div class="word">${card.content}</div><span class="type-tag">ES</span>`;
        }

        inner.appendChild(back);
        inner.appendChild(front);
        cardElement.appendChild(inner);
        
        cardElement.addEventListener('click', () => flipCard(cardElement, index));
        grid.appendChild(cardElement);
    });

    canFlip = false;
    let countdownPreview = 5;
    timerDisplay.innerText = `Memoriza (${countdownPreview}s)`;

    let previewInterval = setInterval(() => {
        countdownPreview--;
        if(countdownPreview > 0) {
            timerDisplay.innerText = `Memoriza (${countdownPreview}s)`;
        } else {
            clearInterval(previewInterval);
            
            document.querySelectorAll('.card').forEach(cardEl => {
                cardEl.classList.remove('flipped');
            });
            
            canFlip = true;
            if (!isPracticeMode) {
                timerDisplay.innerText = formatTime(timeLeft);
                startTimer();
            } else {
                timerDisplay.innerText = "Libre";
            }
        }
    }, 1000);
}

function startTimer() {
    const timerDisplay = document.getElementById('timer');
    timerInterval = setInterval(() => {
        timeLeft--;
        timerDisplay.innerText = formatTime(timeLeft);

        if (timeLeft <= 15) {
            timerDisplay.classList.add('warning');
        }

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            endGame(false);
        }
    }, 1000);
}

function flipCard(cardElement, index) {
    if (!canFlip || cardElement.classList.contains('flipped') || cardElement.classList.contains('matched')) return;

    cardElement.classList.add('flipped');
    flippedCards.push({ element: cardElement, data: cards[index] });

    if (flippedCards.length === 2) {
        moves++;
        document.getElementById('moves').innerText = moves;
        canFlip = false;
        checkMatch();
    }
}

function checkMatch() {
    const [card1, card2] = flippedCards;

    if (card1.data.matchId === card2.data.matchId && card1.data.type !== card2.data.type) {
        card1.element.classList.add('matched');
        card2.element.classList.add('matched');
        matches++;
        document.getElementById('matches').innerText = matches;
        flippedCards = [];
        canFlip = true;

        if (matches === currentVocabulary.length) {
            clearInterval(timerInterval);
            setTimeout(() => endGame(true), 500);
        }
    } else {
        setTimeout(() => {
            card1.element.classList.remove('flipped');
            card2.element.classList.remove('flipped');
            flippedCards = [];
            canFlip = true;
        }, 1000);
    }
}

function endGame(isVictory) {
    canFlip = false;
    const overlay = document.getElementById('overlay-screen');
    const title = document.getElementById('overlay-title');
    const status = document.getElementById('overlay-status');
    const details = document.getElementById('overlay-details');

    if (isVictory) {
        title.innerText = "¡FELICIDADES!";
        status.innerText = "¡VICTORIA!";
        status.className = "overlay-subtitle overlay-success";
        details.innerText = `Lograste encontrar todas las parejas en ${moves} movimientos${isPracticeMode ? '.' : ' faltando ' + formatTime(timeLeft) + ' en el reloj.'}`;
    } else {
        title.innerText = "TIME's UP";
        status.innerText = "GAME OVER";
        status.className = "overlay-subtitle";
        details.innerText = `Se agotó el tiempo asignado. Conseguiste ${matches} de ${currentVocabulary.length} parejas con ${moves} movimientos.`;
        
        document.querySelectorAll('.card').forEach(cardEl => {
            if(!cardEl.classList.contains('matched')) {
                cardEl.classList.add('flipped');
            }
        });
    }

    overlay.classList.add('active');
}

function closeOverlay() {
    document.getElementById('overlay-screen').classList.remove('active');
    document.getElementById('config-panel').querySelectorAll('select, button').forEach(el => el.disabled = false);
    document.getElementById('timer').innerText = "--:--";
    document.getElementById('timer').classList.remove('warning');
}