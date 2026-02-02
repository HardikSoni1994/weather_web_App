const apiKey = "5a65d99b06294725aa644623253005";
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const mainTempreture = document.getElementById('current-tempreture');
const mainCondition = document.getElementById('main-condition');
const subDetails = document.getElementById('sub-details');

function updateLiveClock() {
    const dateTimeElement = document.getElementById('current-date-time');
    const now = new Date();

    // 1. Date Format: Monday, 2 Feb
    const dateOptions = { weekday: 'long', day: 'numeric', month: 'short' };
    const datePart = now.toLocaleDateString('en-US', dateOptions);

    // 2. Time Format: 09:32 PM
    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: true };
    const timePart = now.toLocaleTimeString('en-US', timeOptions);

    // 3. Screen par display karna
    if (dateTimeElement) {
        dateTimeElement.innerHTML = `${datePart} | ${timePart}`;
    }
}

// Har 1 second (1000ms) mein function ko call karo
setInterval(updateLiveClock, 1000);

// Page load hote hi turant dikhane ke liye ek baar call karo
updateLiveClock();

// function updateTime() {
//     const now = new Date();
//     const options = { weekday: 'long', day: 'numeric', month: 'short' };
//     const dateString = now.toLocaleDateString('en-US', options);
    
//     // Agar aapke HTML mein date ka placeholder hai toh:
//     document.getElementById('current-date').innerText = dateString;
//     console.log(dateString); // Abhi console mein check karo
// }
// setInterval(updateTime, 1000); // Har second update hoga

async function checkWeather(city) {
     if(!city) return;
    searchBtn.style.opacity = "0.5";
    searchBtn.innerText = "wait...";

    const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=4&aqi=no`;
    const response = await fetch(url);
    const data = await response.json();

    searchBtn.style.opacity = "1";
    searchBtn.innerHTML = `<span class="material-symbols-rounded">search</span>`;

    // 1. Temperature aur Condition Text
    mainTempreture.innerHTML = `${Math.round(data.current.temp_c)}°C`;
    const isDay = data.current.is_day;
    const conditionText = data.current.condition.text;

    // 2. Condition Text ke saath hi Icon dikhana (Horizontal line ki jaroorat nahi)
    const iconColor = isDay === 1 ? "#FFD700" : "#BDC3C7";
    const iconName = isDay === 1 ? "light_mode" : "dark_mode";

    mainCondition.innerHTML = `${conditionText} <span class="material-symbols-rounded" style="color: ${iconColor}; font-size: 45px; vertical-align: middle; margin-left: 10px;">${iconName}</span>`;

    // 3. Weekly Forecast Loop (Jo page refresh par kat raha tha)
    const weeklyPreview = document.querySelector('.weekly-preview');
    weeklyPreview.innerHTML = '';

    data.forecast.forecastday.forEach(day => {
        const iconUrl = "https:" + day.day.condition.icon;
        weeklyPreview.innerHTML += `
            <div class="day-item">
                <p style="margin-bottom: 5px; font-weight: 600;">${Math.round(day.day.avgtemp_c)}°</p>
                <img src="${iconUrl}" width="35px">
            </div>`;
    });

    // 4. Stats update
    document.querySelector('.temp-card p').innerHTML = `<span class="material-symbols-rounded">location_on</span> ${data.location.name}`;
    document.querySelector('.weather-stats').innerHTML = `
        <span><span class="material-symbols-rounded">air</span> ${data.current.wind_mph} mph</span>
        <span><span class="material-symbols-rounded">water_drop</span> ${data.current.humidity}%</span>`;
}

searchBtn.addEventListener('click', () => checkWeather(cityInput.value));
// Jab input field mein 'Enter' dabayein, tab bhi search ho
cityInput.addEventListener('keyup', (event) => {
    if (event.key === "Enter") {
        checkWeather(cityInput.value);
    }
});
checkWeather("Surat"); // Default