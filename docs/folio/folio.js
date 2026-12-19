const zh = document.documentElement.lang === 'zh-CN';
const paths = document.getElementById('paths');
const statusText = paths.querySelector('[role=status]');
const tracks = paths.querySelectorAll('.track');

function show(track, step) {
  track.dataset.count = step;
  const total = track.querySelector('.total');
  total.textContent = step;
  total.setAttribute('aria-label', zh ? `${step} 条通知` : `${step} notification${step === 1 ? '' : 's'}`);
  track.querySelector('button').setAttribute('aria-disabled', String(step === 2));
  for (const state of track.querySelectorAll('.state')) {
    state.classList.toggle('current', Number(state.dataset.step) === step);
  }
}

for (const track of tracks) {
  show(track, 0);
  const button = track.querySelector('button');
  button.addEventListener('click', () => {
    const step = Number(track.dataset.count) + 1;
    if (step > 2) return;
    show(track, step);
    const state = track.querySelector('.current').textContent;
    statusText.textContent = zh
      ? `${button.textContent}，第 ${step} 次，${state}，${step} 条通知。`
      : `${button.textContent}, click ${step}, ${state}, ${step} notification${step === 2 ? 's' : ''}.`;
  });
}
document.getElementById('reset').addEventListener('click', () => {
  for (const track of tracks) show(track, 0);
  statusText.textContent = zh ? '已重置为未读，通知数归零。' : 'Reset to unread, no notifications.';
});

const modes = document.querySelectorAll('[data-mode]');
for (const button of modes) {
  button.addEventListener('click', () => {
    const draft = button.dataset.mode === 'draft';
    document.getElementById('draft').hidden = !draft;
    document.getElementById('article').hidden = draft;
    paths.hidden = button.dataset.mode !== 'illustrated';
    for (const item of modes) item.setAttribute('aria-pressed', String(button === item));
    const compare = document.getElementById('compare');
    if (compare.getBoundingClientRect().top < 0) compare.scrollIntoView();
  });
}

for (const button of document.querySelectorAll('.copy')) {
  const label = button.textContent;
  let timer;
  button.addEventListener('click', async () => {
    const code = button.nextElementSibling;
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = zh ? '已复制' : 'Copied';
    } catch {
      window.getSelection().selectAllChildren(code);
      button.textContent = zh ? '请手动复制' : 'Copy manually';
    }
    document.querySelector('#install [role=status]').textContent = button.textContent;
    clearTimeout(timer);
    timer = setTimeout(() => { button.textContent = label; }, 2400);
  });
}

// Keep the final row of the poster clear of the browser's controls until play.
const video = document.querySelector('.player video');
if (video) {
  const play = video.nextElementSibling;
  video.controls = false;
  play.hidden = false;
  function revealControls() {
    video.controls = true;
    play.hidden = true;
  }
  video.addEventListener('play', revealControls, { once: true });
  play.addEventListener('click', () => {
    revealControls();
    video.focus();
    video.play().catch(() => video.focus());
  });
}
