const welcome = document.getElementById('welcome');
const siteContent = document.getElementById('siteContent');
const enterButton = document.getElementById('enterButton');
const musicButton = document.getElementById('musicButton');
const musicInput = document.getElementById('musicInput');
const backgroundMusic = document.getElementById('backgroundMusic');
const photoGrid = document.getElementById('photoGrid');
const toast = document.getElementById('toast');

// Fotos: foto1, foto2, foto3... (em sequência, sem pular número)
const MAX_FOTOS = 50;
const EXTENSOES = ['jpg', 'jpeg', 'png', 'webp', 'JPG', 'JPEG', 'PNG', 'WEBP'];

let musicaIndisponivel = false;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 2800);
}

function atualizarBotaoMusica() {
  if (musicaIndisponivel) {
    musicButton.innerHTML = '♫ <span>Adicionar música</span>';
  } else if (backgroundMusic.paused) {
    musicButton.innerHTML = '♫ <span>Tocar música</span>';
  } else {
    musicButton.innerHTML = '♫ <span>Pausar música</span>';
  }
}

async function tocarMusica() {
  if (musicaIndisponivel) return;
  try {
    await backgroundMusic.play();
  } catch {
    // O celular pode bloquear; o botão de música continua disponível.
  }
  atualizarBotaoMusica();
}

backgroundMusic.addEventListener('error', () => {
  musicaIndisponivel = true;
  atualizarBotaoMusica();
});
backgroundMusic.addEventListener('play', atualizarBotaoMusica);
backgroundMusic.addEventListener('pause', atualizarBotaoMusica);

enterButton.addEventListener('click', () => {
  welcome.classList.add('hidden');
  siteContent.classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  tocarMusica();
});

musicButton.addEventListener('click', async () => {
  if (musicaIndisponivel) {
    musicInput.click();
    return;
  }
  if (backgroundMusic.paused) {
    await tocarMusica();
    if (backgroundMusic.paused) showToast('Toque de novo para tocar a música ♡');
  } else {
    backgroundMusic.pause();
  }
});

musicInput.addEventListener('change', () => {
  const file = musicInput.files && musicInput.files[0];
  if (!file) return;
  const oldUrl = backgroundMusic.dataset.objectUrl;
  if (oldUrl) URL.revokeObjectURL(oldUrl);
  const url = URL.createObjectURL(file);
  musicaIndisponivel = false;
  backgroundMusic.src = url;
  backgroundMusic.dataset.objectUrl = url;
  tocarMusica().then(() => {
    if (!backgroundMusic.paused) showToast('Sua música começou a tocar ♡');
  });
});

// Carrega foto1, foto2, foto3... até não encontrar a próxima.
function carregarFoto(numero) {
  if (numero > MAX_FOTOS) return;
  const image = new Image();
  let tentativa = 0;

  image.onload = () => {
    if (numero === 1) {
      photoGrid.querySelectorAll('.photo-placeholder').forEach(el => el.remove());
    }
    const card = document.createElement('div');
    card.className = 'photo-item';
    image.alt = 'Nossa lembrança ' + numero;
    card.appendChild(image);
    photoGrid.appendChild(card);
    carregarFoto(numero + 1);
  };

  image.onerror = () => {
    tentativa += 1;
    if (tentativa < EXTENSOES.length) {
      image.src = 'foto' + numero + '.' + EXTENSOES[tentativa];
    }
  };

  image.src = 'foto' + numero + '.' + EXTENSOES[0];
}

carregarFoto(1);

window.addEventListener('beforeunload', () => {
  const url = backgroundMusic.dataset.objectUrl;
  if (url) URL.revokeObjectURL(url);
});
