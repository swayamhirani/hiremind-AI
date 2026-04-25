import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

type Theme =
  | "dark"
  | "light";

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
  setTheme: (
    theme: Theme
  ) => void;
}

const ThemeContext =
  createContext<ThemeContextType | null>(
    null
  );

export function ThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [theme, setTheme] =
    useState<Theme>(() => {
      const saved =
        localStorage.getItem(
          "hm_theme"
        ) as Theme | null;

      if (
        saved === "dark" ||
        saved === "light"
      ) {
        return saved;
      }

      return "dark";
    });

  useEffect(() => {
    const root =
      document.documentElement;

    localStorage.setItem(
      "hm_theme",
      theme
    );

    root.classList.remove(
      "light",
      "dark"
    );

    root.classList.add(theme);

    root.setAttribute(
      "data-theme",
      theme
    );
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) =>
      prev === "dark"
        ? "light"
        : "dark"
    );
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark:
          theme === "dark",
        toggleTheme,
        setTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme =
  () => {
    const ctx =
      useContext(
        ThemeContext
      );

    if (!ctx) {
      throw new Error(
        "useTheme must be used within ThemeProvider"
      );
    }

    return ctx;
  };