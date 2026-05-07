const MODES = {
  pomodoro: { time: 25, name: '专注' },
  shortBreak: { time: 5, name: '短休息' },
  longBreak: { time: 15, name: '长休息' }
};

let currentMode = 'pomodoro';
let totalSeconds = MODES.pomodoro.time * 60;
let remainingSeconds = totalSeconds;
let isRunning = false;
let intervalId = null;
let completedSessions = 0;

const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const toggleBtn = document.getElementById('toggleBtn');
const resetBtn = document.getElementById('resetBtn');
const modeBtns = document.querySelectorAll('.mode-btn');
const progressFill = document.querySelector('.progress-ring-fill');
const completedCountEl = document.getElementById('completedCount');

const CIRCUMFERENCE = 2 * Math.PI * 120;
progressFill.style.strokeDasharray = `${CIRCUMFERENCE} ${CIRCUMFERENCE}`;
progressFill.style.strokeDashoffset = 0;

const COMPLETE_SOUND = new Audio(
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEAQB8AAEAfAAABAAgAAABmYWN0BAAAAAAAAABkYXRhAAAAAA=='
);

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return {
    minutes: m.toString().padStart(2, '0'),
    seconds: s.toString().padStart(2, '0')
  };
}

function setRunning(nextIsRunning) {
  isRunning = nextIsRunning;
  toggleBtn.textContent = nextIsRunning ? '暂停' : remainingSeconds === totalSeconds ? '开始' : '继续';
  toggleBtn.classList.toggle('active', nextIsRunning);
}

function updateDisplay() {
  const { minutes, seconds } = formatTime(remainingSeconds);
  minutesEl.textContent = minutes;
  secondsEl.textContent = seconds;

  const progress = remainingSeconds / totalSeconds;
  const offset = CIRCUMFERENCE * (1 - progress);
  progressFill.style.strokeDashoffset = offset;

  document.title = isRunning
    ? `${minutes}:${seconds} - ${MODES[currentMode].name}`
    : '番茄钟';
}

function onComplete() {
  pause();
  if (currentMode === 'pomodoro') {
    completedSessions++;
    completedCountEl.textContent = completedSessions;
  }
  window.electronAPI?.timerComplete?.(MODES[currentMode].name);
  COMPLETE_SOUND.currentTime = 0;
  COMPLETE_SOUND.play().catch(() => {});
}

function tick() {
  if (remainingSeconds > 0) {
    remainingSeconds--;
    updateDisplay();
  } else {
    onComplete();
  }
}

function start() {
  if (isRunning) return;
  setRunning(true);
  intervalId = setInterval(tick, 1000);
}

function pause() {
  if (!isRunning) return;
  setRunning(false);
  if (intervalId != null) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

function reset() {
  pause();
  remainingSeconds = totalSeconds;
  setRunning(false);
  updateDisplay();
}

function switchMode(mode) {
  if (!MODES[mode]) return;
  currentMode = mode;
  totalSeconds = MODES[mode].time * 60;
  reset();
}

toggleBtn.addEventListener('click', () => {
  if (isRunning) {
    pause();
  } else {
    start();
  }
});

resetBtn.addEventListener('click', reset);

modeBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    modeBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    switchMode(btn.dataset.mode);
  });
});

updateDisplay();
