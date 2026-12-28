const els = {
  input: document.querySelector("#searchInput"),
  button: document.querySelector("#searchBtn"),
  status: document.querySelector("#status"),
  icon: document.querySelector("#weatherIcon"),
  temp: document.querySelector("#temperature"),
  location: document.querySelector("#location"),
  description: document.querySelector("#description"),
  humidity: document.querySelector("#humidity"),
  wind: document.querySelector("#wind"),
  coords: document.querySelector("#coords"),
  updated: document.querySelector("#updated"),
  forecast: document.querySelector("#forecast")
};

const WEATHER = {
  0: ["☀️", "Cerah"],
  1: ["🌤️", "Cerah berawan"],
  2: ["⛅", "Berawan sebagian"],
  3: ["☁️", "Mendung"],
  45: ["🌫️", "Berkabut"],
  48: ["🌫️", "Kabut beku"],
  51: ["🌦️", "Gerimis ringan"],
  53: ["🌦️", "Gerimis"],
  55: ["🌧️", "Gerimis lebat"],
  61: ["🌦️", "Hujan ringan"],
  63: ["🌧️", "Hujan"],
  65: ["🌧️", "Hujan lebat"],
  71: ["🌨️", "Salju ringan"],
  73: ["🌨️", "Salju"],
  75: ["❄️", "Salju lebat"],
  80: ["🌦️", "Hujan singkat"],
  81: ["🌧️", "Hujan"],
  82: ["⛈️", "Hujan sangat lebat"],
  95: ["⛈️", "Badai petir"],
  96: ["⛈️", "Badai petir + es"],
  99: ["⛈️", "Badai petir + es berat"]
};

function weatherInfo(code) {
  return WEATHER[code] || ["🌡️", "Kondisi tidak diketahui"];
}

function seasonalWeatherIcon(avgRainPerDay) {
  if (avgRainPerDay >= 10) return ["🌧️", "Curah hujan tinggi"];
  if (avgRainPerDay >= 4) return ["🌦️", "Hujan sedang / gerimis"];
  if (avgRainPerDay >= 1.5) return ["⛅", "Berawan / hujan ringan"];
  return ["☀️", "Cenderung cerah / kering"];
}

function setStatus(text, error = false) {
  els.status.textContent = text;
  els.status.style.color = error ? "#ffd1d1" : "";
}

function isCoordinateInput(value) {
  // Supports: "-7.7956, 110.3695" or "-7.7956 110.3695"
  const parts = value.trim().split(/[,\s]+/).filter(Boolean);
  if (parts.length !== 2) return null;

  const latitude = Number(parts[0]);
  const longitude = Number(parts[1]);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return null;

  return {
    latitude,
    longitude,
    name: `${latitude}, ${longitude}`
  };
}

async function getLocationName(latitude, longitude) {
  try {
    const url = new URL("https://api.bigdatacloud.net/data/reverse-geocode-client");
    url.searchParams.set("latitude", latitude);
    url.searchParams.set("longitude", longitude);
    url.searchParams.set("localityLanguage", "id");

    const response = await fetch(url);
    if (!response.ok) return `${latitude}, ${longitude}`;

    const data = await response.json();
    const parts = [
      data.locality || data.city,
      data.principalSubdivision,
      data.countryName
    ].filter(Boolean);

    return parts.length ? parts.join(", ") : `${latitude}, ${longitude}`;
  } catch (error) {
    console.warn("Reverse geocoding gagal, menampilkan koordinat:", error);
    return `${latitude}, ${longitude}`;
  }
}

async function getCurrentWeather(place) {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", place.latitude);
  url.searchParams.set("longitude", place.longitude);
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m"
  );
  url.searchParams.set("timezone", "auto");

  const response = await fetch(url);
  if (!response.ok) throw new Error("Gagal mengambil data cuaca saat ini.");
  return response.json();
}

async function getSeasonalForecast(place) {
  const url = new URL("https://seasonal-api.open-meteo.com/v1/seasonal");
  url.searchParams.set("latitude", place.latitude);
  url.searchParams.set("longitude", place.longitude);
  url.searchParams.set("daily", "temperature_2m_max,temperature_2m_min,precipitation_sum");
  url.searchParams.set("forecast_days", "190");
  url.searchParams.set("timezone", "auto");

  const response = await fetch(url);
  if (!response.ok) throw new Error("Gagal mengambil data prakiraan musiman 5 bulan.");
  return response.json();
}

