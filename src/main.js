import { difficulties, drawStages, remaining } from './gates.js';

const get = id => document.getElementById(id);
const gateButtons = [get('left'), get('right')];
const formulas = [get('left-formula'), get('right-formula')];
const startButton = get('start');
const rules = get('rules');
const dialog = get('dialog');
const progress = get('progress');
const toast = get('toast');
const marker = get('marker');
const review = get('review');
const formatter = new Intl.NumberFormat('zh-CN');
const REQUIRED = 9;
const labels = ['左门', '右门'];

let mode = 'title';
let difficulty;
let stages = [];
let duration = 0;
let frame = 0;
let transition = 0;
let stageIndex = 0;
let population = 50;
let score = 0;
let deadline = 0;
let history = [];
let round = [];
let runner;
let best = 0;
function loadRecord() {
  try {
    best = Number(localStorage.getItem('crowd-calculus-best-' + difficulty.id)) || 0;
  } catch {
    best = 0;
  }
}

function showRecord() {
  const record = get('record');
  record.hidden = best === 0;
  record.textContent = '最高纪录 ' + best + ' / ' + stages.length;
}

function updateProgress() {
  get('correct').textContent = score + ' / ' + stages.length;
  progress.replaceChildren(...stages.map((_, i) => {
    const bar = document.createElement('i');
    const result = history[i];
    if (result) bar.className = result.correct ? 'yes' : 'no';
    else if (i === stageIndex && mode !== 'finished') bar.className = 'current';
    return bar;
  }));
}

function showPopulation(lane = 0) {
  const count = formatter.format(population);
  marker.textContent = count;
  marker.style.left = lane < 0 ? '39%' : lane > 0 ? '61%' : '50%';
  get('population').textContent = count;
  runner?.update(population, lane, mode === 'choosing' || mode === 'resolving');
}

function clock(ms) {
  get('timer').textContent = (ms / 1000).toFixed(2);
  get('time-bar').style.transform = 'scaleX(' + ms / duration + ')';
}

function paintStage() {
  get('topic').textContent = stages[stageIndex].topic;
  get('gate-stage').textContent = 'GATE ' + String(stageIndex + 1).padStart(2, '0') + ' / ' + stages.length;
  for (const [index, button] of gateButtons.entries()) {
    button.classList.remove('best', 'chosen', 'dim');
    button.disabled = mode !== 'choosing';
    const gate = round[index];
    formulas[index].innerHTML = gate.formula;
    formulas[index].classList.toggle('compact', Boolean(gate.context) || gate.formula.length > 19 && !gate.formula.startsWith('<math>'));
    if (gate.context) {
      const context = document.createElement('span');
      context.className = 'gate-context';
      context.textContent = gate.context;
      formulas[index].prepend(context);
    }
  }
  toast.hidden = true;
  updateProgress();
  showPopulation();
}

function tick() {
  if (mode !== 'choosing') return;
  const left = Math.max(0, deadline - performance.now());
  clock(left);
  if (left <= 0) settle(null);
  else frame = requestAnimationFrame(tick);
}

function nextGate() {
  const { gates } = stages[stageIndex];
  round = Math.random() < .5 ? gates : [gates[1], gates[0]];
  mode = 'choosing';
  paintStage();
  deadline = performance.now() + duration;
  clock(duration);
  frame = requestAnimationFrame(tick);
}

function settle(choice) {
  if (mode !== 'choosing') return;
  if (performance.now() >= deadline) choice = null;
  mode = 'resolving';
  clock(choice === null ? 0 : Math.max(0, deadline - performance.now()));
  const previous = population;
  const results = round.map(gate => remaining(gate, previous));
  const highest = Math.max(...results);
  const correct = choice !== null && results[choice] === highest;
  population = choice === null ? Math.floor(previous * .65) : results[choice];
  if (correct) score++;
  const bestSides = labels.filter((_, i) => results[i] === highest).join('、');
  history.push({ correct, choice, bestSides, results, population, note: stages[stageIndex].note });

  for (const [index, button] of gateButtons.entries()) {
    button.disabled = true;
    button.classList.toggle('best', results[index] === highest);
    button.classList.toggle('chosen', choice === index);
    button.classList.toggle('dim', results[index] < highest && choice !== index);
    const detail = document.createElement('span');
    detail.className = 'result-label';
    detail.textContent = formatter.format(results[index]) + ' 人';
    formulas[index].append(detail);
  }

  const delta = population - previous;
  get('change').textContent = (delta > 0 ? '+' : '') + formatter.format(delta) + ' 人';
  toast.textContent = choice === null ? '超时，保留 65%（向下取整）' : correct ? '选对了！' : '最优选择是' + bestSides;
  toast.hidden = false;
  updateProgress();
  showPopulation(choice === null ? 0 : choice === 0 ? -1 : 1);
  transition = setTimeout(() => {
    if (population === 0 || stageIndex === stages.length - 1) {
      finish();
    } else {
      stageIndex++;
      nextGate();
    }
  }, 1150);
}

