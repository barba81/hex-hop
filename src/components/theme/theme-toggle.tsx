import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleTheme } from "@/lib/theme";

// The icon follows the .dark class through dark: variants, so the button needs no theme state.

export const ThemeToggleButton = () => (
  <Button variant="ghost" onClick={toggleTheme} className="relative overflow-hidden">
    <Sun className="dark:hidden" />
    <Moon className="hidden dark:block" />
  </Button>
);

export const ThemeToggleButton2 = () => (
  <Button variant="outline" size="icon-xs" onClick={toggleTheme} className="relative overflow-hidden">
    <Sun className="h-[1.2rem] w-[1.2rem] transition-all duration-300 scale-100 rotate-0 dark:scale-0 dark:-rotate-90" />
    <Moon className="absolute h-[1.2rem] w-[1.2rem] transition-all duration-300 scale-0 rotate-90 dark:scale-100 dark:rotate-0" />
  </Button>
);