function summarizeMonths(seasonalData, totalMonths = 5) {
  const d = seasonalData.daily;
  if (!d?.time?.length) return [];

  const monthMap = new Map();

  d.time.forEach((dateStr, i) => {
    const monthKey = dateStr.slice(0, 7); // "YYYY-MM"
    const tMax = d.temperature_2m_max?.[i];
    const tMin = d.temperature_2m_min?.[i];
    const rain = d.precipitation_sum?.[i];

    if (tMax == null || tMin == null) return;

    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, {
        monthKey,
        maxSum: 0,
        minSum: 0,
        rainSum: 0,
        count: 0
      });
    }

    const entry = monthMap.get(monthKey);
    entry.maxSum += Number(tMax);
    entry.minSum += Number(tMin);
    entry.rainSum += Number(rain || 0);
    entry.count += 1;
  });

  const bulanIni = d.time[0].slice(0, 7);

  return Array.from(monthMap.values())
    .filter((m) => m.monthKey !== bulanIni)
    .slice(0, totalMonths)
    .map((m, idx) => {
      const dateObj = new Date(`${m.monthKey}-15T12:00:00`);
      const monthName = dateObj.toLocaleDateString("id-ID", {
        month: "short",
        year: "numeric"
      });
      const avgMax = m.maxSum / m.count;
      const avgMin = m.minSum / m.count;
      const avgRainPerDay = m.rainSum / m.count;
      const [icon, label] = seasonalWeatherIcon(avgRainPerDay);

      return {
        index: idx + 1,
        monthName,
        avgMax: Math.round(avgMax),
        avgMin: Math.round(avgMin),
        totalRain: Math.round(m.rainSum),
        icon,
        label
      };
    });
}

function renderForecast(seasonalData) {
  const months = summarizeMonths(seasonalData, 5);

  setIklim(months);

  els.forecast.innerHTML = months
    .map((m) => `
      <article class="forecast-day" title="${m.label} (${m.monthName})">
        <div class="day">Bulan ke-${m.index}</div>
        <div class="month-name">${m.monthName}</div>
        <div class="icon">${m.icon}</div>
        <div class="temp">${m.avgMax}° / ${m.avgMin}°</div>
        <div class="rain">💧 ${m.totalRain} mm</div>
      </article>
    `)
    .join("");
}

function render(place, currentData, seasonalData) {
  const c = currentData.current;
  const [icon, label] = weatherInfo(c.weather_code);

  els.icon.textContent = icon;
  els.temp.textContent = `${Math.round(c.temperature_2m)}°C`;
  els.location.textContent = place.name || `${place.latitude}, ${place.longitude}`;
  els.description.textContent = label;
  els.humidity.textContent = `${Math.round(c.relative_humidity_2m)}%`;
  els.wind.textContent = `${Number(c.wind_speed_10m).toFixed(1)} km/h`;
  els.coords.textContent = `Lat ${Number(place.latitude).toFixed(4)} · Lon ${Number(place.longitude).toFixed(4)}`;
  els.updated.textContent = `Timezone ${currentData.timezone}`;
  renderForecast(seasonalData);
}

async function loadWeather(query) {
  const value = query.trim();
  if (!value) return;

  const place = isCoordinateInput(value);
  if (!place) {
    setStatus("Format harus latitude, longitude. Contoh: -7.7956, 110.3695", true);
    return;
  }

  setStatus("Mengambil cuaca, prakiraan 5 bulan, dan nama lokasi...");

  try {
    // Fetch current weather, 5-month seasonal forecast, and reverse geocoding in parallel.
    const [currentWeather, seasonalForecast, locationName] = await Promise.all([
      getCurrentWeather(place),
      getSeasonalForecast(place),
      getLocationName(place.latitude, place.longitude)
    ]);

    place.name = locationName;
    render(place, currentWeather, seasonalForecast);

    setStatus(
      `Terakhir diperbarui: ${new Date().toLocaleTimeString("id-ID", {
        hour: "2-digit",
        minute: "2-digit"
      })}`
    );
  } catch (error) {
    console.error(error);
    setStatus(error.message || "Terjadi kesalahan.", true);
  }
}

els.input.addEventListener("keydown", (event) => {
  if (event.key === "Enter") loadWeather(els.input.value);
});

els.button.addEventListener("click", () => loadWeather(els.input.value));

// Default location: Yogyakarta.
loadWeather("-7.7956, 110.3695");
