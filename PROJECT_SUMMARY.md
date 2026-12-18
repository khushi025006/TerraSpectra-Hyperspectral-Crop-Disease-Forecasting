# TerraSpectra - Project Summary

## 1. Project Overview
TerraSpectra is an AI/ML-based crop monitoring and disease forecasting project.
It analyzes tomato leaf images and hyperspectral data to study changes in plant health.

## 2. Technologies Used
- Python
- Pandas and NumPy
- Scikit-learn
- React.js
- Vite
- Recharts
- HTML and CSS

## 3. Dataset Information
- Crop: Tomato
- Dataset: Hyperspectral tomato leaf dataset
- Disease studied: Alternaria protenta
- Trial analyzed: Trial 4
- RGB images: 247
- Monitored plants: 11
- Plant-day records: 71
- Leaf-part records: 245

## 4. Machine Learning Models
The forecasting module evaluates:
- Linear Regression
- Random Forest
- Gradient Boosting
- Persistence Baseline

## 5. Model Evaluation
Models are evaluated using Leave-One-Plant-Out validation.

Evaluation metrics:
- Mean Absolute Error (MAE)
- Root Mean Squared Error (RMSE)

## 6. Dashboard Modules
- Dashboard Overview
- Hyperspectral Analysis
- Symptom Analysis
- RGB Image Analysis
- Plant Monitoring
- Capture Conditions
- Disease Forecasting
- Reports and Data Export

## 7. Forecasting Features
The forecasting module studies:
- Green pixel percentage
- Yellow pixel percentage
- Brown pixel percentage

It includes model comparison, plant-wise performance,
and actual-versus-predicted visualizations.

## 8. Project Limitations
The current forecasting experiment uses RGB-derived colour indicators.
Results are exploratory and should not be interpreted as validated
disease diagnosis or general crop disease predictions.

## 9. Future Scope
- Expand analysis to more crop varieties.
- Include additional environmental features.
- Evaluate on independent datasets.
- Improve forecasting generalization.
- Explore deep learning approaches.

## 10. Conclusion
TerraSpectra combines data analysis, machine learning,
hyperspectral research, and interactive visualization
to support experimental crop health monitoring.
