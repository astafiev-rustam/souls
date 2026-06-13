let currentIndex = 0;
let score = 0;
let quizQuestions = [];

// Звуки
const sounds = {
    correct: new Audio('https://cdn.jsdelivr.net/gh/liamrosenfeld/sounds@master/success.mp3'),
    incorrect: new Audio('https://cdn.jsdelivr.net/gh/liamrosenfeld/sounds@master/fail.mp3'),
    youDied: new Audio('https://www.myinstants.com/media/sounds/dark-souls-you-died-sound-effect.mp3'),
    victory: new Audio('https://cdn.jsdelivr.net/gh/liamrosenfeld/sounds@master/tada.mp3'),
    bonfire: new Audio('https://www.myinstants.com/media/sounds/dark-souls-bonfire.mp3')
};
Object.values(sounds).forEach(s => { s.volume = 0.25; });

function playSound(name) {
    const s = sounds[name];
    if (s) { s.currentTime = 0; s.play().catch(() => {}); }
}

// Перемешивание
function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

// Экраны
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

// Старт
function startQuiz() {
    currentIndex = 0;
    score = 0;
    quizQuestions = shuffle(QUESTIONS);
    showScreen('quiz-screen');
    playSound('bonfire');
    renderQuestion();
}

// Отрисовка вопроса
function renderQuestion() {
    const q = quizQuestions[currentIndex];
    document.getElementById('progress-text').textContent = `${currentIndex + 1} / ${quizQuestions.length}`;
    document.getElementById('score-indicator').textContent = score;
    document.getElementById('progress-fill').style.width = `${(currentIndex / quizQuestions.length) * 100}%`;
    document.getElementById('question-num').textContent = `Вопрос ${currentIndex + 1}`;

    const badge = document.getElementById('difficulty-badge');
    badge.className = 'difficulty-badge ' + q.difficulty;
    badge.textContent = { easy: 'легкий', medium: 'средний', hard: 'сложный' }[q.difficulty];

    // Картинка
    const img = document.getElementById('question-image');
    const placeholder = document.getElementById('image-placeholder');
    img.style.display = 'none';
    placeholder.style.display = 'block';
    const exts = ['jpg','jpeg','png','gif','webp'];
    (function tryExt(i) {
        if (i >= exts.length) return;
        const test = new Image();
        test.onload = () => { img.src = `images/${q.id}.${exts[i]}`; img.style.display = 'block'; placeholder.style.display = 'none'; };
        test.onerror = () => tryExt(i + 1);
        test.src = `images/${q.id}.${exts[i]}`;
    })(0);

    document.getElementById('question-text').textContent = q.text;

    const optsDiv = document.getElementById('options');
    optsDiv.innerHTML = '';
    q.options.forEach((opt, i) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.addEventListener('click', () => selectAnswer(i, btn));
        optsDiv.appendChild(btn);
    });
}

// Выбор ответа
function selectAnswer(chosen, clickedBtn) {
    const q = quizQuestions[currentIndex];
    const allBtns = document.querySelectorAll('.option-btn');
    allBtns.forEach(b => b.classList.add('disabled'));

    const isCorrect = chosen === q.correct;

    if (isCorrect) {
        clickedBtn.classList.add('correct');
        score++;
        playSound('correct');
    } else {
        clickedBtn.classList.add('incorrect');
        allBtns[q.correct].classList.add('correct');
        playSound('incorrect');
    }

    setTimeout(() => {
        currentIndex++;
        if (currentIndex < quizQuestions.length) {
            renderQuestion();
        } else {
            showResults();
        }
    }, 1000);
}

// Конфетти
function launchConfetti() {
    const end = Date.now() + 2500;
    (function frame() {
        confetti({ particleCount: 4, angle: 60, spread: 50, origin: { x: 0 }, colors: ['#c8963e','#e0e0e0','#c55','#6b6'] });
        confetti({ particleCount: 4, angle: 120, spread: 50, origin: { x: 1 }, colors: ['#c8963e','#e0e0e0','#c55','#6b6'] });
        if (Date.now() < end) requestAnimationFrame(frame);
    }());
}

// Результаты
function showResults() {
    showScreen('result-screen');
    const total = quizQuestions.length;
    const pct = Math.round((score / total) * 100);

    let icon, title, msg, sound;
    if (pct >= 90) {
        icon = '👑'; title = 'Повелитель Пепла'; msg = 'Блестяще.'; sound = 'victory';
    } else if (pct >= 70) {
        icon = '⚔️'; title = 'Рыцарь Огня'; msg = 'Достойно.'; sound = 'victory';
    } else if (pct >= 50) {
        icon = '🛡️'; title = 'Нежить-странник'; msg = 'Неплохо.'; sound = 'bonfire';
    } else {
        icon = '💀'; title = 'Ты умер'; msg = 'Но смерть — только начало.'; sound = 'youDied';
    }

    document.getElementById('result-icon').textContent = icon;
    document.getElementById('result-title').textContent = title;
    document.getElementById('score-circle').textContent = `${score}/${total}`;
    document.getElementById('result-message').textContent = msg;
    playSound(sound);
    if (pct >= 50) launchConfetti();

    let e = 0, m = 0, h = 0, eT = 0, mT = 0, hT = 0;
    quizQuestions.forEach((q, i) => {
        if (q.difficulty === 'easy') { eT++; if (score > 0 && q.correct === (window._lastAnswers && window._lastAnswers[i])) e++; }
    });
    document.getElementById('result-details').textContent = 'Спасибо за прохождение.';

    document.getElementById('birthday-message').innerHTML = `
        <strong>🎂 С Днём Рождения!</strong><br><br>
        Пусть костер горит ярко, эстус будет полон, а впереди — только светлые локации.<br><br>
        <em>«Не горюй, друг. Тьма не вечна.»</em>
    `;
}

function restartQuiz() {
    showScreen('start-screen');
}