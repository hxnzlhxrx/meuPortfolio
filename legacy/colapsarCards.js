// Hansel Hernandez - _gishikoDev - Turma 55 Front-End

document.addEventListener('DOMContentLoaded', () => {
  const collapsibleSections = document.querySelectorAll('.section--collapsible');

  collapsibleSections.forEach(section => {
    const toggleButton = section.querySelector('.section__toggle');
    const content = section.querySelector('.collapsible-content');
    
    if (!toggleButton || !content) return;

    content.style.maxHeight = '0';
    toggleButton.setAttribute('aria-expanded', 'false');

    function toggleSection() {
      const isExpanded = toggleButton.getAttribute('aria-expanded') === 'true';
      
      if (isExpanded) {

        content.style.maxHeight = '0';
        toggleButton.setAttribute('aria-expanded', 'false');
        
        announceChange('Seção fechada');
      } else {
        content.style.maxHeight = content.scrollHeight + 'px';
        toggleButton.setAttribute('aria-expanded', 'true');
        
        announceChange('Seção aberta');
      }
    }

    // Event listener
    toggleButton.addEventListener('click', toggleSection);

    // teclado (Enter y Espacio)
    toggleButton.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleSection();
      }
    });

    // Recalcular maxHeight si el contenido cambia de tamaño
    const resizeObserver = new ResizeObserver(() => {
      if (toggleButton.getAttribute('aria-expanded') === 'true') {
        content.style.maxHeight = content.scrollHeight + 'px';
      }
    });

    resizeObserver.observe(content);
  });

  // Función auxiliar para anunciar cambios a lectores de pantalla
  function announceChange(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.className = 'sr-only';
    announcement.textContent = message;
    document.body.appendChild(announcement);

    setTimeout(() => {
      document.body.removeChild(announcement);
    }, 1000);
  }
});

// CSS para sr-only (añadir al CSS si no existe)
const style = document.createElement('style');
style.textContent = `
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    padding: 0;
    margin: -1px;
    overflow: hidden;
    clip: rect(0, 0, 0, 0);
    white-space: nowrap;
    border-width: 0;
  }
`;
document.head.appendChild(style);