import { useState } from 'react';

import { useDelayDashboardSource } from '../../../entities/delay-report/api/useDelayDashboardSource';
import { KrakowDayDashboardView } from './KrakowDayDashboardView';
import styles from './KrakowDayDashboardPage.module.css';

export function KrakowDayDashboardPage() {
  const [attempt, setAttempt] = useState(0);

  // Remounting on retry re-runs the data-loading effect inside the loader.
  return <DashboardSourceLoader key={attempt} onRetry={() => setAttempt((value) => value + 1)} />;
}

function DashboardSourceLoader({ onRetry }: { onRetry: () => void }) {
  const state = useDelayDashboardSource();

  if (state.status === 'loading') {
    return (
      <div className={styles.stateScreen}>
        <div className={styles.stateCard}>
          <div className={styles.spinner} aria-hidden="true" />
          <p className={styles.stateTitle}>Ładowanie danych dashboardu…</p>
          <p className={styles.stateMessage}>Pobieram dane opóźnień z backendu.</p>
        </div>
      </div>
    );
  }

  if (state.status === 'error') {
    return (
      <div className={styles.stateScreen}>
        <div className={styles.stateCard}>
          <p className={styles.stateTitle}>Nie udało się załadować danych</p>
          <p className={styles.stateMessage}>{state.error}</p>
          <button className={styles.retryButton} type="button" onClick={onRetry}>
            Spróbuj ponownie
          </button>
        </div>
      </div>
    );
  }

  return <KrakowDayDashboardView source={state.source} />;
}
