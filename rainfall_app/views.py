import numpy as np
import pandas as pd
import joblib
import json
import requests
from django.shortcuts import render
from django.http import JsonResponse
from django.conf import settings  
from django.middleware.csrf import get_token
from django.views.decorators.csrf import csrf_exempt

# Load the model globally
MODEL_PATH = settings.MODEL_PATH  # Ensure this path is correct
try:
    model = joblib.load(MODEL_PATH)
    print("✅ Model loaded successfully")
except Exception as e:
    print(f"❌ Error loading model: {e}")
    model = None  # Prevent crashing if model fails
def predict_rainfall(temperature, humidity, dew_point, cloud, sunshine, wind_direction, wind_speed, pressure):
    try:
        if not hasattr(model, "predict"):
            raise TypeError("❌ Loaded object is not a valid model.")

        feature_names = ["temperature", "humidity", "dew_point", "cloud", "sunshine", "wind_direction", "wind_speed", "pressure"]
        input_data = pd.DataFrame([[temperature, humidity, dew_point, cloud, sunshine, wind_direction, wind_speed, pressure]], columns=feature_names)

        print(f"📊 Input Data for Prediction:\n{input_data}")

        predicted_rainfall = model.predict(input_data)[0]  # Model Prediction
        print(f"🌧️ Predicted Rainfall: {predicted_rainfall}")  # Debugging Line

        # Categorizing rainfall intensity
        if predicted_rainfall < 2:
            impact = "No Rainfall - No significant impact on crops."
        elif predicted_rainfall < 2.5:
            impact = "Light Rainfall - Slight moisture for dryland crops (Millets, Pulses)."
        elif predicted_rainfall < 7.6:
            impact = "Moderate Rainfall - Good for Wheat, Maize, and Vegetables, but may cause minor fungal issues in root crops (Onion, Garlic)."
        elif predicted_rainfall < 50:
            impact = "Heavy Rainfall - Beneficial for Rice, Sugarcane, and Jute, but may lead to lodging in Pulses, Maize, and Wheat."
        else:
            impact = "Violent Rainfall - High risk of flooding. Groundnut, Tomato, and Chickpea may suffer from waterlogging. Soil erosion may affect all crops."

        return f"{predicted_rainfall:.2f} mm ({impact})"

    except Exception as e:
        print(f"❌ Error in Prediction: {e}")
        return f"Error: {e}"


def home(request):
    csrf_token = get_token(request)  
    return render(request, 'rainfall_app/home.html', {'csrf_token': csrf_token})

@csrf_exempt
def predict(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body.decode('utf-8'))

            fields = ['temperature', 'humidity', 'dew_point', 'cloud', 'sunshine', 'wind_direction', 'wind_speed', 'pressure']
            values = [data.get(field) for field in fields]

            if None in values:
                return JsonResponse({'error': 'Missing input values'})

            prediction = predict_rainfall(*map(float, values))

            response_data = {'prediction': prediction}
            print(f"🔄 API Response: {response_data}")  # Debugging Line
            return JsonResponse(response_data)

        except Exception as e:
            print(f"❌ API Error: {e}")
            return JsonResponse({'error': str(e)})
    else:
        return JsonResponse({'error': 'Invalid request method'})
