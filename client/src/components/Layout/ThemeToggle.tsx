import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";
import IconButton from "@/components/ui/IconButton";

export default function ThemeToggle() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <IconButton label={isDark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggleTheme}>
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </IconButton>
  );
}
