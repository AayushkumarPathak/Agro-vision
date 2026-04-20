import React, { useState, useEffect } from 'react';
import { TestTube, AlertTriangle } from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import WeatherCard from '../components/dashboard/WeatherCard';
import StatCard from '../components/dashboard/StatCard';
import DiseaseDetectionModule from '../components/features/DiseaseDetectionModule';
import CropRecommendationModule from '../components/features/CropRecommendationModule';
import HistoryModule from '../components/features/HistoryModule';
import ChatbotModule from '../components/features/ChatbotModule';
import useAuthStore from '../store/useAuthStore';

const Dashboard = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [weatherData, setWeatherData] = useState(null);
  const { user, token } = useAuthStore();

  useEffect(() => {
    const fetchWeather = async (lat, lon) => {
      try {
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`);
        const data = await res.json();
        setWeatherData(data);
      } catch (e) {
        console.error("Weather fetch failed", e);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => fetchWeather(position.coords.latitude, position.coords.longitude),
        () => fetchWeather(28.61, 77.20)
      );
    } else {
      fetchWeather(28.61, 77.20);
    }
  }, []);

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} onLogout={onLogout} />

      <div className="flex-1 flex flex-col h-screen relative overflow-hidden">
        <Header user={user} />
        
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 pb-24">
          
          {activeTab === 'dashboard' && (
            <>
              <div>
                <h2 className="text-2xl font-bold text-slate-800">Overview</h2>
                <p className="text-slate-500">Welcome back, {user?.username || 'Farmer'}. Here's your farm summary.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                <WeatherCard data={weatherData} />
                <StatCard title="Soil Nitrogen" value="Optimal" subValue="120 kg/ha" icon={<TestTube className="w-5 h-5 text-emerald-600" />} color="bg-emerald-50 text-emerald-600" />
                <StatCard title="Alerts" value="2 New" subValue="Pest detected" icon={<AlertTriangle className="w-5 h-5 text-amber-600" />} color="bg-amber-50 text-amber-600" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                  <DiseaseDetectionModule />
                </div>
                <div className="lg:col-span-1">
                  <CropRecommendationModule weatherData={weatherData} />
                </div>
              </div>
            </>
          )}

          {activeTab === 'disease' && <DiseaseDetectionModule fullPage />}
          {activeTab === 'crop' && <CropRecommendationModule weatherData={weatherData} fullPage />}
          {activeTab === 'chatbot' && <ChatbotModule fullPage />}
          {activeTab === 'history' && <HistoryModule />}

        </div>
      </div>
    </div>
  );
};

export default Dashboard;