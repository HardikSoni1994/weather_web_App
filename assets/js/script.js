// API Configuration
const API_KEY = '5a65d99b06294725aa644623253005';
const BASE_URL = 'https://api.weatherapi.com/v1';

// DOM Elements
const mainLocation = document.getElementById('main-location');
const currentDatetime = document.getElementById('current-datetime');
const weatherCondition = document.getElementById('weather-condition');
const weatherDetails = document.getElementById('weather-details');
const currentTemp = document.getElementById('current-temp');
const minTemp = document.getElementById('min-temp');
const maxTemp = document.getElementById('max-temp');
const windSpeed = document.getElementById('wind-speed');
const humidity = document.getElementById('humidity');
const visibility = document.getElementById('visibility');
const feelsLike = document.getElementById('feels-like');
const citySearch = document.getElementById('city-search');
const searchBtn = document.getElementById('search-btn');
const updateTime = document.getElementById('update-time');
const body = document.body;
const sun = document.getElementById('sun');
const moon = document.getElementById('moon');
const rainEffect = document.getElementById('rain-effect');
const stormEffect = document.getElementById('storm-effect');
const dustEffect = document.getElementById('dust-effect');
const cloudsContainer = document.querySelector('.clouds');
const forecastContainer = document.getElementById('forecast-container');

// Global variables
const defaultCities = ['London', 'New York', 'New Delhi', 'Bali'];
let currentCity = 'New Delhi';
let currentTimezone = 'Asia/Jakarta'; // Default timezone
let cityTimeInterval = null; // For updating city time

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    // Load default city weather
    fetchWeather(currentCity);
    
    // Load weather for other cities
    defaultCities.forEach(city => {
        if (city !== currentCity) {
            fetchCityWeather(city);
        }
    });
    
    // Update date and time (user's local time initially)
    updateDateTime();
    
    // Set up search functionality
    searchBtn.addEventListener('click', handleSearch);
    citySearch.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleSearch();
        }
    });
    
    // Set up city card click events
    document.querySelectorAll('.city-card').forEach(card => {
        card.addEventListener('click', function() {
            const city = this.getAttribute('data-city');
            fetchWeather(city);
        });
    });
    
    // Auto-update weather every 5 minutes
    setInterval(() => {
        fetchWeather(currentCity);
        defaultCities.forEach(city => {
            fetchCityWeather(city);
        });
    }, 300000); // 5 minutes

    forecastContainer.addEventListener('click', function(e) {
        const forecastDay = e.target.closest('.forecast-day');
        if (forecastDay && !forecastDay.classList.contains('today')) {
            // You can add functionality here, like showing more details
            forecastDay.classList.toggle('expanded');
        }
    });
});

// Handle search
function handleSearch() {
    const city = citySearch.value.trim();
    if (city) {
        fetchWeather(city);
        citySearch.value = '';
    }
}

// Fetch weather for main city
async function fetchWeather(city) {
    try {
        showLoading(true);
        // Fetch current weather AND forecast
        const [currentResponse, forecastResponse] = await Promise.all([
            fetch(`${BASE_URL}/current.json?key=${API_KEY}&q=${city}&aqi=no`),
            fetch(`${BASE_URL}/forecast.json?key=${API_KEY}&q=${city}&days=7&aqi=no&alerts=no`)
        ]);

        const response = await fetch(`${BASE_URL}/current.json?key=${API_KEY}&q=${city}&aqi=no`);
        
        if (!currentResponse.ok || !forecastResponse.ok) {
            throw new Error('City not found');
        }
        const currentData = await currentResponse.json();
        const forecastData = await forecastResponse.json();
        
        const data = await response.json();
        currentCity = city;
        updateMainWeather(data);
        updateWeeklyForecast(forecastData);
        updateDayNightMode(data.current.is_day);
        showLoading(false);
    } catch (error) {
        showLoading(false);
        alert('Error fetching weather data. Please check the city name and try again.');
        console.error('Error:', error);
    }
}

