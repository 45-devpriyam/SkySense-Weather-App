# SkySense

Professional dark-themed weather dashboard built with React. Uses the [OpenWeatherMap](https://openweathermap.org/api) API for live weather, forecasts, and UV index.

## Prerequisites

- [Node.js](https://nodejs.org/) (LTS recommended)
- npm (comes with Node)

## Get a free OpenWeatherMap API key

1. Create an account at [https://openweathermap.org/](https://openweathermap.org/).
2. After signing in, open **API keys** in your account dashboard.
3. Copy your default key (activation can take up to a few hours for new accounts).
4. In this project, either:
   - Create a file `.env` in the `skysense` folder with:

     ```env
     REACT_APP_OPENWEATHER_API_KEY=your_actual_key_here
     ```

   - Or replace the placeholder `YOUR_OPENWEATHERMAP_API_KEY` in `src/utils/helpers.js` with your key (not recommended for public repos).

## Install dependencies

From the `skysense` folder:

```bash
npm install
```

Required packages (already listed in `package.json`):

- `axios` — HTTP client for API calls
- `react-icons` — sidebar and UI icons

## Run locally

```bash
npm start
```

The app opens at [http://localhost:3000](http://localhost:3000). Ensure your API key is valid so weather data loads.

## Build for production

```bash
npm run build
```

Output is in the `build/` folder.

## Deploy on Netlify

1. Push this project to GitHub/GitLab/Bitbucket.
2. In [Netlify](https://www.netlify.com/), choose **Add new site** → **Import an existing project** and connect the repo.
3. Configure the build:
   - **Base directory:** `skysense` (if the repo root is the parent folder; otherwise leave empty if the repo is only `skysense`).
   - **Build command:** `npm run build`
   - **Publish directory:** `skysense/build` (or `build` if the repo root is `skysense`).
4. Under **Site settings** → **Environment variables**, add:
   - `REACT_APP_OPENWEATHER_API_KEY` = your OpenWeatherMap API key.
5. Redeploy after saving variables.

Alternatively, use the Netlify CLI from the `skysense` directory after `npm run build` and drag-and-drop the `build` folder, or use `netlify deploy --prod --dir=build` with the same env var set in the Netlify UI.

## Project structure

```
src/
├── components/       # UI + CSS modules
├── hooks/            # useWeather, useOtherCitiesWeather
├── utils/helpers.js  # API base URL, key, formatters
├── App.jsx
├── App.css
└── index.js
```

## API usage

- Current weather: `GET /data/2.5/weather?q={city}&appid={KEY}&units=metric`
- 5-day / 3-hour forecast: `GET /data/2.5/forecast?q={city}&appid={KEY}&units=metric`
- UV index: `GET /data/2.5/uvi?lat={lat}&lon={lon}&appid={KEY}`

The app uses `YOUR_OPENWEATHERMAP_API_KEY` as a fallback when no env variable is set.

## License

MIT (or your choice; project is for personal/portfolio use).
