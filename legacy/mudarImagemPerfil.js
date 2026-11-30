// Hansel Hernandez - _gishikoDev - Turma 55 Front-End

const pictures = [
  './img/Perfil1.png',
  './img/Perfil2.png',
  './img/Perfil3.png'
];

let currentIndex = 0;
const profileImage = document.getElementById('fotoPerfil');
const refreshButton = document.getElementById('refresh__btn');

function preloadImages() {
  pictures.forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

// Mostrar toast
function mostrarToast(mensaje = 'Foto de perfil atualizada!') {
  const toast = document.getElementById('toast');
  toast.textContent = mensaje;
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

function cambiarFoto() {
  
  profileImage.classList.add('loading');
  
  setTimeout(() => {
    currentIndex = (currentIndex + 1) % pictures.length;
    profileImage.src = pictures[currentIndex];
    
    profileImage.onload = () => {
      profileImage.classList.remove('loading');
      mostrarToast();
    };
  }, 200);
}


refreshButton.addEventListener('click', (e) => {
  e.preventDefault();
  cambiarFoto();
});

refreshButton.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    cambiarFoto();
  }
});


if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', preloadImages);
} else {
  preloadImages();
}