// Update weekly forecast display
function updateWeeklyForecast(data) {
    const forecastDays = data.forecast.forecastday;
    
    // Clear loading states
    forecastContainer.innerHTML = '';
    
    // Get today's date for comparison
    const today = new Date().toDateString();
    
    // Create forecast for each day
    forecastDays.forEach((day, index) => {
        const date = new Date(day.date);
        const dayName = getDayName(date);
        const isToday = date.toDateString() === today;

        // Get the average temperature for icon selection
        const avgTemp = (day.day.maxtemp_c + day.day.mintemp_c) / 2;
        const maxTemp = Math.round(day.day.maxtemp_c);
        const minTemp = Math.round(day.day.mintemp_c);

        // Get temperature class
        const highTempClass = getTemperatureClass(maxTemp, 'high');
        const lowTempClass = getTemperatureClass(minTemp, 'low');

        // Get weather icon based on condition and Temperature
        const weatherIcon = getWeatherIcon(day.day.condition.text, day.day.condition.code, 1, avgTemp);
        
        const forecastDay = document.createElement('div');
        forecastDay.className = `forecast-day ${isToday ? 'today' : ''}`;
        
        forecastDay.innerHTML = `
            <div class="day-name">${index === 0 ? 'Today' : dayName}</div>
            <div class="day-icon">${weatherIcon}</div>
            <div class="day-temp">
                <span class="high">${Math.round(day.day.maxtemp_c)}°</span> / 
                <span class="low">${Math.round(day.day.mintemp_c)}°</span>
            </div>
        `;
        
        forecastContainer.appendChild(forecastDay);
    });
}

// Helper function to get temperature class
function getTemperatureClass(temp, type = 'high') {
    if (temp >= 30) return type === 'high' ? 'hot' : 'hot';
    if (temp >= 20) return type === 'high' ? 'warm' : 'warm';
    if (temp >= 10) return type === 'high' ? 'mild' : 'mild';
    if (temp >= 0) return type === 'high' ? 'cool' : 'cool';
    return type === 'high' ? 'cold' : 'cold';
}

// Helper function to get day name
function getDayName(date) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[date.getDay()];
}

// Helper function to get weather icon based on condition code
function getWeatherIcon(conditionText, conditionCode, isDay = 1, Temperature = null) {
    const condition = conditionText.toLowerCase();
    const isDayTime = isDay === 1;
    
    // Clear/Sunny
    if (conditionCode === 1000) {
       return isDayTime ? '<i class="fas fa-sun" style="color: #FFD700;"></i>' : 
                          '<i class="fas fa-moon" style="color: #F0F0F0;"></i>';
    }
    
    // Partly cloudy
    if (conditionCode === 1003) {
        return isDayTime ? '<i class="fas fa-cloud-sun" style="color: #FFA500;"></i>' : 
                          '<i class="fas fa-cloud-moon" style="color: #C0C0C0;"></i>';
    }
    
    // Cloudy
    if (conditionCode === 1006 || conditionCode === 1009) {
        return '<i class="fas fa-cloud" style="color: #808080"></i>';
    }

    // Mist/Fog
    if (conditionCode >= 1030 && conditionCode <= 1135) {
        return '<i class="fas fa-smog" style="color: #A9A9A9;"></i>';
    }
    
    // Light Rain / Drizzle
    if ((conditionCode >= 1063 && conditionCode <= 1072) ||
        (conditionCode >= 1150 && conditionCode <= 1180)) { 
        return '<i class="fas fa-cloud-rain" style="color: #4682B4"></i>';
    }

    // Moderate/Heavy rain
    if (conditionCode >= 1183 && conditionCode <= 1201) {
        return '<i class="fas fa-cloud-showers-heavy" style="color: #1E90FF;"></i>';
    }
    
    // Snow
    if (conditionCode >= 1066 && conditionCode <= 1237) {
        return '<i class="fas fa-snowflake" style="color: #ADD8E6"></i>';
    }

    // Thunderstorm
    if (conditionCode >= 1273 && conditionCode <= 1282) {
        return '<i class="fas fa-bolt" style="color: #FFD700"></i>';
    }
    
    // Fog/Mist
    if (conditionCode >= 1030 && conditionCode <= 1135) {
        return '<i class="fas fa-smog"></i>';
    }

    // Temperature-based icons
    if (temperature !== null) {
        if (temperature <= 0) {
            return '<i class="fas fa-thermometer-empty" style="color: #87CEEB;"></i>';
        } else if (temperature > 0 && temperature <= 10) {
            return '<i class="fas fa-thermometer-quarter" style="color: #6495ED;"></i>';
        } else if (temperature > 10 && temperature <= 20) {
            return '<i class="fas fa-thermometer-half" style="color: #FFA500;"></i>';
        } else if (temperature > 20 && temperature <= 30) {
            return '<i class="fas fa-thermometer-three-quarters" style="color: #FF8C00;"></i>';
        } else {
            return '<i class="fas fa-thermometer-full" style="color: #FF4500;"></i>';
        }
    }
    
    // Default icon
    return isDayTime ? '<i class="fas fa-cloud-sun" style="color: #FFA500;"></i>' : 
                      '<i class="fas fa-cloud-moon" style="color: #C0C0C0;"></i>';
}

