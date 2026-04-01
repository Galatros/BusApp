import { AppRouter } from './router/AppRouter';
import { ThemeProvider } from '../features/theme/model/ThemeContext';

export function App() {
  return (
    <ThemeProvider>
      <AppRouter />
    </ThemeProvider>
  );
}
