const BASE = "https://api.openweathermap.org/data/2.5";
const $ = (id) => document.getElementById(id);

let unit = "C";
let lastData = null; // kept so the unit toggle can re-render without another request

const toDisplay = (c) => Math.round(unit === "C" ? c : (c * 9) / 5 + 32);
const tempText = (c) => `${toDisplay(c)}°`;

function setStatus(message, isError = false) {
  const el = $("status");
  el.textContent = message;
  el.classList.toggle("error", isError);
}

async function getJSON(path, params) {
  const query = new URLSearchParams({ ...params, units: "metric", appid: CONFIG.API_KEY });
  let res;
  try {
    res = await fetch(`${BASE}/${path}?${query}`);
  } catch {
    throw new Error("Can't reach the weather service. Check your internet connection.");
  }
  if (res.status === 404) throw new Error("City not found. Check the spelling and try again.");
  if (res.status === 401) throw new Error("The API key was rejected. New keys can take a couple of hours to activate.");
  if (!res.ok) throw new Error("Something went wrong while loading the weather. Try again shortly.");
  return res.json();
}

async function loadWeather(params) {
  setStatus("Loading weather…");
  try {
    const [current, forecast] = await Promise.all([
      getJSON("weather", params),
      getJSON("forecast", params),
    ]);
    lastData = { current, days: summariseForecast(forecast.list) };
    render();
    setStatus("");
    try { localStorage.setItem("lastCity", current.name); } catch {}
  } catch (err) {
    setStatus(err.message, true);
  }
}

// The forecast API returns 3-hour steps. Group them by day and keep min/max + midday icon.
function summariseForecast(list) {
  const today = new Date().toISOString().slice(0, 10);
  const byDay = {};
  for (const item of list) {
    const day = item.dt_txt.slice(0, 10);
    if (day === today) continue;
    (byDay[day] ||= []).push(item);
  }
  return Object.entries(byDay).slice(0, 5).map(([day, items]) => {
    const midday = items.reduce((best, it) =>
      Math.abs(+it.dt_txt.slice(11, 13) - 12) < Math.abs(+best.dt_txt.slice(11, 13) - 12) ? it : best);
    return {
      day,
      min: Math.min(...items.map((i) => i.main.temp_min)),
      max: Math.max(...items.map((i) => i.main.temp_max)),
      icon: midday.weather[0].icon,
      label: midday.weather[0].description,
    };
  });
}

function moodFor(weather) {
  const main = weather.main.toLowerCase();
  if (weather.icon.endsWith("n") && main === "clear") return "night";
  if (main === "thunderstorm") return "storm";
  if (["rain", "drizzle"].includes(main)) return "rain";
  if (main === "snow") return "snow";
  if (["clouds", "mist", "fog", "haze", "smoke"].includes(main)) return "clouds";
  return "clear";
}

function render() {
  if (!lastData) return;
  const { current: c, days } = lastData;
  const w = c.weather[0];

  document.body.dataset.mood = moodFor(w);
  $("place").textContent = `${c.name}, ${c.sys.country}`;
  $("desc").textContent = w.description;
  $("temp").textContent = `${toDisplay(c.main.temp)}°${unit}`;
  $("icon").src = `https://openweathermap.org/img/wn/${w.icon}@2x.png`;
  $("icon").alt = w.description;
  $("feels").textContent = tempText(c.main.feels_like);
  $("humidity").textContent = `${c.main.humidity}%`;
  $("wind").textContent = `${Math.round(c.wind.speed * 3.6)} km/h`;
  $("pressure").textContent = `${c.main.pressure} hPa`;
  $("current").hidden = false;

  const list = $("forecast");
  list.replaceChildren(...days.map((d) => {
    const li = document.createElement("li");
    const name = new Date(d.day + "T12:00:00").toLocaleDateString("en-IN", { weekday: "short" });
    li.innerHTML = `<div class="day"></div><img alt="" src="https://openweathermap.org/img/wn/${d.icon}@2x.png"><div class="range"></div>`;
    li.querySelector(".day").textContent = name;
    li.querySelector("img").alt = d.label;
    li.querySelector(".range").innerHTML = `${tempText(d.max)} <span>${tempText(d.min)}</span>`;
    return li;
  }));
  $("forecast-wrap").hidden = false;
}

$("search-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const city = $("city").value.trim();
  if (city) loadWeather({ q: city });
});

$("locate").addEventListener("click", () => {
  if (!navigator.geolocation) return setStatus("Your browser doesn't support location.", true);
  setStatus("Finding your location…");
  navigator.geolocation.getCurrentPosition(
    (pos) => loadWeather({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
    () => setStatus("Location permission was denied. Search for a city instead.", true)
  );
});

document.querySelectorAll(".units button").forEach((btn) =>
  btn.addEventListener("click", () => {
    unit = btn.dataset.unit;
    document.querySelectorAll(".units button").forEach((b) =>
      b.setAttribute("aria-pressed", String(b === btn)));
    render();
  })
);

if (!CONFIG.API_KEY || CONFIG.API_KEY === "YOUR_API_KEY_HERE") {
  setStatus("Add your OpenWeather API key in config.js to get started.", true);
} else {
  let start = "Pune";
  try { start = localStorage.getItem("lastCity") || start; } catch {}
  loadWeather({ q: start });
}
