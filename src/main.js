import { boards } from './boards.js';

const panel = document.querySelector('#panel');
const label = document.querySelector('#panel-label');
const title = document.querySelector('#panel-title');
const copy = document.querySelector('#panel-copy');
const answers = document.querySelector('#answers');
const feedback = document.querySelector('#feedback');
const action = document.querySelector('#action');
const stations = [...document.querySelectorAll('.station')];
const status = document.querySelector('#world-status');
const solved = new Set();
let park;

function renderProgress() {
  document.querySelector('#count').textContent = solved.size + ' / ' + boards.length;
  status.textContent = solved.size === boards.length ? 'PARK COMPLETE' : 'PARK OPEN';
  for (const [index, station] of stations.entries()) {
    const decoded = solved.has(index);
    station.querySelector('small').textContent = decoded ? 'DECODED' : 'BILLBOARD 0' + (index + 1);
    station.querySelector('.station-arrow').textContent = decoded ? '+' : '›';
    park?.mark(index, decoded);
  }
}

function openPanel(heading, name, description, buttonText = 'Back to the park') {
  label.textContent = heading;
  title.textContent = name;
  copy.textContent = description;
  feedback.textContent = '';
  answers.replaceChildren();
  action.textContent = buttonText;
  action.hidden = false;
  action.onclick = () => panel.close();
  if (!panel.open) panel.showModal();
}

function complete() {
  openPanel('3 / 3 ADS DECODED', 'Park complete!', 'You spotted social pressure, celebrity endorsement, and urgency. Next time you see an ad, ask what it wants you to feel and what evidence it gives you.', 'Play again');
  action.onclick = () => {
    solved.clear();
    park?.reset();
    renderProgress();
    panel.close();
  };
  action.focus();
}

function inspect(index) {
  const board = boards[index];
  if (solved.has(index)) {
    openPanel('BILLBOARD DECODED', board.name, board.explanation);
    return;
  }
  openPanel('BILLBOARD 0' + (index + 1), board.name, board.question);
  action.hidden = true;
  for (const [choice, answer] of board.answers.entries()) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer';
    button.textContent = answer;
    button.onclick = () => {
      if (choice !== board.correct) {
        button.classList.add('incorrect');
        feedback.textContent = 'Try again. Think about what the highlighted words are asking you to believe or do.';
        return;
      }
      solved.add(index);
      renderProgress();
      button.classList.add('correct');
      for (const option of answers.children) option.disabled = true;
      feedback.textContent = board.explanation;
      action.hidden = false;
      if (solved.size === boards.length) {
        action.textContent = 'Finish the game';
        action.onclick = complete;
      }
      action.focus();
    };
    answers.append(button);
  }
  answers.firstElementChild.focus();
}

for (const [index, station] of stations.entries()) station.onclick = () => inspect(index);
document.querySelector('#close').onclick = () => panel.close();
document.querySelector('#help').onclick = () => {
  openPanel('FIELD GUIDE', 'How to play', 'Click a billboard or use its card below the park. You can also walk with WASD or the arrow keys and press E near a billboard. Answer all three questions to complete the park.');
  if (solved.size === boards.length) {
    action.textContent = 'View results';
    action.onclick = complete;
  }
};

const host = document.querySelector('#scene');
import('./park.js').then(({ createPark }) => {
  park = createPark(host, boards, inspect, () => panel.open);
  renderProgress();
}).catch(error => {
  console.error(error);
  status.textContent = '3D VIEW UNAVAILABLE';
  document.querySelector('.hint').textContent = 'Use the billboard cards below to play.';
  document.querySelector('.movement').hidden = true;
});
