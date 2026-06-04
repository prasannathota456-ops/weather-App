const cityEl = document.getElementById("city");
const tempEl = document.getElementById("temp");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const feelsEl = document.getElementById("feels");
const pressureEl = document.getElementById("pressure");
const timeEl = document.getElementById("time");
const hourlyEl = document.getElementById("hourly");

const sunBall = document.getElementById("sunBall");

async function getWeather(city = "Hyderabad") {

try {

const geoRes = await fetch(
`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`
);

const geoData = await geoRes.json();

if (!geoData.results || geoData.results.length === 0) {
alert("City not found");
return;
}

const place = geoData.results[0];

const weatherRes = await fetch(
`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,wind_speed_10m&hourly=temperature_2m&daily=sunrise,sunset&timezone=auto`
);

const data = await weatherRes.json();

/* ---------------- UI UPDATE ---------------- */

cityEl.innerText = place.name;
tempEl.innerText = Math.round(data.current.temperature_2m) + "°C";
humidityEl.innerText = data.current.relative_humidity_2m + "%";
windEl.innerText = data.current.wind_speed_10m + " km/h";
feelsEl.innerText = Math.round(data.current.apparent_temperature) + "°C";
pressureEl.innerText = Math.round(data.current.surface_pressure);
timeEl.innerText = new Date().toLocaleString();

/* ---------------- HOURLY ---------------- */

hourlyEl.innerHTML = "";

if (data.hourly?.time) {
for (let i = 0; i < 12; i++) {
hourlyEl.innerHTML += `
<div class="hour-card">
<p>${data.hourly.time[i].split("T")[1]}</p>
<b>${Math.round(data.hourly.temperature_2m[i])}°</b>
</div>
`;
}
}

/* ---------------- SUN ARC (FIXED PERFECTLY) ---------------- */

if (data.daily?.sunrise?.[0] && data.daily?.sunset?.[0]) {

const sunrise = new Date(data.daily.sunrise[0]);
const sunset = new Date(data.daily.sunset[0]);
const now = new Date();

/* UI */
document.getElementById("sunrise").innerText =
sunrise.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});

document.getElementById("sunset").innerText =
sunset.toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});

/* progress */
let progress = (now - sunrise) / (sunset - sunrise);
progress = Math.max(0, Math.min(1, progress));

/* GET REAL ARC SIZE (NO HARDCODE) */
const arc = document.querySelector(".arc-container");
const rect = arc.getBoundingClientRect();

const width = rect.width;
const height = rect.height;

/* SUN MOVEMENT (RIGHT → LEFT) */
const x = width - (progress * width);
const y = height - Math.sin(progress * Math.PI) * height;

/* APPLY (NO EXTRA OFFSET BUG) */
sunBall.style.left = `${x}px`;
sunBall.style.top = `${y}px`;
}

} catch (err) {
console.log(err);
alert("Weather load failed");
}
}

/* ---------------- SEARCH FIX ---------------- */

document.getElementById("searchBtn").addEventListener("click", () => {
const city = document.getElementById("cityInput").value.trim();
if (city) getWeather(city);
});

document.getElementById("cityInput").addEventListener("keypress", (e) => {
if (e.key === "Enter") {
const city = e.target.value.trim();
if (city) getWeather(city);
}
});

/* INIT */
getWeather();