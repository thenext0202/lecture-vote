// 1) Google Apps Script 배포 후 받은 웹앱 URL을 아래에 붙여넣기
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwdS2XfqDUL9N1YFN5USs6OtAn4A2xuAUwn8yyG5sEQ4Mmqf7MMC1EybaqF51utWzMxIA/exec';

const STORAGE_KEY = 'lecture-vote-done';

const voteScreen = document.getElementById('vote-screen');
const loadingScreen = document.getElementById('loading-screen');
const doneScreen = document.getElementById('done-screen');
const buttons = document.querySelectorAll('.option-btn');

function showScreen(screen) {
  [voteScreen, loadingScreen, doneScreen].forEach(s => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

async function vote(option) {
  buttons.forEach(b => b.disabled = true);
  showScreen(loadingScreen);

  try {
    const formData = new FormData();
    formData.append('option', option);
    formData.append('timestamp', new Date().toISOString());

    const res = await fetch(SCRIPT_URL, {
      method: 'POST',
      body: formData
    });

    if (!res.ok) throw new Error('Network response not ok');

    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      option,
      at: new Date().toISOString()
    }));

    showScreen(doneScreen);
  } catch (err) {
    console.error('Vote failed:', err);
    alert('투표 전송에 실패했어요. 인터넷 연결을 확인하고 다시 시도해주세요.');
    buttons.forEach(b => b.disabled = false);
    showScreen(voteScreen);
  }
}

function init() {
  if (localStorage.getItem(STORAGE_KEY)) {
    showScreen(doneScreen);
    return;
  }
  buttons.forEach(btn => {
    btn.addEventListener('click', () => vote(btn.dataset.option), { once: false });
  });
}

init();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('service-worker.js').catch(err => {
      console.warn('SW register failed:', err);
    });
  });
}
