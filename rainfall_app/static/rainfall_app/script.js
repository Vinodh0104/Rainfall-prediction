document.addEventListener('DOMContentLoaded', function () {
    function updateDateTime() {
        document.getElementById('date-time').textContent = new Date().toLocaleString();
    }

    function fetchWeather(latitude, longitude) {
        console.log(`Fetching weather for lat: ${latitude}, lon: ${longitude}`);

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto`;

        fetch(url)
            .then(response => response.json())
            .then(data => {
                displayWeather(data);
                autofillWeatherData(data);
            })
            .catch(err => {
                console.error("Weather API Error:", err);
                document.getElementById('weather-info').innerHTML = "Failed to fetch weather data.";
            });
    }
    function displayWeather(data) {
        if (!data || !data.daily || !data.daily.time) {
            document.getElementById('weather-info').innerHTML = "Weather data unavailable.";
            return;
        }
    
        const forecast = data.daily;
        let weatherHTML = `
            <h2 style="text-align: center; font-size: 24px; margin-bottom: 10px;">7-Day Weather Forecast</h2>
            <table class="weather-table">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Max Temp (°C)</th>
                        <th>Min Temp (°C)</th>
                        <th>Precipitation (mm)</th>
                    </tr>
                </thead>
                <tbody>`;
    
        for (let i = 0; i < forecast.time.length; i++) {
            weatherHTML += `
                <tr>
                    <td>${new Date(forecast.time[i]).toDateString()}</td>
                    <td>${forecast.temperature_2m_max[i]}°C</td>
                    <td>${forecast.temperature_2m_min[i]}°C</td>
                    <td>${forecast.precipitation_sum[i]} mm</td>
                </tr>`;
        }
    
        weatherHTML += `</tbody></table>`;
        document.getElementById('weather-info').innerHTML = weatherHTML;
    }
    
    
    
    function autofillWeatherData(data) {
        if (!data || !data.daily || !data.daily.temperature_2m_max) return;

        document.getElementById('temperature').value = data.daily.temperature_2m_max[0] || "";
        document.getElementById('humidity').value = 50; 
        document.getElementById('dew_point').value = 10; 
        document.getElementById('cloud').value = 50; 
        document.getElementById('sunshine').value = 5; 
        document.getElementById('wind_direction').value = 180; 
        document.getElementById('wind_speed').value = 10; 
        document.getElementById('pressure').value = 1013; 
    }

    function getLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                ({ coords }) => {
                    const lat = coords.latitude;
                    const lon = coords.longitude;
                    document.getElementById('location-details').innerHTML = `Latitude: ${lat}, Longitude: ${lon}`;
                    fetchWeather(lat, lon);
                },
                error => {
                    console.error("Geolocation Error:", error);
                    document.getElementById('location-details').innerHTML = "Location access denied. Enter manually.";
                }
            );
        } else {
            document.getElementById('location-details').innerHTML = "Geolocation is not supported by this browser.";
        }
    }

    document.getElementById('prediction-form').addEventListener('submit', function (event) {
        event.preventDefault();

        const formData = {
            temperature: parseFloat(document.getElementById('temperature').value),
            humidity: parseFloat(document.getElementById('humidity').value),
            dew_point: parseFloat(document.getElementById('dew_point').value),
            cloud: parseFloat(document.getElementById('cloud').value),
            sunshine: parseFloat(document.getElementById('sunshine').value),
            wind_direction: parseFloat(document.getElementById('wind_direction').value),
            wind_speed: parseFloat(document.getElementById('wind_speed').value),
            pressure: parseFloat(document.getElementById('pressure').value)
        };

        console.log("Sending Data to API:", formData);

        fetch('/predict/', {
            method: 'POST',
            headers: {
                'X-CSRFToken': getCookie('csrftoken'),
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        })
        .then(response => response.json())
        .then(({ prediction, error }) => {
            const resultDiv = document.getElementById('prediction-result');
            if (prediction) {
                console.log("API Response:", prediction);
                resultDiv.textContent = `Predicted Rainfall: ${prediction} mm`;
                changeBackground(prediction);
            } else {
                console.error("API Error:", error);
                resultDiv.textContent = `Error: ${error}`;
                resultDiv.classList.add('error');
            }
        })
        .catch(err => {
            console.error('API Request Failed:', err);
            document.getElementById('prediction-result').textContent = 'An error occurred during the prediction.';
        });
    });

    function changeBackground(prediction) {
        const body = document.body;
        prediction = parseFloat(prediction); // Ensure it's a number
    
        let imagePath = "/static/rainfall_app/img/norainfall.jpg"; // Default
    
        console.log("Prediction Value:", prediction); // Debugging
    
        if (!isNaN(prediction)) {
            if (prediction >= 50) {
                imagePath = "/static/rainfall_app/img/violent_rain.jpg";
            } else if (prediction >= 7.6) {
                imagePath = "/static/rainfall_app/img/heavy_rain.jpg";
            } else if (prediction >= 2.5) {
                imagePath = "/static/rainfall_app/img/moderate_rain.jpg";
            } else if (prediction >= 2) {
                imagePath = "/static/rainfall_app/img/light_rain.jpg";
            } else {
                imagePath = "/static/rainfall_app/img/norainfall.jpg"; // Handles `prediction <= 2`
            }
        }
    
        console.log("Changing Background to:", imagePath); // Debugging
    
        // Force a background update to prevent caching
        body.style.backgroundImage = "none";
        setTimeout(() => {
            body.style.backgroundImage = `url('${imagePath}?t=${new Date().getTime()}')`;
        }, 50);
    
        body.style.backgroundSize = "cover";
        body.style.backgroundRepeat = "no-repeat";
        body.style.backgroundPosition = "center";
    }
    

    function getCookie(name) {
        return document.querySelector('meta[name="csrf-token"]')?.content || null;
    }

    updateDateTime();
    setInterval(updateDateTime, 1000);
    getLocation();
});