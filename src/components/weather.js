import React, { useState, useEffect } from "react";
import { WiDaySunny, WiMoonWaxingCrescent4 } from "react-icons/wi";
import AnimatedWeather from "react-animated-weather";
const Weather = () => {
    const [city, setCity] = useState("");
    const [weather, setWeather] = useState(null);
    const [error, setError] = useState("");
    const [darkMode, setDarkMode] = useState(false);
    const [loading, setLoading] = useState(false);
    const [forecast, setForecast] = useState([]);

    const API_KEY = process.env.REACT_APP_WEATHER_API_KEY;

    useEffect(() => {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                fetchWeatherByLocation(
                    position.coords.latitude,
                    position.coords.longitude
                );
            }, () => setError("Location Permission Denied")
        );
    }, []);

    const formatForecast = (data) => {
        return data.list.filter((_, index) => index % 8 === 0);
    }

    const fetchWeatherByLocation = async (lat, lon) => {
        try {
            setLoading(true);
            const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
            const forRes = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);

            const data = await res.json();
            const forData = await forRes.json();

            setWeather(data);
            setForecast(formatForecast(forData));
            setLoading(false);
        } catch {
            setError("Unable to fetch location weather");
            setLoading(false);
        }
    };

    const fetchWeather = async () => {
        try {
            setError("");
            setLoading(true);
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`
            );
            const forResponse = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`
            );

            if (!response.ok) {
                throw new Error("City not found");
            }

            const data = await response.json();
            const foreData = await forResponse.json();

            setWeather(data);
            setForecast(formatForecast(foreData));
            setLoading(false);
        }
        catch (err) {
            setWeather(null);
            setError(err.message);
            setForecast([]);
            setLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === "Enter") {
            fetchWeather();
        }
    };

    const getWeatherIcon = (condition) => {
        switch (condition) {
            case "Clear":
                return "CLEAR_DAY";
            case "Clouds":
                return "CLOUDY";
            case "Rain":
                return "RAIN";
            case "Snow":
                return "SNOW";
            case "Thunderstorm":
                return "WIND";
            case "Fog":
            case "Mist":
            case "Haze":
                return "FOG";
            default:
                return "PARTLY_CLOUDY_DAY";
        }
    };

    return (
        <div className={`${darkMode ? "dark" : ""
            }`}>
               
            <div className="card">
                <div className="top">
                    <h2 className="heading">Weather App</h2>
                    <button className="toggle" onClick={() => setDarkMode(!darkMode)}>{darkMode ? <WiMoonWaxingCrescent4 size={35} /> : <WiDaySunny size={35} />}</button>
                </div>
                <div className="input">
                    <input type="text"
                        placeholder="Enter city name"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        onKeyDown={handleKeyPress}
                        className="bar"
                    />
                    <button onClick={fetchWeather} className="search">Search</button>
                </div>

                {loading && <p className="loading">Loading...</p>}

                {error && <p className="error">{error}</p>}

                {weather && (
                    <div className="details">
                        <AnimatedWeather
                            icon={getWeatherIcon(weather.weather[0].main)}
                            size={80}
                            animate={true}
                            color={darkMode ? "white" : "black"} />

                        <h3>{weather.name}</h3>
                        <p>Temperature: {Math.round(weather.main.temp)}°C </p>
                        <p>Weather: {weather.weather[0].description}</p>
                        <p>
                            Humidity:{weather.main.humidity}%
                        </p>
                        <p>Wind speed:{weather.wind.speed} m/s</p>
                    </div>
                )}

                <div className="forecast">
                    {forecast.map((day, index) => (
                        <div className="for-card" key={index}>
                            <p>{new Date(day.dt_txt).toLocaleDateString("en-US", { weekday: "short" })}</p>
                            <AnimatedWeather
                                icon={getWeatherIcon(day.weather[0].main)}
                                size={40}
                                animate={true}
                                color={darkMode ? "white" : "black"} />
                            <p>{Math.round(day.main.temp)}°C</p>
                        </div>
                    ))}
                </div>

            </div>
        </div>
    );

};

export default Weather;