// Fetch weather for other cities
async function fetchCityWeather(city) {
    try {
        const response = await fetch(`${BASE_URL}/current.json?key=${API_KEY}&q=${city}&aqi=no`);
        
        if (!response.ok) {
            return;
        }
        
        const data = await response.json();
        updateCityCard(city, data);
    } catch (error) {
        console.error('Error fetching city weather:', error);
    }
}

// Update main weather display
function updateMainWeather(data) {
    const { location, current } = data;
    
    // Update location
    mainLocation.textContent = `${location.name}, ${location.country}`;
    
    // Update weather condition
    weatherCondition.textContent = current.condition.text;
    
    // Create weather details description
    const details = `Temperature: ${current.temp_c}°C, feels like ${current.feelslike_c}°C. Wind: ${current.wind_kph} km/h from ${current.wind_dir}. Humidity: ${current.humidity}%.`;
    weatherDetails.textContent = details;
    
    // Update temperatures
    currentTemp.textContent = `${Math.round(current.temp_c)}°`;
    feelsLike.textContent = `${Math.round(current.feelslike_c)}°`;
    
    // For min/max temp, using current temp as placeholder
    minTemp.textContent = `${Math.round(current.temp_c - 2)}°`;
    maxTemp.textContent = `${Math.round(current.temp_c + 2)}°`;
    
    // Update other details
    windSpeed.textContent = `${current.wind_kph} km/h`;
    humidity.textContent = `${current.humidity}%`;
    visibility.textContent = `${current.vis_km} km`;
    
    // Update last updated time (user's local time)
    const now = new Date();
    updateTime.textContent = now.toLocaleTimeString();
    
    // Update weather icon/condition
    updateWeatherCondition(current.condition.text);

    // Update weather animations based on condition and wind speed
    updateWeatherAnimations(current.condition.text, current.wind_kph);
    
    // Get city's timezone from API and update time display
    if (location.tz_id) {
        currentTimezone = location.tz_id;
        
        // Clear previous interval if exists
        if (cityTimeInterval) {
            clearInterval(cityTimeInterval);
        }
        
        // Update city time immediately
        updateCityTime();
        
        // Update city time every second
        cityTimeInterval = setInterval(updateCityTime, 1000);
    }
}

// Update Weather Animation
function updateWeatherAnimations(condition, windSpeedKph) {
    const conditionLower = condition.toLowerCase();
    
    // Reset all effects first
    resetWeatherEffects();
    
    // Remove all weather classes from body
    body.classList.remove('weather-stormy', 'weather-rainy', 'weather-dusty');
    
    // Check for storm conditions (high wind + rain/thunder)
    if ((conditionLower.includes('storm') || conditionLower.includes('thunder') || 
         conditionLower.includes('hurricane') || conditionLower.includes('cyclone')) ||
        (windSpeedKph > 30 && (conditionLower.includes('rain') || conditionLower.includes('shower')))) {
        
        activateStormEffect(windSpeedKph);
        
    } 
    // Check for heavy rain conditions
    else if (conditionLower.includes('heavy rain') || conditionLower.includes('torrential') ||
             conditionLower.includes('downpour')) {
        
        activateHeavyRainEffect();
        
    }
    // Check for regular rain conditions
    else if (conditionLower.includes('rain') || conditionLower.includes('drizzle') ||
             conditionLower.includes('shower')) {
        
        activateRainEffect();
        
    }
    // Check for dust/sand conditions
    else if (conditionLower.includes('dust') || conditionLower.includes('sand') ||
             conditionLower.includes('haze') || conditionLower.includes('smoke') ||
             conditionLower.includes('fog') || conditionLower.includes('mist')) {
        
        activateDustEffect();
        
    }
    // Check for snow
    else if (conditionLower.includes('snow') || conditionLower.includes('blizzard') ||
             conditionLower.includes('sleet')) {
        
        activateSnowEffect();
    }
}

