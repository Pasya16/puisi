const displayResult = document.getElementById('result');
const displayExp = document.getElementById('expression');
const displayArea = document.getElementById('display-area');
const copyToast = document.getElementById('copy-toast');
const fxPanel = document.getElementById('fx-panel');
const btnFx = document.getElementById('btn-fx');
const btnSound = document.getElementById('btn-sound');
const iconSoundOn = document.getElementById('icon-sound-on');
const iconSoundOff = document.getElementById('icon-sound-off');
const historyDrawer = document.getElementById('history-drawer');
const historyList = document.getElementById('history-list');

let current = '0';
let previous = '';
let operator = null;
let shouldReset = false;
let soundEnabled = true;
let history = JSON.parse(localStorage.getItem('calcsyaa_history') || '[]');

// Efek suara klik mekanikal lembut (Web Audio API)
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playClick(type = 'normal') {
    if (!soundEnabled) return;
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(type === 'eq' ? 520 : type === 'op' ? 420 : 340, now);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.045);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.05);
}

function formatNumber(numStr) {
    if (numStr === 'Error') return 'Error';
    const [intPart, decPart] = numStr.split('.');
    const formattedInt = Number(intPart).toLocaleString('id-ID');
    return decPart !== undefined ? `${formattedInt},${decPart}` : formattedInt;
}

function updateDisplay() {
    displayResult.textContent = formatNumber(current);
    const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    displayExp.textContent = operator ? `${formatNumber(previous)} ${opSymbols[operator]}` : '';
}

function inputNumber(num) {
    if (current === 'Error' || shouldReset) {
        current = num === '.' ? '0.' : num;
        shouldReset = false;
        return;
    }
    if (num === '.' && current.includes('.')) return;
    if (current === '0' && num !== '.') {
        current = num;
    } else if (current.length < 14) {
        current += num;
    }
}

function chooseOperator(op) {
    if (current === 'Error') return;
    if (operator && !shouldReset) calculate();
    previous = current;
    operator = op;
    shouldReset = true;
}

function calculate() {
    if (!operator || shouldReset) return;
    const a = parseFloat(previous);
    const b = parseFloat(current);
    let res;

    switch (operator) {
        case '+': res = a + b; break;
        case '-': res = a - b; break;
        case '*': res = a * b; break;
        case '/': res = b === 0 ? 'Error' : a / b; break;
    }

    const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    const expText = `${formatNumber(previous)} ${opSymbols[operator]} ${formatNumber(current)}`;

    current = res === 'Error' ? 'Error' : String(Number(res.toFixed(10)));
    operator = null;
    shouldReset = true;

    if (current !== 'Error') {
        addHistory(expText, formatNumber(current), current);
    }
}

function handleAction(action) {
    if (action === 'clear') {
        current = '0';
        previous = '';
        operator = null;
        shouldReset = false;
    } else if (action === 'delete') {
        if (shouldReset || current === 'Error') {
            current = '0';
            shouldReset = false;
        } else {
            current = current.length > 1 ? current.slice(0, -1) : '0';
        }
    } else if (action === 'percent') {
        if (current !== 'Error') current = String(parseFloat(current) / 100);
    } else if (action === 'sign') {
        if (current !== 'Error' && current !== '0') {
            current = current.startsWith('-') ? current.slice(1) : '-' + current;
        }
    } else if (action === 'equals') {
        calculate();
    }
}

function handleFx(fn) {
    if (current === 'Error') return;
    const val = parseFloat(current);
    let res;
    switch (fn) {
        case 'sin': res = Math.sin((val * Math.PI) / 180); break;
        case 'cos': res = Math.cos((val * Math.PI) / 180); break;
        case 'tan': res = Math.tan((val * Math.PI) / 180); break;
        case 'sqrt': res = val < 0 ? 'Error' : Math.sqrt(val); break;
        case 'sq': res = val * val; break;
        case 'log': res = val <= 0 ? 'Error' : Math.log10(val); break;
        case 'pi': res = Math.PI; break;
        case 'inv': res = val === 0 ? 'Error' : 1 / val; break;
    }
    current = res === 'Error' ? 'Error' : String(Number(res.toFixed(10)));
    shouldReset = true;
}

// Toggle Dark Mode
const btnTheme = document.getElementById('btn-theme');
const iconMoon = document.getElementById('icon-moon');
const iconSun = document.getElementById('icon-sun');

