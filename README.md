# Weather Dashboard

A small weather app built with plain HTML, CSS and JavaScript. Search any city, or use your location, to see current conditions and a five-day outlook. The page colours change with the weather.

## Features
- Current temperature, feels-like, humidity, wind and pressure
- Five-day forecast (daily high and low)
- Search by city name or by browser location
- °C / °F toggle without a new network request
- Loading state and clear error messages (unknown city, bad API key, offline)
- Remembers the last city you searched
- Responsive layout, keyboard-friendly, screen-reader status messages

## Tech
HTML5, CSS3 (custom properties for the weather themes), JavaScript (ES6+, fetch, async/await), OpenWeather API

## Run it locally
1. Get a free API key from [OpenWeather](https://openweathermap.org/api). New keys can take up to a couple of hours to activate.
2. Copy `config.example.js` to `config.js` and paste your key.
3. Open `index.html` in a browser (or use VS Code's Live Server).

## Deploy
Drag the project folder (including your `config.js`) onto [Netlify Drop](https://app.netlify.com/drop), or enable GitHub Pages. `config.js` is git-ignored so your key isn't committed. Note that any key used in a frontend app is visible in the browser, so use the free tier and never reuse a paid key.

## What I'd add next
Hourly forecast, city autocomplete, and a small proxy server so the API key isn't exposed.
