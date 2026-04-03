import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { BASE_URL } from '../utils/helpers';

const API_KEY =
  process.env.REACT_APP_WEATHER_API_KEY ||
  process.env.REACT_APP_OPENWEATHER_API_KEY ||
  'edfa7c0867eed5625cc63fcd4fcded10';

export async function fetchCurrentWeather(query) {
  const { data } = await axios.get(`${BASE_URL}/weather`, {
    params: { q: String(query).trim(), appid: API_KEY, units: 'metric' },
  });
  return data;
}

async function fetchCurrent(city) {
  return fetchCurrentWeather(city);
}

async function fetchForecast(city) {
  const { data } = await axios.get(`${BASE_URL}/forecast`, {
    params: { q: city, appid: API_KEY, units: 'metric' },
  });
  return data;
}

async function fetchUvi(lat, lon) {
  try {
    const { data } = await axios.get(`${BASE_URL}/uvi`, {
      params: { lat, lon, appid: API_KEY },
    });
    return data.value;
  } catch {
    return null;
  }
}

export function useWeather(city) {
  const [current, setCurrent] = useState(null);
  const [forecast, setForecast] = useState(null);
  const [uvIndex, setUvIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    if (!city?.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const [cur, fc] = await Promise.all([
        fetchCurrent(city.trim()),
        fetchForecast(city.trim()),
      ]);
      setCurrent(cur);
      setForecast(fc);
      const { lat, lon } = cur.coord;
      const uvi = await fetchUvi(lat, lon);
      setUvIndex(uvi);
    } catch (e) {
      setCurrent(null);
      setForecast(null);
      setUvIndex(null);
      const msg =
        e?.response?.status === 404
          ? 'City not found. Try another name.'
          : e?.message || 'Failed to load weather.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [city]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    current,
    forecast,
    uvIndex,
    loading,
    error,
    refetch: load,
  };
}

const PRESET_CITIES = [
  'New York,US',
  'Dubai,AE',
  'Beijing,CN',
  'Toronto,CA',
];

export function useOtherCitiesWeather() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const results = await Promise.all(
        PRESET_CITIES.map(async (q) => {
          try {
            const { data } = await axios.get(`${BASE_URL}/weather`, {
              params: { q, appid: API_KEY, units: 'metric' },
            });
            return {
              key: q,
              name: data.name,
              country: data.sys?.country,
              temp: data.main?.temp,
              tempMin: data.main?.temp_min,
              tempMax: data.main?.temp_max,
              icon: data.weather?.[0]?.icon,
              condition: data.weather?.[0]?.main,
            };
          } catch {
            return {
              key: q,
              name: q.split(',')[0],
              country: '',
              temp: null,
              tempMin: null,
              tempMax: null,
              icon: '02d',
              condition: '—',
              error: true,
            };
          }
        })
      );
      if (!cancelled) {
        setCities(results);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return { cities, loading };
}
