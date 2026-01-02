const GEO_API_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Get latitude and longitude for a city name
 */
export const getCoordinates = async (city) => {
    if (!city || typeof city !== 'string') {
        throw new Error('City name must be a non-empty string');
    }

    const url = new URL(GEO_API_URL);
    url.searchParams.set('name', city.trim());
    url.searchParams.set('count', '1');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');

    const response = await fetch(url.toString());

    if (!response.ok) {
        throw new Error(`Geocoding request failed (${response.status})`);
    }

    const data = await response.json();

    if (data.error) {
        throw new Error(data.reason || 'Geocoding API error');
    }

    if (!data.results || data.results.length === 0) {
        throw new Error('City not found');
    }

    const { latitude, longitude, name, country, admin1 } = data.results[0];

    return {
        latitude,
        longitude,
        name,
        country,
        state: admin1 ?? null
    };
};

/**
 * Get weather forecast data
 */
export const getWeather = async (latitude, longitude) => {
    if (
        typeof latitude !== 'number' ||
        typeof longitude !== 'number'
    ) {
        throw new Error('Latitude and longitude must be numbers');
    }

    const url = new URL(WEATHER_API_URL);
    url.searchParams.set('latitude', latitude.toString());
    url.searchParams.set('longitude', longitude.toString());
    url.searchParams.set(
        'current',
        'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m'
    );
    url.searchParams.set(
        'hourly',
        'temperature_2m,weather_code,relative_humidity_2m'
    );
    url.searchParams.set(
        'daily',
        'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset'
    );
    url.searchParams.set('timezone', 'auto');
    url.searchParams.set('forecast_days', '7');

    const response = await fetch(url.toString());

    if (!response.ok) {
        throw new Error(`Weather request failed (${response.status})`);
    }

    const data = await response.json();

    if (data.error) {
        throw new Error(data.reason || 'Weather API error');
    }

    return data;
};

/**
 * Map WMO weather codes to icon names
 */
export const getWeatherIcon = (code, isDay = true) => {
    if (typeof code !== 'number') return 'Cloud';

    const day = Boolean(isDay);

    if (code === 0) return day ? 'Sun' : 'Moon';

    if ([1, 2, 3].includes(code)) {
        return day ? 'CloudSun' : 'CloudMoon';
    }

    if ([45, 48].includes(code)) return 'CloudFog';

    if (
        [
            51, 53, 55,
            56, 57,
            61, 63, 65,
            66, 67,
            80, 81, 82
        ].includes(code)
    ) {
        return 'CloudRain';
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return 'CloudSnow';
    }

    if ([95, 96, 99].includes(code)) {
        return 'CloudLightning';
    }

    return 'Cloud';
};
