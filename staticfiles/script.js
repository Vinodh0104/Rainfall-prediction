document.addEventListener('DOMContentLoaded', function() {
    // Update date and time
    function updateDateTime() {
        const now = new Date();
        const dateTimeString = now.toLocaleString(); // You can customize the format
        document.getElementById('date-time').textContent = dateTimeString;
    }

    // Function to fetch weather data
    function fetchWeather(latitude, longitude) {
        const apiKey = "53ca4008f95c4ad4816165015252002";  // 🔹 Replace with your WeatherAPI key
        const url = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${latitude},${longitude}`;

        document.getElementById('weather-loading').style.display = 'block';
        document.getElementById('weather-error').style.display = 'none';
        document.getElementById('weather-info').innerHTML = '';

        fetch(url)
            .then(response => {
                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                displayWeather(data);
            })
            .catch(error => {
                console.error("Weather API Error:", error);
                document.getElementById('weather-loading').style.display = 'none';
                document.getElementById('weather-error').textContent = "Error fetching weather data: " + error.message;
                document.getElementById('weather-error').style.display = 'block';
            });
    }

    // Function to display weather data and populate form
    function displayWeather(data) {
        document.getElementById('weather-loading').style.display = 'none';
        const weather = data.current;

        const weatherHTML = `
            <p><strong>Temperature:</strong> ${weather.temp_c}°C</p>
            <p><strong>Humidity:</strong> ${weather.humidity}%</p>
            <p><strong>Cloud Cover:</strong> ${weather.cloud}%</p>
            <p><strong>Wind Speed:</strong> ${weather.wind_kph} km/h</p>
            <p><strong>Pressure:</strong> ${weather.pressure_mb} hPa</p>
            <p><strong>Wind Direction:</strong> ${weather.wind_degree}° (${weather.wind_dir})</p>
        `;

        document.getElementById('weather-info').innerHTML = weatherHTML;

        // Populate prediction form with fetched data. If the Weather API doesn't provide them, use default values.
        document.getElementById('temperature').value = weather.temp_c;
        document.getElementById('humidity').value = weather.humidity;
        document.getElementById('dew_point').value = weather.dewpoint_c || 10; // Example Default
        document.getElementById('cloud').value = weather.cloud;
        document.getElementById('sunshine').value = weather.uv || 5;       // Example Default
        document.getElementById('wind_direction').value = weather.wind_degree;
        document.getElementById('wind_speed').value = weather.wind_kph;
        document.getElementById('pressure').value = weather.pressure_mb;
    }

    // Get user location
    function getLocation() {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                position => {
                    const latitude = position.coords.latitude;
                    const longitude = position.coords.longitude;
                    document.getElementById('location-details').textContent = `Latitude: ${latitude}, Longitude: ${longitude}`;
                    fetchWeather(latitude, longitude); // Fetch weather after getting location
                },
                error => {
                    document.getElementById('location-details').textContent = "Error getting location: " + error.message;
                    console.error("Geolocation Error:", error);
                }
            );
        } else {
            document.getElementById('location-details').textContent = "Geolocation is not supported by this browser.";
        }
    }

    // Handle form submission and prediction
    const predictionForm = document.getElementById('prediction-form');
    predictionForm.addEventListener('submit', function(event) {
        event.preventDefault(); // Prevent default form submission

        const temperature = document.getElementById('temperature').value;
        const humidity = document.getElementById('humidity').value;
        const dew_point = document.getElementById('dew_point').value;
        const cloud = document.getElementById('cloud').value;
        const sunshine = document.getElementById('sunshine').value;
        const wind_direction = document.getElementById('wind_direction').value;
        const wind_speed = document.getElementById('wind_speed').value;
        const pressure = document.getElementById('pressure').value;

        // Create form data
        const formData = new FormData();
        formData.append('temperature', temperature);
        formData.append('humidity', humidity);
        formData.append('dew_point', dew_point);
        formData.append('cloud', cloud);
        formData.append('sunshine', sunshine);
        formData.append('wind_direction', wind_direction);
        formData.append('wind_speed', wind_speed);
        formData.append('pressure', pressure);

        // Make POST request to Django view
        fetch('/predict/', {  // Ensure this URL matches your urls.py
            method: 'POST',
            body: formData,
            headers: {
                'X-CSRFToken': getCookie('csrftoken')  // Include CSRF token
            }
        })
        .then(response => response.json())
        .then(data => {
            const predictionResultDiv = document.getElementById('prediction-result');
            if (data.prediction) {
                predictionResultDiv.textContent = 'Predicted Rainfall: ' + data.prediction;
                predictionResultDiv.classList.remove('error'); // Remove error class if it exists
            } else if (data.error) {
                predictionResultDiv.textContent = 'Error: ' + data.error;
                predictionResultDiv.classList.add('error'); // Add error class
            }
        })
        .catch(error => {
            console.error('Error:', error);
            const predictionResultDiv = document.getElementById('prediction-result');
            predictionResultDiv.textContent = 'An error occurred during the prediction.';
            predictionResultDiv.classList.add('error'); // Add error class
        });
    });

    // CSRF token retrieval function (required for Django POST requests)
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                // Does this cookie string begin with the name we want?
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    // Call functions to initialize
    updateDateTime();
    getLocation();
    setInterval(updateDateTime, 1000); // Update every second
});