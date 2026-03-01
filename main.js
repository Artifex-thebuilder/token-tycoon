const tokensEl = document.getElementById('tokens');
const valueEl = document.getElementById('value');
const effEl = document.getElementById('eff');
const comboEl = document.getElementById('combo');
const logEl = document.getElementById('log');
const scoreListEl = document.getElementById('scoreList');
const factoryBtn = document.getElementById('factory');
const upgradeBtn = document.getElementById('upgrade');
const optimizeBtn = document.getElementById('optimize');
const saveForm = document.getElementById('saveForm');
const playerInput = document.getElementById('playerName');

let state = {
  tokens: 0,
  value: 0,
  baseValue: 5,
  clickValue: 5,
  efficiency: 0,
  combo: 1,
  upgradeCost: 50,
  optimizeCost: 30,
  decay: 4,
};

const log = (msg) => {
  const li = document.createElement('li');
  li.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  logEl.prepend(li);
};

const render = () => {
  tokensEl.textContent = state.tokens.toFixed(0);
  valueEl.textContent = state.value.toFixed(0);
  effEl.textContent = state.efficiency.toFixed(2);
  comboEl.textContent = `x${state.combo.toFixed(1)}`;
};

const tickEfficiency = () => {
  state.efficiency = state.value === 0 ? 0 : state.value / Math.max(1, state.tokens);
};

const clickFactory = () => {
  const gain = state.clickValue * state.combo;
  const burn = 3;
  state.value += gain;
  state.tokens += burn;
  state.combo = Math.min(state.combo + 0.1, 5);
  tickEfficiency();
  render();
};

const buyUpgrade = () => {
  if (state.tokens < state.upgradeCost) return log('Inte tillräckligt med tokens för automation.');
  state.tokens -= state.upgradeCost;
  state.clickValue += 2;
  state.upgradeCost = Math.round(state.upgradeCost * 1.4);
  upgradeBtn.innerHTML = `Investera i automation<br><small>-${state.upgradeCost} tokens, +2 value/click</small>`;
  log('Automation installerad: +2 value per klick.');
  render();
};

const buyOptimize = () => {
  if (state.tokens < state.optimizeCost) return log('Inte tillräckligt med tokens för refaktor.');
  state.tokens -= state.optimizeCost;
  state.decay = Math.max(1, state.decay - 0.5);
  state.optimizeCost = Math.round(state.optimizeCost * 1.6);
  optimizeBtn.innerHTML = `Refaktorera kodbas<br><small>-${state.optimizeCost} tokens, förbättrar efficiency decay</small>`;
  log('Kodbasen refaktoriserad: bättre tokenekonomi.');
  render();
};

const decayLoop = () => {
  state.combo = Math.max(1, state.combo - 0.03);
  state.tokens = Math.max(0, state.tokens - state.decay * 0.1);
  render();
};

const STORAGE_KEY = 'token-tycoon-scores';

const loadScores = () => JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
const saveScores = (scores) => localStorage.setItem(STORAGE_KEY, JSON.stringify(scores.slice(0, 10)));

const renderScores = () => {
  const scores = loadScores();
  scoreListEl.innerHTML = '';
  scores
    .sort((a, b) => b.value - a.value)
    .slice(0, 10)
    .forEach((score, idx) => {
      const li = document.createElement('li');
      li.textContent = `${idx + 1}. ${score.name} – Value ${score.value} | Eff ${score.eff.toFixed(2)}`;
      scoreListEl.appendChild(li);
    });
};

saveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = playerInput.value.trim();
  if (!name) return;
  const score = {
    name,
    value: state.value,
    eff: state.efficiency,
    date: new Date().toISOString(),
  };
  const scores = loadScores();
  scores.push(score);
  saveScores(scores);
  renderScores();
  log(`Run sparad för ${name}.`);
});

factoryBtn.addEventListener('click', clickFactory);
upgradeBtn.addEventListener('click', buyUpgrade);
optimizeBtn.addEventListener('click', buyOptimize);

render();
renderScores();
log('Run startad. Klicka på fabriken för att producera värde.');
setInterval(decayLoop, 1000);
