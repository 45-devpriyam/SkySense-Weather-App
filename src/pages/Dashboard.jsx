import React from 'react';
import MainWeatherCard from '../components/MainWeatherCard';
import HourlyForecast from '../components/HourlyForecast';
import TodayHighlights from '../components/TodayHighlights';
import OtherCities from '../components/OtherCities';
import SunriseSunset from '../components/SunriseSunset';
import Loader from '../components/Loader';
import { useApp } from '../context/AppContext';

export default function Dashboard() {
  const {
    current,
    forecast,
    uvIndex,
    loading,
    error,
    unit,
    setUnit,
    otherCities,
    otherLoading,
  } = useApp();

  const tz = current?.timezone ?? 0;

  return (
    <div className="contentGrid">
      <main className="centerPanel">
        {loading && !current && <Loader />}
        {error && !loading && !current && (
          <Loader message="Enter a valid city or check your API key." />
        )}
        {current && (
          <>
            <MainWeatherCard
              current={current}
              unit={unit}
              onUnitChange={setUnit}
            />
            <HourlyForecast
              forecast={forecast}
              unit={unit}
              timezoneSec={tz}
            />
          </>
        )}
      </main>

      <aside className="rightPanel">
        {current && (
          <>
            <TodayHighlights
              current={current}
              forecast={forecast}
              uvIndex={uvIndex}
            />
            <SunriseSunset current={current} />
          </>
        )}
        <OtherCities
          cities={otherCities}
          unit={unit}
          loading={otherLoading}
        />
      </aside>
    </div>
  );
}
