// --- Konfigurasi ---
// PENTING: Ganti 'YOUR_API_KEY' dengan API key Anda sendiri dari OpenWeatherMap.
// Anda bisa mendapatkannya secara gratis di https://openweathermap.org/appid
const apiKey = 'aabb83273451f1fb4a009b87df586a82';

// Variabel global untuk menyimpan objek peta
let map = null;
let marker = null;

// --- Elemen DOM ---
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const weatherInfo = document.getElementById('weatherInfo');
const initialMessage = document.getElementById('initialMessage');
const errorMessage = document.getElementById('errorMessage');
const mapContainer = document.getElementById('mapContainer');
const closeMapBtn = document.getElementById('closeMapBtn');

const cityNameEl = document.getElementById('cityName');
const weatherIconEl = document.getElementById('weatherIcon');
const temperatureEl = document.getElementById('temperature');
const descriptionEl = document.getElementById('description');
const humidityEl = document.getElementById('humidity');
const windSpeedEl = document.getElementById('windSpeed');

// --- Fungsi untuk mengambil data cuaca ---
async function getWeather(location) {
    // Sembunyikan semua tampilan sebelum melakukan pencarian baru
    weatherInfo.classList.add('hidden');
    mapContainer.classList.add('hidden');
    errorMessage.classList.add('hidden');
    initialMessage.classList.add('hidden');

    try {
        // Menggunakan Nominatim API untuk mendapatkan koordinat dari nama lokasi
        // Nominatim lebih akurat untuk pencarian jalan, desa, kecamatan
        const geocodingUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(location)}&limit=1`;
        
        const geoResponse = await fetch(geocodingUrl);
        if (!geoResponse.ok) {
            throw new Error('Gagal mendapatkan koordinat');
        }
        
        const geoData = await geoResponse.json();
        if (geoData.length === 0) {
            throw new Error('Lokasi tidak ditemukan');
        }
        
        const { lat, lon, display_name } = geoData[0];
        
        // Menggunakan koordinat untuk mendapatkan data cuaca dari OpenWeatherMap
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=id`;
        const weatherResponse = await fetch(weatherUrl);
        
        if (!weatherResponse.ok) {
            throw new Error('Gagal mendapatkan data cuaca');
        }
        
        const weatherData = await weatherResponse.json();
        updateUI(weatherData, lat, lon, display_name);
    } catch (error) {
        console.error('Gagal mengambil data:', error);
        errorMessage.classList.remove('hidden'); // Tampilkan pesan error
    }
}

// --- Fungsi untuk memperbarui tampilan UI ---
function updateUI(data, lat, lon, locationName) {
    const { name, main, weather, wind } = data;
   
    // Memperbarui teks dan gambar di elemen HTML
    // Gunakan nama lokasi dari Nominatim jika lebih detail
    cityNameEl.textContent = locationName || name;
    temperatureEl.textContent = `${Math.round(main.temp)}°C`;
    descriptionEl.textContent = weather[0].description;
    humidityEl.textContent = `${main.humidity}%`;
    windSpeedEl.textContent = `${wind.speed.toFixed(1)} km/h`;
    weatherIconEl.src = `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;
    weatherIconEl.alt = weather[0].description;

    // Tampilkan kartu informasi cuaca
    weatherInfo.classList.remove('hidden');
    
    // Tampilkan peta dengan lokasi
    showMap(lat, lon, locationName || name);
}

// --- Fungsi untuk menampilkan peta ---
function showMap(lat, lon, locationName) {
    // Inisialisasi peta jika belum ada
    if (!map) {
        map = L.map('map').setView([lat, lon], 15); // Zoom lebih dekat untuk lokasi spesifik
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(map);
    } else {
        // Update posisi peta jika sudah ada
        map.setView([lat, lon], 15);
    }
    
    // Hapus marker lama jika ada
    if (marker) {
        map.removeLayer(marker);
    }
    
    // Tambahkan marker baru
    marker = L.marker([lat, lon]).addTo(map)
        .bindPopup(`<b>${locationName}</b>`)
        .openPopup();
    
    // Tampilkan kontainer peta
    mapContainer.classList.remove('hidden');
}

// --- Event Listeners ---
// 1. Saat tombol cari diklik
searchBtn.addEventListener('click', () => {
    const location = cityInput.value.trim();
    if (location) {
        getWeather(location);
    }
});

// 2. Saat menekan tombol "Enter" di kotak input
cityInput.addEventListener('keyup', (event) => {
    if (event.key === 'Enter') {
        const location = cityInput.value.trim();
        if (location) {
            getWeather(location);
        }
    }
});

// 3. Saat tombol tutup peta diklik
closeMapBtn.addEventListener('click', () => {
    mapContainer.classList.add('hidden');
});