import { useState } from 'react';
import { BadgeCheck, ChevronDown, ChevronUp, LogIn, Mail, MapPinned, ShieldCheck } from 'lucide-react';

import { getStaticCurrentUserSession } from '../api/staticCurrentUser';
import { formatDashboardDate, formatShortTime } from '../../../shared/lib/format';
import styles from './UserProfileCard.module.css';

const currentUserSession = getStaticCurrentUserSession();

export function UserProfileCard() {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!currentUserSession.isAuthenticated || !currentUserSession.profile) {
    return (
      <button
        aria-label="Zaloguj sie"
        className={styles.loginButton}
        title="Zaloguj sie"
        type="button"
      >
        <span className={styles.loginIcon}>
          <LogIn size={16} />
        </span>
        <span>Zaloguj sie</span>
      </button>
    );
  }

  const profile = currentUserSession.profile;

  return (
    <div className={styles.wrap}>
      <button
        aria-label="Moj profil"
        aria-expanded={isExpanded}
        className={styles.trigger}
        onClick={() => setIsExpanded((currentValue) => !currentValue)}
        title="Moj profil"
        type="button"
      >
        <span className={styles.avatar}>{profile.avatarInitials}</span>
        <span className={styles.triggerLabel}>Moj profil</span>
        <span className={styles.chevron}>
          {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </span>
      </button>

      {isExpanded ? (
        <aside className={styles.popover}>
          <div className={styles.identity}>
            <div className={styles.identityCopy}>
              <strong>{profile.fullName}</strong>
              <small>{profile.roleLabel}</small>
            </div>
            <span className={styles.status}>Frontend demo</span>
          </div>

          <div className={styles.detailList}>
            <div className={styles.detailItem}>
              <span>
                <Mail size={15} />
                E-mail
              </span>
              <strong>{profile.email}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>
                <BadgeCheck size={15} />
                Dzial
              </span>
              <strong>{profile.department}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>
                <MapPinned size={15} />
                Obszar
              </span>
              <strong>{profile.monitoredArea}</strong>
            </div>

            <div className={styles.detailItem}>
              <span>
                <ShieldCheck size={15} />
                Ostatnie logowanie
              </span>
              <strong>
                {formatDashboardDate(profile.lastLoginAt)}, {formatShortTime(profile.lastLoginAt)}
              </strong>
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
