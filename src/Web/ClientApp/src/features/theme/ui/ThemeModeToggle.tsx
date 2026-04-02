import { MoonStar, SunMedium } from 'lucide-react';

import { useThemeMode } from '../model/ThemeContext';
import styles from './ThemeModeToggle.module.css';

export function ThemeModeToggle() {
  const { themeMode, toggleThemeMode } = useThemeMode();
  const isDarkMode = themeMode === 'dark';

  return (
    <button
      aria-label={isDarkMode ? 'Przelacz na tryb dzienny' : 'Przelacz na tryb nocny'}
      className={styles.toggle}
      onClick={toggleThemeMode}
      title={isDarkMode ? 'Przelacz na tryb dzienny' : 'Przelacz na tryb nocny'}
      type="button"
    >
      <span className={styles.iconWrap}>
        {isDarkMode ? <SunMedium size={18} /> : <MoonStar size={18} />}
      </span>
      <span className={styles.copy}>
        <strong>{isDarkMode ? 'Noc' : 'Dzien'}</strong>
        <small>{isDarkMode ? 'ciemniejsze tlo mapy' : 'jasniejszy kontrast wykresow'}</small>
      </span>
    </button>
  );
}
