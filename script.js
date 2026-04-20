const apiKey = "64f5d25cdb034e163ce3a4f82fec79bb";

function setBackground(condition) {
  const bg = document.getElementById("bg");

  if (condition.includes("Rain")) {
    bg.style.background = "linear-gradient(135deg,#0f172a,#1e293b)";
  } 
  else if (condition.includes("Cloud")) {
    bg.style.background = "linear-gradient(135deg,#334155,#0f172a)";
  } 
  else if (condition.includes("Snow")) {
    bg.style.background = "linear-gradient(135deg,#e2e8f0,#94a3b8)";
  } 
  else {
    bg.style.background = "linear-gradient(135deg,#1e3a8a,#0f172a)";
  }
}

function showLoading(state) {
  document.getElementById("loading").style.display = state ? "block" : "none";
}

/* CURRENT WEATHER */
async function getWeather(city) {
  showLoading(true);

  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
  );

  const data = await res.json();

  if (data.cod !== 200) {
    alert("City not found");
    showLoading(false);
    return;
  }

  document.getElementById("city").textContent = data.name;
  document.getElementById("temp").textContent = Math.round(data.main.temp) + "°";
  document.getElementById("feels").textContent = Math.round(data.main.feels_like) + "°";
  document.getElementById("wind").textContent = data.wind.speed + " km/h";
  document.getElementById("humidity").textContent = data.main.humidity + "%";
  document.getElementById("condition").textContent = data.weather[0].main;

  document.getElementById("icon").src =
    `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

  setBackground(data.weather[0].main);

  showLoading(false);

  getForecast(city);
}

/* 5-DAY FORECAST */
async function getForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
  );

  const data = await res.json();

  const container = document.getElementById("forecast");
  container.innerHTML = "";

  const daily = data.list.filter(item => item.dt_txt.includes("12:00:00"));

  daily.forEach(day => {
    const div = document.createElement("div");
    div.innerHTML = `
      <p>${day.dt_txt.split(" ")[0]}</p>
      <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png">
      <h4>${Math.round(day.main.temp)}°</h4>
    `;
    container.appendChild(div);
  });
}

/* SEARCH */
function searchCity() {
  const city = document.getElementById("searchInput").value;
  if (!city.trim()) return;
  getWeather(city);
}

/* ENTER KEY */
document.getElementById("searchInput").addEventListener("keypress", e => {
  if (e.key === "Enter") searchCity();
});

/* 📍 AUTO LOCATION */
navigator.geolocation.getCurrentPosition(pos => {
  const lat = pos.coords.latitude;
  const lon = pos.coords.longitude;

  fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
  )
  .then(res => res.json())
  .then(data => getWeather(data.name));
});