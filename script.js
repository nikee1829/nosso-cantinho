const welcome = document.getElementById('welcome');
const siteContent = document.getElementById('siteContent');
const enterButton = document.getElementById('enterButton');
const musicButton = document.getElementById('musicButton');
const musicInput = document.getElementById('musicInput');
const backgroundMusic = document.getElementById('backgroundMusic');
const photoInput = document.getElementById('photoInput');
const photoGrid = document.getElementById('photoGrid');
const toast = document.getElementById('toast');

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2800);
}

enterButton.addEventListener('click', () => {
  welcome.classList.add('hidden');
  siteContent.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

musicButton.addEventListener('click', async () => {
  if (!backgroundMusic.src) {
    musicInput.click();
    return;
  }
  if (backgroundMusic.paused) {
    try {
      await backgroundMusic.play();
      musicButton.innerHTML = '♫ <span>Pausar música</span>';
    } catch {
      showToast('Não foi possível tocar esse arquivo. Tente escolher outra música.');
    }
  } else {
    backgroundMusic.pause();
    musicButton.innerHTML = '♫ <span>Tocar música</span>';
  }
});

musicInput.addEventListener('change', () => {
  const file = musicInput.files && musicInput.files[0];
  if (!file) return;
  const oldUrl = backgroundMusic.dataset.objectUrl;
  if (oldUrl) URL.revokeObjectURL(oldUrl);
  const url = URL.createObjectURL(file);
  backgroundMusic.src = url;
  backgroundMusic.dataset.objectUrl = url;
  backgroundMusic.play().then(() => {
    musicButton.innerHTML = '♫ <span>Pausar música</span>';
    showToast('Sua música começou a tocar ♡');
  }).catch(() => {
    musicButton.innerHTML = '♫ <span>Tocar música</span>';
    showToast('Toque novamente em Música para começar.');
  });
});

photoInput.addEventListener('change', () => {
  const files = Array.from(photoInput.files || []);
  files.forEach(file => {
    if (!file.type.startsWith('image/')) return;
    const imageUrl = URL.createObjectURL(file);
    const card = document.createElement('div');
    card.className = 'photo-item';
    const image = document.createElement('img');
    image.src = imageUrl;
    image.alt = 'Lembrança escolhida';
    card.appendChild(image);
    photoGrid.appendChild(card);
  });
  if (files.length) showToast('Lembranças adicionadas à galeria ♡');
  photoInput.value = '';
});

// Libera os arquivos locais de áudio quando a página for fechada.
window.addEventListener('beforeunload', () => {
  const url = backgroundMusic.dataset.objectUrl;
  if (url) URL.revokeObjectURL(url);
});
