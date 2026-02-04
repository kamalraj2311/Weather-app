const apiKey = "YOUR_API_KEY"; // use real key locally only

const loader = document.getElementById("loader");
const error = document.getElementById("error");
const result = document.getElementById("result");
const forecast = document.getElementById("forecast");
const forecastTitle = document.getElementById("forecastTitle");

/* THEME */
const toggle = document.getElementById("themeToggle");
toggle.onclick = () => {
  document.body.classList.toggle("dark");
  localStorage.setItem(
    "theme",
    document.body.classList.contains("dark") ? "dark" : "light"
  );
};
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
}

/* SEARCH */
function searchWeather() {
  const city = document.getElementById("city").value.trim();
  if (!city) return;
  fetchWeather(`q=${encodeURIComponent(city)}`);
}

/* LOCATION */
function getLocationWeather() {
  navigator.geolocation.getCurrentPosition(pos => {
    fetchWeather(`lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
  });
}

/* FETCH WEATHER */
function fetchWeather(query) {
  loader.classList.remove("hidden");
  error.classList.add("hidden");
  result.classList.add("hidden");
  forecast.innerHTML = "";
  forecastTitle.classList.add("hidden");

  fetch(`https://api.openweathermap.org/data/2.5/weather?${query}&appid=${apiKey}&units=metric`)
    .then(res => {
      if (!res.ok) throw new Error(res.status);
      return res.json();
    })
    .then(data => {
      loader.classList.add("hidden");
      result.classList.remove("hidden");

      document.querySelector(".empty-state")?.remove();
      document.getElementById("location").innerText =
        `${data.name}, ${data.sys.country}`;
      document.getElementById("temp").innerText = data.main.temp + " °C";

      document.getElementById("feels").innerText =
        data.main.feels_like + " °C";
      document.getElementById("pressure").innerText =
        data.main.pressure + " hPa";
      document.getElementById("visibility").innerText =
        data.visibility / 1000 + " km";

      const icon = data.weather[0].icon;
      document.getElementById("condition").innerHTML = `
        <img src="https://openweathermap.org/img/wn/${icon}@2x.png">
        <p>${data.weather[0].main}</p>
      `;

      getForecast(data.name);
    })
    .catch(() => {
      loader.classList.add("hidden");
      error.classList.remove("hidden");
      error.innerText = "❌ Unable to fetch weather";
    });
}

/* FORECAST */
function getForecast(city) {
  fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`)
    .then(res => res.json())
    .then(data => {
      forecastTitle.classList.remove("hidden");
      for (let i = 0; i < data.list.length; i += 8) {
        const day = data.list[i];
        forecast.innerHTML += `
          <div>
            <p>${new Date(day.dt_txt).toDateString().slice(0,10)}</p>
            <img src="https://openweathermap.org/img/wn/${day.weather[0].icon}.png">
            <p>${day.main.temp} °C</p>
          </div>
        `;
      }
    });
}
