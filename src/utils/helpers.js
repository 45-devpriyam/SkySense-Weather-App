export const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const ICON_URL = (icon) =>
  `https://openweathermap.org/img/wn/${icon}@2x.png`;

export function celsiusToFahrenheit(c) {
  return Math.round((c * 9) / 5 + 32);
}

export function formatTemp(celsius, unit) {
  if (celsius === undefined || celsius === null || Number.isNaN(celsius)) {
    return '—';
  }
  const v = unit === 'F' ? celsiusToFahrenheit(celsius) : Math.round(celsius);
  return `${v}`;
}

export function tempSuffix(unit) {
  return unit === 'F' ? '°F' : '°C';
}

/**
 * OpenWeather uses: unix UTC + timezone shift (sec) for local display of sunrise/sunset.
 */
export function localDateFromUnix(unixUtc, timezoneSec) {
  return new Date((unixUtc + timezoneSec) * 1000);
}

export function formatTimeShort(date) {
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatDayName(unixUtc, timezoneSec) {
  const d = localDateFromUnix(unixUtc, timezoneSec);
  return d.toLocaleDateString('en-US', { weekday: 'long' });
}

export function formatDateShort(unixUtc, timezoneSec) {
  const d = localDateFromUnix(unixUtc, timezoneSec);
  return d.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function dayLengthLabel(sunriseUnix, sunsetUnix) {
  const sec = Math.max(0, sunsetUnix - sunriseUnix);
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  return `${h}h ${m}m`;
}

export function maxPopToday(forecastList) {
  if (!forecastList?.length) return 0;
  const now = Date.now() / 1000;
  const end = now + 86400;
  let max = 0;
  for (const item of forecastList) {
    if (item.dt >= now && item.dt <= end && item.pop != null) {
      max = Math.max(max, item.pop);
    }
  }
  if (max === 0) {
    for (const item of forecastList.slice(0, 8)) {
      if (item.pop != null) max = Math.max(max, item.pop);
    }
  }
  return Math.round(max * 100);
}

export function nextHourlySlots(forecastList, count = 7) {
  if (!forecastList?.length) return [];
  const now = Date.now() / 1000;
  const upcoming = forecastList.filter((item) => item.dt >= now);
  const list = upcoming.length ? upcoming : forecastList;
  return list.slice(0, count);
}

export function tomorrowPreview(forecastList) {
  if (!forecastList?.length) return null;
  const now = Date.now() / 1000;
  const tomorrowStart = now + 86400;
  const found = forecastList.find((item) => item.dt >= tomorrowStart);
  return found || forecastList[Math.min(8, forecastList.length - 1)];
}
