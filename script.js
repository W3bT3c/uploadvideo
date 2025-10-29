let videos = JSON.parse(localStorage.getItem('userVideos') || '[]');

document.addEventListener('DOMContentLoaded', () => {
    setupDragAndDrop();
    renderVideos();
});

function setupDragAndDrop() {
    const dropArea = document.getElementById('dropArea');
    const fileInput = document.getElementById('videoInput');

    dropArea.addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', () => {
        if (fileInput.files[0]) handleFile(fileInput.files[0]);
    });

    ['dragenter', 'dragover'].forEach(e => dropArea.addEventListener(e, () => dropArea.classList.add('dragover'), false));
    ['dragleave', 'drop'].forEach(e => dropArea.addEventListener(e, () => dropArea.classList.remove('dragover'), false));
    dropArea.addEventListener('drop', e => {
        e.preventDefault();
        if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
    });
}

function handleFile(file) {
    if (!file.type.startsWith('video/')) return alert('Solo videos');
    const reader = new FileReader();
    reader.onload = e => {
        const title = prompt('Título:', file.name) || file.name;
        videos.push({ title, url: e.target.result, isLocal: true });
        localStorage.setItem('userVideos', JSON.stringify(videos));
        renderVideos();
    };
    reader.readAsDataURL(file);
}

function addVideoFromUrl() {
    const title = document.getElementById('videoTitle').value.trim();
    const url = document.getElementById('videoUrl').value.trim();
    if (!title || !url) return alert('Completa los campos');

    const videoId = url.split('v=')[1]?.split('&')[0] || url.split('/').pop();
    const embedUrl = `https://www.youtube.com/embed/${videoId}`;
    videos.push({ title, url: embedUrl, isIframe: true });
    localStorage.setItem('userVideos', JSON.stringify(videos));
    document.getElementById('videoTitle').value = '';
    document.getElementById('videoUrl').value = '';
    renderVideos();
}

function renderVideos() {
    const container = document.getElementById('videosContainer');
    container.innerHTML = videos.length === 0 
        ? '<p style="grid-column: 1/-1; text-align: center; color: #999;">Sin videos</p>'
        : videos.map((v, i) => `
            <div class="video-card">
                <h3>${v.title}</h3>
                <div class="video-container">
                    ${v.isIframe 
                        ? `<iframe src="${v.url}" allowfullscreen></iframe>`
                        : `<video controls><source src="${v.url}"></video>`
                    }
                </div>
                <button onclick="removeVideo(${i})">Eliminar</button>
            </div>
        `).join('');
}

function removeVideo(i) {
    if (confirm('¿Eliminar?')) {
        videos.splice(i, 1);
        localStorage.setItem('userVideos', JSON.stringify(videos));
        renderVideos();
    }
}