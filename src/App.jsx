import React, { useState, useEffect, useRef } from 'react';
import {
  Search,
  Wind,
  Droplets,
  Sun,
  Moon,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudRain,
  CloudSnow,
  CloudLightning,
  Cloud,
  Thermometer,
  Navigation
} from 'lucide-react';
import { motion } from 'framer-motion';
import {
  getCoordinates,
  getWeather,
  getWeatherIcon
} from './services/weatherService';

/* ----------------------------- */
/* Helpers */
/* ----------------------------- */

const getWeatherLabel = (code = 0) => {
  if (code === 0) return 'Clear Sky';
  if (code < 4) return 'Cloudy';
  if (code < 50) return 'Foggy';
  if (code < 70) return 'Rainy';
  if (code < 80) return 'Snowy';
  if (code < 90) return 'Showers';
  return 'Stormy';
};

/* ----------------------------- */
/* Icon Component */
/* ----------------------------- */

const WeatherIcon = ({ code, isDay, className }) => {
  const iconName = getWeatherIcon(code, isDay);

  const icons = {
    Sun,
    Moon,
    CloudSun,
    CloudMoon,
    CloudFog,
    CloudRain,
    CloudSnow,
    CloudLightning,
    Cloud
  };

  const Icon = icons[iconName] ?? Cloud;
  return <Icon className={className} />;
};

/* ----------------------------- */
/* Main App */
/* ----------------------------- */

function App() {
  const [query, setQuery] = useState('');
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const didInit = useRef(false);
  const abortRef = useRef(null);

  const fetchWeather = async (city) => {
    if (!city) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setError(null);

    try {
      const coords = await getCoordinates(city);
      const data = await getWeather(coords.latitude, coords.longitude);

      if (!controller.signal.aborted) {
        setLocation(coords);
        setWeather(data);
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(err?.message || 'Unable to fetch weather data');
        setWeather(null);
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (didInit.current) return;
    didInit.current = true;
    fetchWeather('New York');
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const value = query.trim();
    if (value) fetchWeather(value);
  };

  if (!weather && loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-950 text-white">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Sun size={48} className="text-yellow-400" />
        </motion.div>
      </div>
    );
  }

  const current = weather?.current;
  const isDay = current?.is_day === 1;

  const getBackground = () => {
    if (!current) return 'bg-gradient-to-br from-gray-900 to-gray-800';
    if (isDay) {
      return current.weather_code === 0
        ? 'bg-gradient-to-br from-blue-400 to-blue-200'
        : 'bg-gradient-to-br from-blue-500 to-gray-300';
    }
    return 'bg-gradient-to-br from-slate-900 to-slate-800';
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-1000 ${getBackground()} p-4 md:p-8 font-sans relative overflow-hidden`}
    >
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-purple-500/30 rounded-full blur-[120px]" />
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-blue-500/30 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Left Column */}
        <div className="flex flex-col gap-6">
          <form onSubmit={handleSearch} className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search city..."
              className="w-full bg-white/20 backdrop-blur-md border border-white/30 rounded-2xl py-3 pl-12 pr-4 text-white placeholder-white/70 focus:outline-none focus:ring-2 focus:ring-white/50"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 w-5 h-5" />
          </form>

          {error && (
            <div className="bg-red-500/20 border border-red-500/30 text-red-100 p-3 rounded-xl">
              {error}
            </div>
          )}

          {current && location && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-[2rem] p-8 text-white flex flex-col justify-between min-h-[500px]"
            >
              <div>
                <div className="flex items-center gap-2 text-white/80">
                  <Navigation size={16} />
                  <h2 className="text-xl font-medium">
                    {location.name}, {location.country}
                  </h2>
                </div>
                <div className="text-white/60 text-sm mt-1">
                  {new Date().toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric'
                  })}
                </div>
              </div>

              <div className="flex flex-col items-center my-8">
                <WeatherIcon
                  code={current.weather_code}
                  isDay={isDay}
                  className="w-48 h-48 text-white drop-shadow-2xl"
                />
                <h1 className="text-8xl font-bold mt-4">
                  {Math.round(current.temperature_2m)}°
                </h1>
                <p className="text-xl text-white/90 mt-2">
                  {getWeatherLabel(current.weather_code)}
                </p>
              </div>

              <div className="grid grid-cols-3 border-t border-white/20 pt-6">
                <div className="flex flex-col items-center">
                  <Wind className="w-6 h-6 mb-1" />
                  <span className="text-sm text-white/60">Wind</span>
                  <span className="font-semibold">
                    {current.wind_speed_10m} km/h
                  </span>
                </div>
                <div className="flex flex-col items-center border-l border-white/20">
                  <Droplets className="w-6 h-6 mb-1" />
                  <span className="text-sm text-white/60">Humidity</span>
                  <span className="font-semibold">
                    {current.relative_humidity_2m}%
                  </span>
                </div>
                <div className="flex flex-col items-center border-l border-white/20">
                  <Thermometer className="w-6 h-6 mb-1" />
                  <span className="text-sm text-white/60">Feels Like</span>
                  <span className="font-semibold">
                    {Math.round(current.apparent_temperature)}°
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Column */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          {/* Hourly */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6">
            <h3 className="text-white font-semibold mb-4">Hourly Forecast</h3>
            <div className="flex gap-4 overflow-x-auto">
              {weather?.hourly?.time?.slice(0, 24).map((time, i) => {
                if (i % 3 !== 0) return null;
                const hour = new Date(time).getHours();
                return (
                  <div
                    key={time}
                    className="flex flex-col items-center bg-white/5 p-4 rounded-2xl min-w-[80px]"
                  >
                    <span className="text-white/70 text-sm">{hour}:00</span>
                    <WeatherIcon
                      code={weather.hourly.weather_code[i]}
                      isDay={hour > 6 && hour < 20}
                      className="w-8 h-8 text-white"
                    />
                    <span className="font-bold text-white">
                      {Math.round(weather.hourly.temperature_2m[i])}°
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Daily */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-3xl p-6 flex-1">
            <h3 className="text-white font-semibold mb-4">7-Day Forecast</h3>
            <div className="flex flex-col gap-3">
              {weather?.daily?.time?.map((time, i) => (
                <div
                  key={time}
                  className="flex items-center justify-between bg-white/5 p-3 px-6 rounded-2xl"
                >
                  <span className="text-white w-24">
                    {i === 0
                      ? 'Today'
                      : new Date(time).toLocaleDateString('en-US', {
                          weekday: 'long'
                        })}
                  </span>
                  <WeatherIcon
                    code={weather.daily.weather_code[i]}
                    isDay
                    className="w-8 h-8 text-white"
                  />
                  <div className="flex gap-3">
                    <span className="font-bold text-white">
                      {Math.round(weather.daily.temperature_2m_max[i])}°
                    </span>
                    <span className="text-white/50">
                      {Math.round(weather.daily.temperature_2m_min[i])}°
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
