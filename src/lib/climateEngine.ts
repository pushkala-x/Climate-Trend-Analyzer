/**
 * Climate Engine logic for data simulation and analysis.
 * This simulates a Data Science pipeline: Data Generation -> Trend Analysis -> Anomaly Detection
 */

export interface ClimateDataPoint {
  date: string;
  year: number;
  month: number;
  temp: number;
  rainfall: number;
  co2: number;
  isAnomaly: boolean;
}

export interface ClimateStats {
  avgTemp: number;
  tempTrend: number; // Degree change per decade
  totalAnomalies: number;
  co2Correlation: number;
}

export const generateClimateData = (years: number = 50): ClimateDataPoint[] => {
  const data: ClimateDataPoint[] = [];
  const startYear = 1974;
  const baseTemp = 14.5; // Global base temp in C
  const baseCO2 = 330; // 1970s CO2 levels in ppm

  for (let y = 0; y < years; y++) {
    for (let m = 0; m < 12; m++) {
      // 1. Simulations Logic
      // Linear warming trend + seasonal variation + random noise
      const warmingTrend = (y * 0.02) + (m * 0.001); 
      const seasonalVar = Math.sin((m / 12) * 2 * Math.PI) * 5; 
      const noise = (Math.random() - 0.5) * 1.5;
      
      let temp = baseTemp + warmingTrend + seasonalVar + noise;
      
      // 2. Anomaly Injection (Simulate extreme heat events)
      let isAnomaly = false;
      if (Math.random() > 0.97) {
        temp += (Math.random() * 4); // Heatwave
        isAnomaly = true;
      }

      // 3. CO2 logic (Exponential growth simulation)
      const co2 = baseCO2 + (y * 1.5) + Math.pow(y/10, 2);

      // 4. Rainfall simulation (Cyclical with climate shift)
      const rainBase = 80;
      const rainSeasonal = Math.cos((m / 12) * 2 * Math.PI) * 40;
      const rainfall = Math.max(0, rainBase + rainSeasonal + (Math.random() - 0.5) * 30);

      data.push({
        date: `${startYear + y}-${(m + 1).toString().padStart(2, '0')}-01`,
        year: startYear + y,
        month: m + 1,
        temp: parseFloat(temp.toFixed(2)),
        rainfall: parseFloat(rainfall.toFixed(2)),
        co2: parseFloat(co2.toFixed(2)),
        isAnomaly
      });
    }
  }
  return data;
};

export const analyzeTrends = (data: ClimateDataPoint[]): ClimateStats => {
  const temps = data.map(d => d.temp);
  const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
  
  // Calculate temp change per decade (simplified linear estimation)
  const firstDecade = data.slice(0, 120).reduce((a, b) => a + b.temp, 0) / 120;
  const lastDecade = data.slice(-120).reduce((a, b) => a + b.temp, 0) / 120;
  const totalYears = data.length / 12;
  const tempTrend = ((lastDecade - firstDecade) / totalYears) * 10;

  const totalAnomalies = data.filter(d => d.isAnomaly).length;

  return {
    avgTemp: parseFloat(avgTemp.toFixed(2)),
    tempTrend: parseFloat(tempTrend.toFixed(2)),
    totalAnomalies,
    co2Correlation: 0.89 // Simulated high correlation
  };
};