// reset all weather effects
function resetWeatherEffects() {
    rainEffect.classList.remove('active', 'heavy');
    stormEffect.classList.remove('active');
    dustEffect.classList.remove('active');
}

// activate rain effect
function activateRainEffect() {
    createRainDrops(15);
    rainEffect.classList.add('active');
    body.classList.add('weather-rainy');
}

// activate heavy rain effect
function activateHeavyRainEffect() {
    createRainDrops(30);
    rainEffect.classList.add('active', 'heavy');
    body.classList.add('weather-rainy');
    
    // Make clouds darker for heavy rain
    document.querySelectorAll('.cloud').forEach(cloud => {
        cloud.style.background = 'rgba(80, 80, 100, 0.9)';
    });
}

// activate storm effect
function activateStormEffect(windSpeed) {
    stormEffect.classList.add('active');
    body.classList.add('weather-stormy');
    
    // Adjust wind animation speed based on actual wind speed
    const windSpeedMultiplier = Math.min(windSpeed / 20, 3); // Cap at 3x speed
    document.querySelectorAll('.wind-particle').forEach(particle => {
        particle.style.animationDuration = `${2 / windSpeedMultiplier}s`;
    });
    
    // Make clouds very dark for storm
    document.querySelectorAll('.cloud').forEach(cloud => {
        cloud.style.background = 'rgba(60, 60, 80, 0.95)';
        cloud.style.animationDuration = '8s';
    });
}

// activate dust effect
function activateDustEffect() {
    dustEffect.classList.add('active');
    body.classList.add('weather-dusty');
    
    // Make clouds dusty colored
    document.querySelectorAll('.cloud').forEach(cloud => {
        cloud.style.background = 'rgba(180, 160, 120, 0.7)';
    });
}

// activate snow effect (bonus)
function activateSnowEffect() {
    // You can create snow effect similar to rain but with white particles
    // For now, we'll just adjust clouds
    document.querySelectorAll('.cloud').forEach(cloud => {
        cloud.style.background = 'rgba(220, 220, 240, 0.9)';
    });
}




// Update date and time for the city's timezone
function updateCityTime() {
    if (!currentTimezone) return;
    
    try {
        const now = new Date();
        
        // Format the date/time in the city's timezone
        const options = { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
            timeZone: currentTimezone
        };
        
        // Get formatted string for the city's timezone
        const cityTimeString = now.toLocaleDateString('en-US', options);
        
        // Also get the time part separately for day/night detection
        const cityTimeOnly = now.toLocaleTimeString('en-US', { 
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true,
            timeZone: currentTimezone
        });
        
        currentDatetime.textContent = cityTimeString;
        
    } catch (error) {
        console.error('Error updating city time:', error);
        // Fallback to local time if timezone fails
        updateDateTime();
    }
}

// Original function for user's local time (fallback)
function updateDateTime() {
    const now = new Date();
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true
    };
    
    currentDatetime.textContent = now.toLocaleDateString('en-US', options);
}

// Update city card
function updateCityCard(city, data) {
    const cityCard = document.querySelector(`.city-card[data-city="${city}"]`);
    if (!cityCard) return;
    
    const { current } = data;
    
    // Update city name if needed
    const cityNameElement = cityCard.querySelector('.city-name');
    if (cityNameElement.textContent === city) {
        cityNameElement.textContent = `${data.location.name}`;
    }
    
    // Update weather and temp
    cityCard.querySelector('.city-weather').textContent = current.condition.text;
    cityCard.querySelector('.city-temp').textContent = `${Math.round(current.temp_c)}°C`;
    
    // Update details
    const details = cityCard.querySelector('.city-details');
    details.innerHTML = `
        <span><i class="fas fa-wind"></i> ${current.wind_kph} km/h</span>
        <span><i class="fas ${current.is_day ? 'fa-sun' : 'fa-moon'}"></i> ${current.humidity}%</span>
        <span><i class="fas fa-road"></i> ${current.vis_km}km</span>
    `;
}

// Update day/night mode - NOW BASED ON CITY'S LOCAL TIME
function updateDayNightMode(isDay) {
    if (isDay === 1) {
        body.classList.remove('night-mode');
        sun.style.opacity = '1';
        moon.style.opacity = '0';
    } else {
        body.classList.add('night-mode');
        sun.style.opacity = '0';
        moon.style.opacity = '1';
    }
}

