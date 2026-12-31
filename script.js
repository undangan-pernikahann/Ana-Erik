const musik = document.getElementById('musikLatar');
const btnMusik = document.getElementById('btnMusik');
let sedangMain = false;

// 1. Buka Sampul & Otomatis Mainkan Musik + Rotasi Tombol
function bukaUndangan() {
    document.getElementById('sampul').style.transform = 'translateY(-100vh)';
    musik.play().then(() => {
        sedangMain = true;
        btnMusik.classList.add('putar');
        btnMusik.innerHTML = '<i class="fa-solid fa-compact-disc"></i>';
    }).catch(() => {
        console.log("Autoplay ditolak Chrome. Tamu harus menekan tombol musik manual.");
    });
    deteksiScroll();
}

// 2. LOGIKA KLIK MANUAL PLAY/PAUSE MUSIK
function toggleMusik() {
    if (!sedangMain) {
        musik.play();
        sedangMain = true;
        btnMusik.classList.add('putar');
        btnMusik.innerHTML = '<i class="fa-solid fa-compact-disc"></i>';
    } else {
        musik.pause();
        sedangMain = false;
        btnMusik.classList.remove('putar');
        btnMusik.innerHTML = '<i class="fa-solid fa-music"></i>';
    }
}

// 3. EFEK SCROLL TRIGGERED ANIMATION (SECTION + ELEMEN ISI INSIDE)
window.addEventListener('scroll', deteksiScroll);
function deteksiScroll() {
    const semuaSection = document.querySelectorAll('.section');
    const semuaAnimItem = document.querySelectorAll('.anim-item');
    const pemicuLayar = window.innerHeight * 0.85;

    semuaSection.forEach(sec => {
        if (sec.getBoundingClientRect().top < pemicuLayar) {
            sec.classList.add('muncul');
        }
    });

    semuaAnimItem.forEach(item => {
        if (item.getBoundingClientRect().top < pemicuLayar) {
            item.classList.add('muncul');
        }
    });
}

