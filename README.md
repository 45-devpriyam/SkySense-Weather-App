# ⚡ SkySense — Weather Dashboard
> A production-ready real-time weather dashboard built with React.js

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-CA4245?style=for-the-badge&logo=react-router&logoColor=white)

---

## 🔗 Live Demo & Repository
- **🌐 Live Demo**: [lambent-lolly-e54bf8.netlify.app](https://lambent-lolly-e54bf8.netlify.app)
- **💻 GitHub**: [github.com/45-devpriyam/SkySense-Weather-App](https://github.com/45-devpriyam/SkySense-Weather-App)

---

## 📖 Project Overview

SkySense is a production-ready weather dashboard that provides real-time weather data for any city worldwide. Built with modern React.js and powered by the OpenWeatherMap API, it delivers comprehensive weather information with an intuitive dark-themed interface.

---

## ✨ Features

- 🌍 **Real-time weather search** for any city worldwide
- 📅 **5-day forecast** with detailed hourly data
- 📊 **Analytics page** with temperature, humidity, and wind speed charts
- 🗺️ **Interactive dark map** with React-Leaflet integration
- 📍 **Saved locations** with localStorage persistence
- 📆 **Weather Calendar** with 7-day comprehensive view
- ⚙️ **Settings page** with theme and unit preferences
- 📱 **Responsive dark UI** optimized for desktop, tablet, and mobile
- 🌡️ **C/F temperature toggle** for user preference
- 🌅 **Sunrise & Sunset** with correct timezone calculations

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend framework |
| React Router DOM | Multi-page navigation |
| Axios | HTTP client for API calls |
| OpenWeatherMap API | Real-time weather data |
| React-Leaflet | Interactive map component |
| CSS Modules | Scoped styling approach |
| localStorage | Client-side data persistence |
| React Icons | Professional icon library |
| Cursor AI | AI-assisted development |

---

## 📁 Project Structure

```
skysense/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── AppLayout.jsx
│   │   ├── HourlyForecast.jsx
│   │   ├── Loader.jsx
│   │   ├── MainWeatherCard.jsx
│   │   ├── Navbar.jsx
│   │   ├── OtherCities.jsx
│   │   ├── Sidebar.jsx
│   │   ├── SunriseSunset.jsx
│   │   └── TodayHighlights.jsx
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Analytics.jsx
│   │   ├── Location.jsx
│   │   ├── CalendarPage.jsx
│   │   └── Settings.jsx
│   ├── context/
│   │   └── WeatherContext.jsx
│   ├── hooks/
│   │   └── useWeather.js
│   ├── utils/
│   │   └── weatherAPI.js
│   ├── App.jsx
│   ├── App.css
│   └── index.js
├── .env
├── .gitignore
├── package.json
└── README.md
```

---

## 📄 Pages Overview

### 🏠 Dashboard
The main weather interface displaying:
- Current weather conditions
- Temperature, humidity, wind speed
- Hourly forecast for the next 24 hours
- Today's highlights section
- Quick access to other saved cities

### 📊 Analytics
Comprehensive weather analytics featuring:
- Temperature trends chart
- Humidity levels visualization
- Wind speed patterns
- Historical weather data comparison
- Interactive data filtering

### 🗺️ Location
Location management and mapping:
- Interactive world map with React-Leaflet
- Click-to-search weather on map
- Saved locations management
- Add/remove favorite cities
- Geographic weather exploration

### 📅 Calendar
7-day weather calendar view:
- Daily weather summaries
- Extended forecast planning
- Weather condition icons
- Temperature ranges
- Precipitation forecasts

### ⚙️ Settings
User preference management:
- Temperature unit toggle (Celsius/Fahrenheit)
- Theme customization options
- Language preferences
- Location settings
- Data refresh intervals

---

## 🤖 How We Built This (AI-Assisted Development)

This project showcases the power of AI-assisted development using Cursor AI:

### Development Process
1. **Component Generation**: Used Cursor AI to generate React components with proper structure
2. **Prompt Engineering**: Crafted detailed prompts for feature-specific implementations
3. **API Integration**: AI-assisted OpenWeatherMap API integration and error handling
4. **Styling**: Generated CSS Modules with responsive design principles
5. **Debugging**: Manual debugging and customization of AI-generated code
6. **Testing**: Iterative testing and refinement of weather data handling

### AI-Assisted Features
- React hooks implementation
- State management with Context API
- Custom weather data fetching hooks
- Responsive CSS Grid layouts
- Component composition patterns

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** v14 or higher
- **OpenWeatherMap API key** (free registration required)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/45-devpriyam/SkySense-Weather-App
   cd skysense
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create environment file**
   Create a `.env` file in the root directory:
   ```env
   REACT_APP_WEATHER_API_KEY=your_api_key_here
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

   The app will be available at `http://localhost:3000`

---

## 🔑 How to Get API Key

1. **Visit OpenWeatherMap**: [OpenWeatherMap.org](https://openweathermap.org/)
2. **Sign up**: Create a free account
3. **Get API Key**: Navigate to API keys section
4. **Copy Key**: Copy your free API key
5. **Wait**: Allow 10-15 minutes for API key activation
6. **Add to .env**: Add the key to your environment file

---

## 🌍 Environment Variables

```env
REACT_APP_WEATHER_API_KEY=your_openweathermap_api_key_here
```

---

## 📦 Deployment (Netlify)

### Step-by-Step Deployment

1. **Build the application**
   ```bash
   npm run build
   ```

2. **Create Netlify account**
   - Visit [Netlify.com](https://www.netlify.com/)
   - Sign up with GitHub

3. **Deploy to Netlify**
   - Click "New site from Git"
   - Connect your GitHub repository
   - Configure build settings:
     - Build command: `npm run build`
     - Publish directory: `build`
   - Add environment variables in site settings
   - Deploy site

4. **Custom domain** (optional)
   - Add custom domain in Netlify dashboard
   - Configure DNS settings

---

## 🎓 Key Learnings

### Technical Skills
- **React Hooks**: useState, useEffect, useContext, custom hooks
- **API Integration**: RESTful API calls with Axios and error handling
- **React Router**: Multi-page application navigation
- **CSS Modules**: Scoped styling and responsive design
- **localStorage**: Client-side data persistence
- **State Management**: Context API for global state

### Development Practices
- **AI-Assisted Development**: Efficient coding with Cursor AI
- **Component Architecture**: Reusable and modular React components
- **Responsive Design**: Mobile-first development approach
- **Error Handling**: Comprehensive error boundaries and user feedback
- **Performance Optimization**: Lazy loading and efficient re-renders

---

## 🔮 Future Improvements

### Planned Features
- 🔐 **Firebase Authentication**: User accounts and data sync
- 🔄 **Redux Integration**: Advanced state management
- 🧪 **Jest Unit Tests**: Comprehensive testing suite
- 📱 **PWA Support**: Offline functionality and app-like experience
- ⚠️ **Weather Alerts**: Severe weather notifications
- 🌐 **Multi-language Support**: Internationalization (i18n)
- 📊 **Advanced Analytics**: Historical weather data analysis
- 🎨 **Theme System**: Multiple color themes and customization

### Technical Enhancements
- TypeScript migration
- GraphQL API integration
- Server-side rendering (SSR)
- Progressive Web App (PWA) features
- WebSockets for real-time updates

---

## 👨‍💻 Author

**Devpriyam Agarwal**
- 📧 Email: devpriyama@gmail.com
- 💻 GitHub: [github.com/45-devpriyam](https://github.com/45-devpriyam)
- 💼 LinkedIn: [linkedin.com/in/devpriyam-agarwal](https://linkedin.com/in/devpriyam-agarwal)

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- **OpenWeatherMap** for providing free weather API
- **React Team** for the amazing frontend framework
- **Cursor AI** for AI-assisted development capabilities
- **React Leaflet Team** for the interactive mapping library
- **React Icons** for the comprehensive icon library

---

## 📞 Support

If you find this project helpful, please consider:
- ⭐ Starring the repository
- 🐛 Reporting issues and bugs
- 💡 Suggesting new features
- 🍕 Buying me a coffee

---

*Built with ❤️ using React.js and AI assistance*