function openDialog(label, title, description, actionLabel, action) {
  get('dialog-label').textContent = label;
  get('dialog-title').textContent = title;
  get('dialog-copy').textContent = description;
  const button = get('dialog-action');
  button.textContent = actionLabel;
  button.onclick = action;
  if (!dialog.open) dialog.showModal();
}

function finish() {
  mode = 'finished';
  rules.disabled = false;
  runner?.update(population, 0, false);
  startButton.hidden = false;
  startButton.textContent = '再挑战一次';
  const won = population > 0 && score >= REQUIRED && history.length === stages.length;
  if (score > best) {
    best = score;
    try {
      localStorage.setItem('crowd-calculus-best-' + difficulty.id, String(best));
    } catch {
      // Keep the record in memory when persistent storage is unavailable.
    }
  }
  showRecord();
  const title = won ? '挑战成功' : population === 0 ? '队伍全灭' : '挑战失败';
  const description = '选对 ' + score + ' / ' + stages.length + ' 道门，剩余 ' + formatter.format(population) + ' 人。';
  review.replaceChildren(...history.map((entry, index) => {
    const item = document.createElement('li');
    if (!entry.correct) item.className = 'miss';
    const choice = entry.choice === null ? '超时' : '选了' + labels[entry.choice];
    item.textContent = stages[index].topic + '。' + choice + '，剩 ' + formatter.format(entry.population) + ' 人。最高可留 ' +
      formatter.format(Math.max(...entry.results)) + ' 人（' + entry.bestSides + '）。' + entry.note;
    return item;
  }));
  review.hidden = false;
  get('dialog-back').hidden = false;
  openDialog(difficulty.label + ' · RUN REPORT', title, description, '再挑战一次', start);
}

function showTitle() {
  cancelAnimationFrame(frame);
  clearTimeout(transition);
  dialog.close();
  mode = 'title';
  population = 50;
  rules.disabled = false;
  get('game').classList.add('title-mode');
  get('title-screen').hidden = false;
  get('run-interface').hidden = true;
  get('back').hidden = true;
  document.querySelector('.intro').hidden = true;
  document.querySelector('.dashboard').hidden = true;
  showPopulation();
  get('title-heading').focus();
}

function start() {
  dialog.close();
  get('game').classList.remove('title-mode');
  get('title-screen').hidden = true;
  get('run-interface').hidden = false;
  get('back').hidden = false;
  document.querySelector('.intro').hidden = false;
  document.querySelector('.dashboard').hidden = false;
  get('difficulty-name').textContent = difficulty.label + '模式';
  get('difficulty-time').textContent = difficulty.seconds + ' 秒 / 关';
  duration = difficulty.seconds * 1000;
  stages = drawStages(difficulty);
  loadRecord();
  showRecord();
  population = 50;
  score = 0;
  stageIndex = 0;
  history = [];
  get('change').textContent = '初始队伍';
  startButton.hidden = true;
  rules.disabled = true;
  get('run-title').focus();
  nextGate();
}

startButton.onclick = start;
get('back').onclick = showTitle;
get('dialog-back').onclick = showTitle;
for (const option of difficulties) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'mode-card mode-' + option.id;
  card.dataset.mode = option.id;
  const name = document.createElement('strong');
  const time = document.createElement('time');
  const description = document.createElement('small');
  name.textContent = option.label;
  time.dateTime = 'PT' + option.seconds + 'S';
  time.textContent = option.seconds + ' 秒 / 关';
  description.textContent = option.summary;
  card.append(name, time, description);
  card.onclick = () => {
    difficulty = option;
    start();
  };
  get('modes').append(card);
}
rules.onclick = () => {
  review.hidden = true;
  get('dialog-back').hidden = true;
  openDialog('HOW TO PLAY', '限时选一道门',
    '你有 50 名队员。每局从所选难度的题库中抽 12 题，左右门随机交换。点击红门或蓝门，也可以用 A / D 或左右方向键。过门时，算式会给当前人数加减或乘上倍率，结果向下取整。人数较多的一边得一分。超时只保留 65% 的队伍，人数归零即出局。过完 12 道门，并至少得 9 分即通关。人数过多时，画面只显示部分队员。',
    '返回', () => dialog.close());
};
get('close').onclick = () => dialog.close();
for (const [i, button] of gateButtons.entries()) button.onclick = () => settle(i);
window.addEventListener('keydown', event => {
  if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || dialog.open || mode !== 'choosing') return;
  const key = event.key.toLowerCase();
  if (key === 'a' || key === 'arrowleft' || key === 'd' || key === 'arrowright') {
    event.preventDefault();
    settle(key === 'a' || key === 'arrowleft' ? 0 : 1);
  }
});

import('./runner.js').then(({ createRunner }) => {
  runner = createRunner(get('scene'));
  showPopulation();
}).catch(error => console.error('3D renderer unavailable', error));
