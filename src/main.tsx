import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import "./i18n";

// Restore dark mode from localStorage before render (prevents flash)
const savedDarkMode = localStorage.getItem('sami-dark-mode');
if (savedDarkMode === 'dark') {
  document.documentElement.classList.add('dark');
} else if (savedDarkMode === null) {
  // If no preference saved, follow system preference
  if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
    document.documentElement.classList.add('dark');
  }
}

// Disable right-click context menu
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Block dev tools shortcuts
document.addEventListener('keydown', (e) => {
  // F12
  if (e.key === 'F12') {
    e.preventDefault();
    return;
  }
  // Ctrl+Shift+I / Ctrl+Shift+J / Ctrl+Shift+C (dev tools)
  if (e.ctrlKey && e.shiftKey && ['I', 'J', 'C'].includes(e.key.toUpperCase())) {
    e.preventDefault();
    return;
  }
  // Ctrl+U (view source)
  if (e.ctrlKey && e.key.toUpperCase() === 'U') {
    e.preventDefault();
    return;
  }
});

createRoot(document.getElementById("root")!).render(<App />);
