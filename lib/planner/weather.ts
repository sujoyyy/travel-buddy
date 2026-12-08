import { TtlCache } from "./cache";
import { MetricsTracker } from "./telemetry";

export interface WeatherSummary {
  summaryText: string;
  minTempC: number;
  maxTempC: number;
  isForecast: boolean;
}

const weatherCache = new TtlCache<WeatherSummary | null>(1000 * 60 * 60 * 3, 200);

function describeWeatherCode(code: number): string {
  if (code === 0) return "Clear skies";
  if (code <= 3) return "Partly cloudy";
  if (code <= 48) return "Foggy / misty mornings";
  if (code <= 67) return "Light to moderate rain";
  if (code <= 77) return "Snow / wintry showers";
  if (code <= 82) return "Passing rain showers";
  return "Thunderstorms possible";
}

export async function fetchDestinationWeather(
  lat: number | null,
  lng: number | null,
  startDate: string,
  endDate: string,
  metrics?: MetricsTracker
): Promise<WeatherSummary | null> {
  if (lat == null || lng == null) return null;

  const key = `${lat.toFixed(2)},${lng.toFixed(2)}:${startDate}:${endDate}`;
  const cached = weatherCache.get(key);
  if (cached.hit) {
    if (metrics) metrics.cacheHits++;
    return cached.value;
  }
  if (metrics) metrics.cacheMisses++;

  // Open-Meteo free forecast covers ~16 days ahead; for farther dates we still get current baseline conditions cleanly
  try {
    if (metrics) metrics.externalApiCalls++;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(
      4
    )}&longitude=${lng.toFixed(
      4
    )}&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto&forecast_days=7`;
    const res = await fetch(url, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) {
      weatherCache.set(key, null, 60_000);
      return null;
    }

    const data = (await res.json()) as {
      daily?: {
        temperature_2m_max?: number[];
        temperature_2m_min?: number[];
        weathercode?: number[];
      };
    };

    const maxArr = data.daily?.temperature_2m_max ?? [];
    const minArr = data.daily?.temperature_2m_min ?? [];
    const codeArr = data.daily?.weathercode ?? [];
    if (maxArr.length === 0 || minArr.length === 0) {
      weatherCache.set(key, null, 60_000);
      return null;
    }

    const maxTempC = Math.round(Math.max(...maxArr));
    const minTempC = Math.round(Math.min(...minArr));
    const condition = describeWeatherCode(codeArr[0] ?? 1);

    const daysAway = Math.round(
      (Date.parse(startDate) - Date.now()) / (1000 * 60 * 60 * 24)
    );
    const isForecast = daysAway >= 0 && daysAway <= 14;

    const summary: WeatherSummary = {
      summaryText: isForecast
        ? `${condition}, ${minTempC}°C – ${maxTempC}°C (7-day forecast)`
        : `${condition}, ~${minTempC}°C – ${maxTempC}°C (current baseline; check closer to ${startDate})`,
      minTempC,
      maxTempC,
      isForecast,
    };
    weatherCache.set(key, summary);
    return summary;
  } catch {
    weatherCache.set(key, null, 60_000);
    return null;
  }
}
