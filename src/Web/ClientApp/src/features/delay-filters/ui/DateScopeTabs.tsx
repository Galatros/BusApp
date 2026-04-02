import type { DateScopePreset } from '../model/useDelayDashboardFilters';
import styles from './DateScopeTabs.module.css';

type DateScopeTabsProps = {
  activePreset: DateScopePreset;
  onSelectPreset: (preset: Exclude<DateScopePreset, 'custom'>) => void;
};

const PRESET_ITEMS: Array<{
  label: string;
  shortLabel: string;
  preset: Exclude<DateScopePreset, 'custom'>;
}> = [
  { label: 'Dzien', shortLabel: 'Dz', preset: 'day' },
  { label: 'Tydzien', shortLabel: 'Tydz', preset: 'week' },
  { label: 'Miesiac', shortLabel: 'Msc', preset: 'month' },
  { label: 'Rok', shortLabel: 'Rok', preset: 'year' }
];

export function DateScopeTabs({ activePreset, onSelectPreset }: DateScopeTabsProps) {
  return (
    <div className={styles.scopeTabs} role="tablist" aria-label="Zakres raportu">
      {PRESET_ITEMS.map((item) => (
        <button
          aria-selected={activePreset === item.preset}
          className={activePreset === item.preset ? styles.activeTab : styles.inactiveTab}
          key={item.preset}
          onClick={() => onSelectPreset(item.preset)}
          role="tab"
          type="button"
        >
          <span className={styles.labelFull}>{item.label}</span>
          <span className={styles.labelShort}>{item.shortLabel}</span>
        </button>
      ))}
    </div>
  );
}
