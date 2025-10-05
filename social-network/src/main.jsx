import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';

// Resources
import "./assets/fonts/fontawesome-free-6.1.2-web/css/all.css";
import "./assets/styles/normalize.css";
import "./assets/styles/styles.css";
import "./assets/styles/responsive.css";
import "./assets/styles/tailwind.css";

// React time ago
import TimeAgo from "javascript-time-ago";
import en from "javascript-time-ago/locale/en.json";

TimeAgo.addDefaultLocale(en);
TimeAgo.addLocale(en);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
