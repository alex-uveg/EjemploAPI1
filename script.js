// Elementos del DOM
const newsContainer = document.getElementById('newsContainer');
const refreshBtn = document.getElementById('refreshBtn');
const refreshText = document.getElementById('refreshText');
const refreshLoader = document.getElementById('refreshLoader');
const errorMessage = document.getElementById('errorMessage');
const newsModal = document.getElementById('newsModal');
const modalTitle = document.getElementById('modalTitle');
const modalImage = document.getElementById('modalImage');
const modalBody = document.getElementById('modalBody');
const modalMeta = document.getElementById('modalMeta');
const modalLink = document.getElementById('modalLink');
const closeBtn = document.querySelector('.close-btn');

// Configuración para The Guardian API
const API_KEY = 'fa17bb76-3106-487c-91bb-14102fedc731'; // Tu clave real
const API_URL = `https://content.guardianapis.com/search?api-key=${API_KEY}&show-fields=thumbnail,body,trailText&page-size=12&order-by=newest`;

// Imágenes por defecto para diferentes categorías
const DEFAULT_IMAGES = {
    news: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    culture: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    business: 'https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80',
    technology: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80'
};

// Función para obtener noticias de The Guardian
async function fetchNews() {
    try {
        // Mostrar estado de carga
        refreshText.textContent = 'Cargando...';
        refreshLoader.style.display = 'inline-block';
        refreshBtn.disabled = true;
        errorMessage.style.display = 'none';

        // Hacer petición a The Guardian API
        const response = await fetch(API_URL);
        
        // Verificar si la respuesta es exitosa
        if (!response.ok) {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }
        
        const data = await response.json();
        
        // Verificar si la respuesta tiene la estructura esperada
        if (data.response && data.response.results) {
            displayNews(data.response.results);
        } else {
            throw new Error('Formato de respuesta inesperado');
        }
        
    } catch (error) {
        console.error('Error al obtener noticias:', error);
        showError(`Error al cargar noticias: ${error.message}`);
    } finally {
        // Restaurar estado del botón
        refreshText.textContent = 'Actualizar Noticias';
        refreshLoader.style.display = 'none';
        refreshBtn.disabled = false;
    }
}

// Función para mostrar noticias en el DOM
function displayNews(articles) {
    newsContainer.innerHTML = '';
    
    if (articles.length === 0) {
        showError('No se encontraron noticias disponibles.');
        return;
    }
    
    articles.forEach(article => {
        const newsCard = document.createElement('div');
        newsCard.className = 'news-card';
        
        // Formatear fecha
        const publishedDate = new Date(article.webPublicationDate);
        const formattedDate = publishedDate.toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        
        // Obtener imagen (The Guardian usa fields.thumbnail)
        const imageUrl = article.fields?.thumbnail || getDefaultImage(article.sectionId);
        
        // Obtener descripción
        const description = article.fields?.trailText || 'Haz clic para leer más...';
        
        newsCard.innerHTML = `
            <img src="${imageUrl}" 
                 alt="${article.webTitle}" class="news-image"
                 onerror="this.src='${DEFAULT_IMAGES.news}'">
            <div class="news-content">
                <h3 class="news-title">${article.webTitle}</h3>
                <p class="news-description">${description}</p>
                <div class="news-meta">
                    <span>${article.sectionName || 'The Guardian'}</span>
                    <span>${formattedDate}</span>
                </div>
            </div>
        `;
        
        // Agregar evento de clic para abrir el modal
        newsCard.addEventListener('click', () => openNewsModal(article));
        
        newsContainer.appendChild(newsCard);
    });
}

// Función para obtener imagen por defecto según la categoría
function getDefaultImage(sectionId) {
    const section = sectionId?.toLowerCase() || 'news';
    
    if (section.includes('sport')) return DEFAULT_IMAGES.sports;
    if (section.includes('culture') || section.includes('arts')) return DEFAULT_IMAGES.culture;
    if (section.includes('business') || section.includes('money')) return DEFAULT_IMAGES.business;
    if (section.includes('technology') || section.includes('tech')) return DEFAULT_IMAGES.technology;
    
    return DEFAULT_IMAGES.news;
}

// Función para mostrar errores
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

// Función para abrir el modal con la noticia completa
function openNewsModal(article) {
    // Formatear fecha
    const publishedDate = new Date(article.webPublicationDate);
    const formattedDate = publishedDate.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    // Obtener contenido e imagen
    const content = article.fields?.body || 
                   article.fields?.trailText || 
                   'Contenido no disponible. Visita el sitio web para leer la noticia completa.';
    const imageUrl = article.fields?.thumbnail || getDefaultImage(article.sectionId);
    
    // Actualizar contenido del modal
    modalTitle.textContent = article.webTitle;
    modalImage.src = imageUrl;
    modalImage.alt = article.webTitle;
    
    // Limpiar y formatear el contenido HTML
    modalBody.innerHTML = formatContent(content);
    
    modalMeta.innerHTML = `
        <strong>Sección:</strong> ${article.sectionName || 'General'}<br>
        <strong>Publicado:</strong> ${formattedDate}<br>
        <strong>Fuente:</strong> The Guardian
    `;
    modalLink.href = article.webUrl;
    modalLink.textContent = 'Leer noticia completa en The Guardian';
    
    // Mostrar modal
    newsModal.style.display = 'block';
}

// Función para formatear el contenido HTML
function formatContent(content) {
    // Limpiar y formatear el contenido HTML de The Guardian
    let formatted = content
        .replace(/<p>/g, '<p class="modal-paragraph">')
        .replace(/<blockquote>/g, '<blockquote class="modal-quote">')
        .replace(/<h[1-6]>/g, '<h3 class="modal-subtitle">')
        .replace(/<\/h[1-6]>/g, '</h3>');
    
    return formatted;
}

// Función para cerrar el modal
function closeNewsModal() {
    newsModal.style.display = 'none';
}

// Event Listeners
refreshBtn.addEventListener('click', fetchNews);
closeBtn.addEventListener('click', closeNewsModal);

// Cerrar modal al hacer clic fuera del contenido
window.addEventListener('click', (event) => {
    if (event.target === newsModal) {
        closeNewsModal();
    }
});

// Cerrar modal con tecla ESC
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeNewsModal();
    }
});

// Cargar noticias al iniciar la página
document.addEventListener('DOMContentLoaded', fetchNews);