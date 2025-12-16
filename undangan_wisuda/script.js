// A. Inisialisasi
AOS.init({ duration: 1000, once: true });

const urlParams = new URLSearchParams(window.location.search);
const namaTamu = urlParams.get('to');
const guestNameElement = document.getElementById('guest-name');
if (namaTamu) guestNameElement.innerText = namaTamu;

// B. Logika Buka Undangan & Confetti
const cover = document.getElementById('cover');
const mainContent = document.getElementById('main-content');
const body = document.body;
const audio = document.getElementById('bg-music');
const musicControl = document.getElementById('music-control');
let isMusicPlaying = false;

function bukaUndangan() {
    cover.style.transform = 'translateY(-100%)';
    mainContent.classList.remove('hidden');
    body.classList.remove('overflow-hidden');
    playMusic();

    // EFEK CONFETTI (Warna Emas & Biru)
    var duration = 3 * 1000;
    var animationEnd = Date.now() + duration;
    var defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 60 };
    var colors = ['#fbbf24', '#f59e0b', '#1e40af', '#1d4ed8', '#ffffff'];

    var interval = setInterval(function() {
      var timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      var particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, colors: colors, origin: { x: Math.random() - 0.2, y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, colors: colors, origin: { x: Math.random() + 0.2, y: Math.random() - 0.2 } }));
    }, 250);
}

// C. Musik
function playMusic() {
    audio.play();
    isMusicPlaying = true;
    musicControl.classList.remove('paused-animation');
}
function pauseMusic() {
    audio.pause();
    isMusicPlaying = false;
    musicControl.classList.add('paused-animation');
}
musicControl.addEventListener('click', () => {
    isMusicPlaying ? pauseMusic() : playMusic();
});

// D. AJAX Database
const commentForm = document.getElementById('comment-form');
const commentList = document.getElementById('comment-list');

document.addEventListener('DOMContentLoaded', loadComments);

if (commentForm) {
    commentForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const nama = document.getElementById('input-nama').value;
        const status = document.getElementById('input-status').value;
        const pesan = document.getElementById('input-pesan').value;
        const btnSubmit = commentForm.querySelector('button');
        const originalText = btnSubmit.innerHTML;

        btnSubmit.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Mengirim...';
        btnSubmit.disabled = true;

        const formData = new FormData();
        formData.append('nama', nama);
        formData.append('status', status);
        formData.append('pesan', pesan);

        fetch('api.php', { method: 'POST', body: formData })
        .then(response => response.json())
        .then(data => {
            if (data.status === 'success') {
                document.getElementById('input-pesan').value = ''; 
                loadComments();
                alert("Terima kasih! Ucapan berhasil dikirim.");
            } else {
                alert("Gagal: " + (data.message || "Unknown error"));
            }
        })
        .catch(error => console.error('Error:', error))
        .finally(() => {
            btnSubmit.innerHTML = originalText;
            btnSubmit.disabled = false;
        });
    });
}

function loadComments() {
    fetch('api.php')
    .then(response => response.json())
    .then(data => {
        commentList.innerHTML = '';
        if (data.length === 0) {
            commentList.innerHTML = '<p class="text-center text-gray-400 italic mt-10">Belum ada ucapan.</p>';
            return;
        }
        data.forEach(item => {
            // Tampilan Item Komentar (Disesuaikan untuk background gelap)
            let badgeColor = item.status_kehadiran === 'Hadir' ? 'bg-green-900/50 text-green-300 border border-green-500/30' : 'bg-gray-700/50 text-gray-300 border border-gray-500/30';
            if(item.status_kehadiran === 'Tidak Hadir') badgeColor = 'bg-red-900/50 text-red-300 border border-red-500/30';

            const itemHTML = `
                <div class="glass-box-light p-5 rounded-2xl shadow-sm border-l-4 border-yellow-500 animate-fade-in mb-4">
                    <div class="flex justify-between items-start mb-3">
                        <div>
                            <h4 class="font-bold text-white text-lg">${item.nama}</h4>
                            <span class="text-xs text-gray-400 flex items-center gap-1"><i class="far fa-clock"></i> Baru saja</span>
                        </div>
                        <span class="text-xs font-bold px-3 py-1 rounded-full ${badgeColor}">${item.status_kehadiran}</span>
                    </div>
                    <p class="text-gray-200 text-sm leading-relaxed border-t border-white/10 pt-3 mt-2 italic">"${item.pesan}"</p>
                </div>`;
            commentList.innerHTML += itemHTML;
        });
    });
}