import { Navigate, Route, Routes } from 'react-router-dom';

import { KrakowDayDashboardPage } from '../../pages/krakow-day-dashboard/ui/KrakowDayDashboardPage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<KrakowDayDashboardPage />} />
      <Route path="*" element={<Navigate replace to="/" />} />
    </Routes>
  );
}
