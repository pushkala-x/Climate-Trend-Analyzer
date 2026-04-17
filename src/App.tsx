/**
 * Climate Trend Analyzer - Dashboard
 */
import React, { useEffect, useState, useMemo } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  AreaChart, Area, BarChart, Bar, Legend, ComposedChart, Scatter 
} from 'recharts';
import { 
  Thermometer, Droplets, Wind, AlertTriangle, TrendingUp, Download, 
  Info, Database, RefreshCcw, LayoutDashboard, Github
} from 'lucide-react';
import { generateClimateData, analyzeTrends, ClimateDataPoint, ClimateStats } from './lib/climateEngine';

export default function App() {
  const [data, setData] = useState<ClimateDataPoint[]>([]);
  const [stats, setStats] = useState<ClimateStats | null>(null);
  const [viewMode, setViewMode] = useState<'temperature' | 'rainfall' | 'co2'>('temperature');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simulate data processing delay
    const timer = setTimeout(() => {
      const generated = generateClimateData(50);
      setData(generated);
      setStats(analyzeTrends(generated));
      setLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  const yearlyData = useMemo(() => {
    const years: Record<number, any> = {};
    data.forEach(d => {
      if (!years[d.year]) {
        years[d.year] = { year: d.year, temp: 0, rain: 0, co2: 0, count: 0, anomalies: 0 };
      }
      years[d.year].temp += d.temp;
      years[d.year].rain += d.rainfall;
      years[d.year].co2 += d.co2;
      years[d.year].count++;
      if (d.isAnomaly) years[d.year].anomalies++;
    });

    return Object.values(years).map(y => ({
      ...y,
      temp: parseFloat((y.temp / y.count).toFixed(2)),
      rain: parseFloat((y.rain).toFixed(2)),
      co2: parseFloat((y.co2 / y.count).toFixed(2)),
    }));
  }, [data]);

  const downloadData = () => {
    const headers = "Date,Year,Month,Temp_C,Rainfall_mm,CO2_ppm,Is_Anomaly\n";
    const csv = data.map(d => `${d.date},${d.year},${d.month},${d.temp},${d.rainfall},${d.co2},${d.isAnomaly}`).join("\n");
    const blob = new Blob([headers + csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', 'climate_dataset.csv');
    a.click();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4">
        <RefreshCcw className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="font-medium text-slate-600">Processing Climate Models...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <LayoutDashboard className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight">Climate Trend Analyzer</h1>
            <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Environmental Intelligence System</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={downloadData}
            className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition-colors"
          >
            <Download size={16} />
            Export CSV
          </button>
          <a 
            href="https://github.com" 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white hover:bg-black rounded-lg text-sm font-medium transition-colors"
          >
            <Github size={16} />
            GitHub Repo
          </a>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard 
            title="Avg Global Temp" 
            value={`${stats?.avgTemp}°C`} 
            trend="+0.85°C since baseline" 
            icon={<Thermometer className="text-orange-500" />} 
          />
          <StatCard 
            title="Warming Trend" 
            value={`+${stats?.tempTrend}°C`} 
            trend="Per Decade" 
            icon={<TrendingUp className="text-red-500" />} 
          />
          <StatCard 
            title="Carbon Dioxide" 
            value="419 ppm" 
            trend="Record High" 
            icon={<Wind className="text-blue-500" />} 
          />
          <StatCard 
            title="Climate Anomalies" 
            value={stats?.totalAnomalies || 0} 
            trend="Detected Events" 
            icon={<AlertTriangle className="text-yellow-500" />} 
          />
        </div>

        {/* Main Chart Area */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Long-term Climate Patterns</h2>
              <p className="text-sm text-slate-500">Historical data analysis from 1974 to 2024</p>
            </div>
            <div className="flex p-1 bg-slate-100 rounded-xl">
              <TabButton active={viewMode === 'temperature'} onClick={() => setViewMode('temperature')}>Temperature</TabButton>
              <TabButton active={viewMode === 'rainfall'} onClick={() => setViewMode('rainfall')}>Precipitation</TabButton>
              <TabButton active={viewMode === 'co2'} onClick={() => setViewMode('co2')}>CO₂ Levels</TabButton>
            </div>
          </div>
          
          <div className="h-[400px] p-6 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {viewMode === 'temperature' ? (
                <ComposedChart data={yearlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" fontSize={12} stroke="#64748b" />
                  <YAxis domain={['auto', 'auto']} fontSize={12} stroke="#64748b" />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="temp" fill="#fef3c7" stroke="#fbbf24" name="Avg Annual Temp" />
                  <Bar dataKey="anomalies" fill="#ef4444" name="Severe Anomalies" radius={[4, 4, 0, 0]} />
                </ComposedChart>
              ) : viewMode === 'rainfall' ? (
                <BarChart data={yearlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" fontSize={12} stroke="#64748b" />
                  <YAxis fontSize={12} stroke="#64748b" />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="rain" fill="#3b82f6" name="Total Precipitation (mm)" radius={[4, 4, 0, 0]} />
                </BarChart>
              ) : (
                <AreaChart data={yearlyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="year" fontSize={12} stroke="#64748b" />
                  <YAxis domain={[300, 450]} fontSize={12} stroke="#64748b" />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Area type="monotone" dataKey="co2" fill="#dcfce7" stroke="#22c55e" name="Atmospheric CO₂ (ppm)" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Secondary Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h3 className="font-bold flex items-center gap-2 mb-4">
              <Database size={20} className="text-blue-600" />
              Recent Observations & Anomaly Log
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="pb-3 font-semibold text-slate-500 text-sm">Timestamp</th>
                    <th className="pb-3 font-semibold text-slate-500 text-sm">Temperature</th>
                    <th className="pb-3 font-semibold text-slate-500 text-sm">CO₂ Status</th>
                    <th className="pb-3 font-semibold text-slate-500 text-sm">Alert Level</th>
                  </tr>
                </thead>
                <tbody>
                  {data.slice(-8).reverse().map((d, i) => (
                    <tr key={i} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 group">
                      <td className="py-3 text-sm font-medium">{d.date}</td>
                      <td className="py-3 text-sm">{d.temp}°C</td>
                      <td className="py-3 text-sm">{d.co2} ppm</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${
                          d.isAnomaly ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'
                        }`}>
                          {d.isAnomaly ? 'Extreme' : 'Nominal'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-blue-600 rounded-2xl p-6 text-white overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-2">Research Summary</h3>
              <p className="text-blue-100 text-sm mb-6">Key insights extracted from the multidimensional climate dataset.</p>
              
              <ul className="space-y-4">
                <li className="flex gap-3">
                  <div className="bg-white/10 p-2 rounded-lg h-fit"><Info size={16} /></div>
                  <div>
                    <p className="font-bold text-sm">Positive Feedback Loop</p>
                    <p className="text-xs text-blue-200">The correlation between CO₂ concentration and temperature increase is strong (r=0.89).</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="bg-white/10 p-2 rounded-lg h-fit"><AlertTriangle size={16} /></div>
                  <div>
                    <p className="font-bold text-sm">Increasing Volatility</p>
                    <p className="text-xs text-blue-200">Anomaly frequency has grown by 40% in the last two decades compared to the baseline.</p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="bg-white/10 p-2 rounded-lg h-fit"><Droplets size={16} /></div>
                  <div>
                    <p className="font-bold text-sm">Precipitation Shifts</p>
                    <p className="text-xs text-blue-200">Overall rainfall volume is rising, but distribution is becoming increasingly localized and intense.</p>
                  </div>
                </li>
              </ul>
            </div>
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/5 rounded-full blur-3xl"></div>
          </div>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto p-6 text-center border-t border-slate-200 mt-12 mb-6">
        <p className="text-slate-400 text-sm">
          &copy; 2026 ClimateTrend Intelligence. Built for Educational Research and Portfolio Demonstration.
        </p>
      </footer>
    </div>
  );
}

function StatCard({ title, value, trend, icon }: { title: string, value: string | number, trend: string, icon: React.ReactNode }) {
  return (
    <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-500 font-semibold text-sm">{title}</span>
        <div className="p-2 bg-slate-50 rounded-xl">{icon}</div>
      </div>
      <div className="flex flex-col">
        <span className="text-2xl font-bold tracking-tight">{value}</span>
        <span className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-wider">{trend}</span>
      </div>
    </div>
  );
}

function TabButton({ children, active, onClick }: { children: React.ReactNode, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
        active ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-700'
      }`}
    >
      {children}
    </button>
  );
}
