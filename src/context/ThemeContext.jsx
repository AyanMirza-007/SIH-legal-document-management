import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext({
  theme: "light",
  isDark: false,
  isBlue: false,
  themeName: "White Theme",
  toggleTheme: () => {},
  setTheme: () => {},
});

const THEME_STORAGE_KEY = "sdms_theme_preference";

export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "light" || stored === "dark" || stored === "blue") {
        return stored === "blue" ? "dark" : stored;
      }
      // By default: pristine White legal theme
      return "light";
    } catch {
      return "light";
    }
  });

  const isDark = theme === "dark";
  const isBlue = isDark;
  const themeName = isDark ? "Blue Vault Theme" : "White Theme";

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      console.warn("Could not save theme to localStorage", e);
    }

    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark", "theme-blue");
      root.classList.remove("light", "theme-white");
      root.setAttribute("data-theme", "blue");
    } else {
      root.classList.remove("dark", "theme-blue");
      root.classList.add("light", "theme-white");
      root.setAttribute("data-theme", "white");
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState((prev) => (prev === "dark" ? "light" : "dark"));
  };

  const setTheme = (newTheme) => {
    if (newTheme === "dark" || newTheme === "light" || newTheme === "blue") {
      setThemeState(newTheme === "blue" ? "dark" : newTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark, isBlue, themeName, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);

export default ThemeProvider;

