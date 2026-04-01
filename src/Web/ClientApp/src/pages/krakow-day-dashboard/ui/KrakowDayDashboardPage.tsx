import { getStaticDelayDashboardSnapshot } from '../../../entities/delay-report/api/staticDelayDashboardRepository';
import { DelayDashboard } from '../../../widgets/delay-dashboard/ui/DelayDashboard';
import styles from './KrakowDayDashboardPage.module.css';

const snapshot = getStaticDelayDashboardSnapshot();

export function KrakowDayDashboardPage() {
  return (
    <main className={styles.page}>
      <DelayDashboard snapshot={snapshot} />
    </main>
  );
}