// Update weather condition (for visual effects)
function updateWeatherCondition(condition) {
    const conditionLower = condition.toLowerCase();
    const clouds = document.querySelectorAll('.cloud');
    
    // Reset all clouds
    clouds.forEach(cloud => {
        cloud.style.opacity = '0.8';
        cloud.style.animationPlayState = 'running';
    });
    
    // Adjust based on condition
    if (conditionLower.includes('clear') || conditionLower.includes('sunny')) {
        clouds.forEach(cloud => {
            cloud.style.opacity = '0.3';
        });
    } else if (conditionLower.includes('cloud') || conditionLower.includes('overcast')) {
        clouds.forEach(cloud => {
            cloud.style.opacity = '0.9';
        });
    } else if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
        clouds.forEach(cloud => {
            cloud.style.animationDuration = '40s';
        });
    } else if (conditionLower.includes('storm') || conditionLower.includes('thunder')) {
        clouds.forEach(cloud => {
            cloud.style.animationDuration = '15s';
        });
    }
}

// Show/hide loading state
function showLoading(isLoading) {
    const searchBtnIcon = searchBtn.querySelector('i');
    if (isLoading) {
        searchBtnIcon.classList.remove('fa-search');
        searchBtnIcon.classList.add('fa-spinner', 'fa-spin');
        searchBtn.disabled = true;
    } else {
        searchBtnIcon.classList.remove('fa-spinner', 'fa-spin');
        searchBtnIcon.classList.add('fa-search');
        searchBtn.disabled = false;
    }
}

// Add some sample data for demonstration when API has issues and include wind speed
function loadSampleData() {
    console.log("Loading sample data for demonstration");
    
    const sampleData = {
        location: {
            name: "Jakarta",
            country: "Indonesia",
            tz_id: "Asia/Jakarta"
        },
        current: {
            temp_c: 30,
            feelslike_c: 32,
            condition: {
                text: "Partly cloudy",
                code: 1003
            },
            wind_kph: 12,
            wind_dir: "NE",
            humidity: 65,
            vis_km: 10,
            is_day: 1
        }
    };
    
    // Sample forecast data
    const sampleForecast = {
        forecast: {
            forecastday: [
                {
                    date: new Date().toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 32,
                        mintemp_c: 26,
                        condition: {
                            text: "Partly cloudy",
                            code: 1003
                        }
                    }
                },
                {
                    date: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 33,
                        mintemp_c: 27,
                        condition: {
                            text: "Sunny",
                            code: 1000
                        }
                    }
                },
                {
                    date: new Date(Date.now() + 172800000).toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 31,
                        mintemp_c: 26,
                        condition: {
                            text: "Light rain",
                            code: 1183
                        }
                    }
                },
                {
                    date: new Date(Date.now() + 259200000).toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 30,
                        mintemp_c: 25,
                        condition: {
                            text: "Cloudy",
                            code: 1006
                        }
                    }
                },
                {
                    date: new Date(Date.now() + 345600000).toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 32,
                        mintemp_c: 26,
                        condition: {
                            text: "Partly cloudy",
                            code: 1003
                        }
                    }
                },
                {
                    date: new Date(Date.now() + 432000000).toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 34,
                        mintemp_c: 27,
                        condition: {
                            text: "Sunny",
                            code: 1000
                        }
                    }
                },
                {
                    date: new Date(Date.now() + 518400000).toISOString().split('T')[0],
                    day: {
                        maxtemp_c: 33,
                        mintemp_c: 27,
                        condition: {
                            text: "Patchy rain",
                            code: 1063
                        }
                    }
                }
            ]
        }
    };
    
    updateMainWeather(sampleData);
    updateWeeklyForecast(sampleForecast);
}

// Function to create dynamic rain drops
function createRainDrops(count) {
    rainEffect.innerHTML = '';
    
    for (let i = 1; i <= count; i++) {
        const raindrop = document.createElement('div');
        raindrop.className = 'raindrop';
        raindrop.style.setProperty('--i', Math.random() * 20); // Random position
        raindrop.style.left = `${Math.random() * 100}%`; // Random horizontal position
        raindrop.style.animationDelay = `${Math.random() * 2}s`; // Random delay
        rainEffect.appendChild(raindrop);
    }
}

// Initialize with sample data if API fails initially
setTimeout(() => {
    if (!mainLocation.textContent || mainLocation.textContent === "Califn Danang") {
        loadSampleData();
    }
}, 3000);