function applyTheme(isDark) {
    document.body.classList.toggle('dark', isDark);
    iconMoon.classList.toggle('hidden', isDark);
    iconSun.classList.toggle('hidden', !isDark);
}

const savedTheme = localStorage.getItem('calcsyaa_theme') === 'dark';
applyTheme(savedTheme);

btnTheme.addEventListener('click', () => {
    playClick('normal');
    const isDark = !document.body.classList.contains('dark');
    applyTheme(isDark);
    localStorage.setItem('calcsyaa_theme', isDark ? 'dark' : 'light');
});

// Riwayat Hitungan
function addHistory(exp, formattedRes, rawRes) {
    history.unshift({ exp, formattedRes, rawRes });
    if (history.length > 25) history.pop();
    localStorage.setItem('calcsyaa_history', JSON.stringify(history));
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<li class="history-empty">Belum ada hitungan</li>';
        return;
    }
    historyList.innerHTML = history
        .map(
            (item) => `
      <li class="history-item" data-raw="${item.rawRes}">
        <div class="h-exp">${item.exp}</div>
        <div class="h-res">= ${item.formattedRes}</div>
      </li>`
        )
        .join('');
}

// Event Listeners
document.querySelectorAll('.key').forEach((btn) => {
    btn.addEventListener('click', () => {
        if (btn.dataset.num) {
            playClick('normal');
            inputNumber(btn.dataset.num);
        } else if (btn.dataset.op) {
            playClick('op');
            chooseOperator(btn.dataset.op);
        } else if (btn.dataset.action) {
            playClick(btn.dataset.action === 'equals' ? 'eq' : 'op');
            handleAction(btn.dataset.action);
        } else if (btn.dataset.fx) {
            playClick('op');
            handleFx(btn.dataset.fx);
        }
        updateDisplay();
    });
});

// Salin hasil saat layar diklik
displayArea.addEventListener('click', () => {
    navigator.clipboard.writeText(current);
    copyToast.classList.add('show');
    setTimeout(() => copyToast.classList.remove('show'), 1200);
});

// Toggle Scientific & Suara & Riwayat
btnFx.addEventListener('click', () => {
    fxPanel.classList.toggle('hidden');
    btnFx.classList.toggle('active');
});

btnSound.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    iconSoundOn.classList.toggle('hidden', !soundEnabled);
    iconSoundOff.classList.toggle('hidden', soundEnabled);
});

document.getElementById('btn-history').addEventListener('click', () => {
    historyDrawer.classList.add('open');
});

document.getElementById('btn-close-history').addEventListener('click', () => {
    historyDrawer.classList.remove('open');
});

document.getElementById('btn-clear-history').addEventListener('click', () => {
    history = [];
    localStorage.removeItem('calcsyaa_history');
    renderHistory();
});

historyList.addEventListener('click', (e) => {
    const item = e.target.closest('.history-item');
    if (!item) return;
    current = item.dataset.raw;
    shouldReset = true;
    updateDisplay();
    historyDrawer.classList.remove('open');
});

// Dukungan Keyboard Fisik
document.addEventListener('keydown', (e) => {
    let selector = '';
    if ((e.key >= '0' && e.key <= '9') || e.key === '.') {
        inputNumber(e.key);
        playClick('normal');
        selector = `.key[data-num="${e.key}"]`;
    } else if (e.key === ',') {
        inputNumber('.');
        playClick('normal');
        selector = `.key[data-num="."]`;
    } else if (['+', '-', '*', '/'].includes(e.key)) {
        chooseOperator(e.key);
        playClick('op');
        selector = `.key[data-op="${e.key}"]`;
    } else if (e.key === 'Enter' || e.key === '=') {
        e.preventDefault();
        handleAction('equals');
        playClick('eq');
        selector = `.key[data-action="equals"]`;
    } else if (e.key === 'Backspace') {
        handleAction('delete');
        playClick('op');
        selector = `.key[data-action="delete"]`;
    } else if (e.key === 'Escape') {
        handleAction('clear');
        playClick('op');
        selector = `.key[data-action="clear"]`;
    } else if (e.key === '%') {
        handleAction('percent');
        playClick('op');
        selector = `.key[data-action="percent"]`;
    }

    if (selector) {
        const keyEl = document.querySelector(selector);
        if (keyEl) {
            keyEl.classList.add('pressed');
            setTimeout(() => keyEl.classList.remove('pressed'), 100);
        }
        updateDisplay();
    }
});

renderHistory();
updateDisplay();