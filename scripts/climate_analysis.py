import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.linear_model import LinearRegression

def generate_climate_data(years=50):
    """
    Simulates climate data for research.
    """
    date_rng = pd.date_range(start='1974-01-01', periods=years*12, freq='MS')
    df = pd.DataFrame(date_rng, columns=['date'])
    df['year'] = df['date'].dt.year
    df['month'] = df['date'].dt.month
    
    # Simulate Temperature
    warming_trend = (df.index * 0.02 / 12)
    seasonal_var = np.sin((df['month'] / 12) * 2 * np.pi) * 5
    noise = np.random.normal(0, 0.5, len(df))
    df['temp'] = 14.5 + warming_trend + seasonal_var + noise
    
    # Anomaly Detection Simulation
    df['is_anomaly'] = (np.random.rand(len(df)) > 0.97).astype(int)
    df.loc[df['is_anomaly'] == 1, 'temp'] += np.random.uniform(2, 5, df['is_anomaly'].sum())
    
    # CO2 Levels
    df['co2'] = 330 + (df.index / 12 * 1.5) + (df.index / 12)**2 * 0.01
    
    return df

def perform_trend_analysis(df):
    """
    Calculates statistical trends using Linear Regression.
    """
    # Yearly aggregation
    yearly = df.groupby('year').agg({'temp': 'mean', 'co2': 'mean', 'is_anomaly': 'sum'}).reset_index()
    
    # Regression
    X = yearly[['year']].values
    y = yearly['temp'].values
    model = LinearRegression()
    model.fit(X, y)
    
    trend_coeff = model.coef_[0] * 10 # Change per decade
    print(f"Decadal Warming Trend: {trend_coeff:.2f}°C")
    
    return yearly, model

def plot_results(yearly, model):
    """
    Visualizes findings.
    """
    plt.figure(figsize=(12, 6))
    sns.lineplot(data=yearly, x='year', y='temp', label='Avg Annual Temp')
    
    # Trendline
    X = yearly[['year']].values
    plt.plot(X, model.predict(X), color='red', linestyle='--', label='Trendline')
    
    plt.title('Global Temperature Trend (1974-2024)')
    plt.xlabel('Year')
    plt.ylabel('Temperature (°C)')
    plt.legend()
    plt.grid(True)
    plt.savefig('climate_trend_output.png')
    print("Graph saved as climate_trend_output.png")

if __name__ == "__main__":
    print("Starting Climate Trend Analysis...")
    dataset = generate_climate_data()
    yearly_df, trend_model = perform_trend_analysis(dataset)
    plot_results(yearly_df, trend_model)
    print("Analysis Complete.")
