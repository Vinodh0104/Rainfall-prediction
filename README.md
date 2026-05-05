# Rainfall Prediction System using Machine Learning

A smart web-based rainfall prediction system developed to predict rainfall using weather parameters and machine learning. This project focuses on Indian weather conditions and helps farmers by providing accurate rainfall prediction and crop-related insights.

The system uses **Random Forest Regression** and is built using **Python, Django, HTML, CSS, JavaScript, MySQL, and phpMyAdmin**.

---

## Key Features

- Rainfall Prediction using Machine Learning
- Random Forest Regression Model
- Manual Weather Input Option
- Google Location Integration
- Prediction of Rainfall in mm
- Crop Impact Suggestions
- Responsive and User-Friendly Interface

---

## Tech Stack

**Frontend:** HTML, CSS, JavaScript  
**Backend:** Django (Python)  
**Machine Learning:** Random Forest Regression  
**Database:** MySQL  
**Libraries:** Pandas, NumPy, Scikit-learn, Matplotlib  
**Tools:** VS Code 

---

## Workflow

1. User opens the website  
2. User allows location access or enters weather details manually  
3. Input data is sent to the ML model  
4. Random Forest Regression predicts rainfall  
5. System displays rainfall prediction in mm  
6. Crop-related suggestions are shown based on prediction

---

## Project Modules

- User Interface Module  
- Weather Input Module  
- Location Integration Module  
- ML Prediction Module  
- Result Display Module  
- Database Management Module

---

## Setup Instructions

```bash
# Install required packages
pip install -r requirements.txt

# Create MySQL database
Database Name: rainfall_prediction

# Run migrations
python manage.py makemigrations
python manage.py migrate

# Start Django server
python manage.py runserver

# Open in Browser
http://127.0.0.1:8000/