// 4. Countdown Pernikahan (24 Januari 2027)
const waktuTarget = new Date("January 24, 2027 11:00:00").getTime();
const hitung = setInterval(function () {
    const sekarang = new Date().getTime();
    const jarak = waktuTarget - sekarang;

    const d = Math.floor(jarak / (1000 * 60 * 60 * 24));
    const h = Math.floor((jarak % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((jarak % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((jarak % (1000 * 60)) / 1000);

    document.getElementById("hari").innerHTML = d + "<span>Hari</span>";
    document.getElementById("jam").innerHTML = h + "<span>Jam</span>";
    document.getElementById("menit").innerHTML = m + "<span>Menit</span>";
    document.getElementById("detik").innerHTML = s + "<span>Detik</span>";

    if (jarak < 0) {
        clearInterval(hitung);
        document.getElementById("acara").innerHTML = "<h3>Acara Sedang / Telah Berlangsung!</h3>";
    }
}, 1000);

// 5. Fungsi Salin Nomor Rekening
function salinTeks(idElemen) {
    const teks = document.getElementById(idElemen).innerText;
    navigator.clipboard.writeText(teks).then(() => {
        alert("Nomor rekening berhasil disalin: " + teks);
    }).catch(() => {
        alert("Gagal menyalin teks otomatis.");
    });
}

// 6. Logika Buku Tamu Terhubung ke Google Sheets via SheetDB
document.getElementById('rsvpForm').addEventListener('submit', function (e) {
    e.preventDefault();

    const nama = document.getElementById('namaTamu').value;
    const status = document.getElementById('statusHadir').value;
    const pesan = document.getElementById('pesanTamu').value;
    const daftar = document.getElementById('daftarUcapan');
    const tombolKirim = document.querySelector('.btn-kirim');

    tombolKirim.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Mengirim...';
    tombolKirim.disabled = true;

    const urlSheetDB = "https://sheetdb.io/api/v1/lciz0jybxgtft";

    fetch(urlSheetDB, {
        method: 'POST',
        headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            data: [
                {
                    'nama': nama,
                    'status': status,
                    'pesan': pesan
                }
            ]
        })
    })
        .then((response) => response.json())
        .then(() => {
            const ucapanBaru = document.createElement('div');
            ucapanBaru.classList.add('ucapan-item');
            ucapanBaru.innerHTML = `
                <strong>${nama}</strong> <small style="color:green;">(${status})</small> <span>Baru saja</span>
                <p style="font-size: 0.85rem; margin-top:3px; color:#555;">${pesan}</p>
            `;

            daftar.insertBefore(ucapanBaru, daftar.firstChild);
            document.getElementById('rsvpForm').reset();
            alert("Terima kasih! Ucapan Anda telah tersimpan.");
            tombolKirim.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim Ucapan';
            tombolKirim.disabled = false;
        })
        .catch((error) => {
            console.error('Error:', error);
            alert("Waduh, gagal mengirim ucapan. Coba cek koneksi internetmu.");
            tombolKirim.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim Ucapan';
            tombolKirim.disabled = false;
        });
});

// Fungsi memuat ucapan dari Google Sheets
function muatSemuaUcapan() {
    const urlSheetDB = "https://sheetdb.io/api/v1/lciz0jybxgtft";
    const daftar = document.getElementById('daftarUcapan');

    if (daftar) {
        daftar.innerHTML = '<p style="text-align:center; color:#888;"><i class="fa-solid fa-spinner fa-spin"></i> Memuat ucapan...</p>';
    }

    fetch(urlSheetDB)
        .then(response => response.json())
        .then(data => {
            if (daftar) {
                daftar.innerHTML = '';

                if (data.length === 0) {
                    daftar.innerHTML = '<p style="text-align:center; color:#888;">Belum ada ucapan.</p>';
                    return;
                }

                data.reverse().forEach(item => {
                    const ucapanItem = document.createElement('div');
                    ucapanItem.classList.add('ucapan-item');
                    ucapanItem.innerHTML = `
                        <strong>${item.nama}</strong> <small style="color:green;">(${item.status})</small>
                        <p style="font-size: 0.85rem; margin-top:3px; color:#555;">${item.pesan}</p>
                    `;
                    daftar.appendChild(ucapanItem);
                });
            }
        })
        .catch(error => {
            console.error('Gagal memuat ucapan:', error);
            if (daftar) {
                daftar.innerHTML = '<p style="text-align:center; color:red;">Gagal memuat ucapan.</p>';
            }
        });
}

window.addEventListener('DOMContentLoaded', muatSemuaUcapan);

// Ambil nama tamu dari parameter URL (?to=Nama+Tamu)
function ambilNamaTamuDariURL() {
    const urlParams = new URLSearchParams(window.location.search);
    let nama = urlParams.get('to');

    if (nama) {
        nama = decodeURIComponent(nama).replace(/\+/g, ' ');

        const elemenNama = document.getElementById('namaTamuUndangan');
        if (elemenNama) {
            elemenNama.innerText = nama;
        }

        const inputNamaRSVP = document.getElementById('namaTamu');
        if (inputNamaRSVP) {
            inputNamaRSVP.value = nama;
        }
    }
}

window.addEventListener('DOMContentLoaded', ambilNamaTamuDariURL);

// 7. Logika Auto Scroll Halaman
let intervalScroll = null;
let sedangScroll = false;

// Fungsi untuk meriset tombol dan mematikan timer
function matikanScrollSentuhan() {
    if (sedangScroll) {
        clearInterval(intervalScroll);
        sedangScroll = false;
        const tombol = document.getElementById('btnAutoScroll');
        if (tombol) {
            tombol.innerHTML = '<i class="fa-solid fa-play"></i>';
            tombol.style.background = '#2c7a7b';
        }
    }
}

// Fungsi tombol manual
function toggleAutoScroll() {
    const tombol = document.getElementById('btnAutoScroll');

    if (!sedangScroll) {
        intervalScroll = setInterval(function () {
            window.scrollBy({ top: 1, behavior: 'instant' });

            if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 2) {
                matikanScrollSentuhan();
            }
        }, 30);

        sedangScroll = true;
        tombol.innerHTML = '<i class="fa-solid fa-pause"></i>';
        tombol.style.background = '#2c7a7b';
    } else {
        matikanScrollSentuhan();
    }
}

// Fitur tambahan: Otomatis mati jika layar disentuh/diusap jari
window.addEventListener('touchmove', matikanScrollSentuhan);

// 10. Logika Preloader / Loading Screen (4 Detik)
document.body.style.overflow = 'hidden';

setTimeout(() => {
    const preloader = document.getElementById('preloader');
    if (preloader) {
        preloader.classList.add('hidden');
        document.body.style.overflow = 'auto';

        setTimeout(() => {
            preloader.style.display = 'none';
        }, 800);
    }
}, 4000);
