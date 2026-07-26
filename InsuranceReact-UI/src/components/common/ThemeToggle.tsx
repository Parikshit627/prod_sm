import { useState, useEffect } from 'react';
import { Button } from "../ui/button";
import { Sun, Moon } from 'lucide-react';

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const isDarkMode = document.documentElement.classList.contains('dark');
    setIsDark(isDarkMode);
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    
    if (newIsDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      <Button
        variant="outline"
        size="icon"
        onClick={toggleTheme}
        className="w-12 h-12 rounded-full backdrop-blur-sm bg-background/80 border-2 shadow-lg hover:shadow-xl transition-all duration-200"
      >
        {isDark ? (
          <Sun className="h-5 w-5 text-yellow-500 dark:text-yellow-400" />
        ) : (
          <Moon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        )}
      </Button>
    </div>
  );
}