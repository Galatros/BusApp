import type { CurrentUserProfile, CurrentUserSession } from '../model/types';

const currentUser: CurrentUserProfile = {
  fullName: 'Alicja Kaczmarek',
  roleLabel: 'Dyspozytorka sieci miejskiej',
  email: 'alicja.kaczmarek@mpk-demo.local',
  department: 'Centrum nadzoru ruchu',
  monitoredArea: 'Śródmieście + południe Krakowa',
  preferredViews: ['Raport dzienny', 'Linie tramwajowe', 'Alerty szczytu'],
  lastLoginAt: '2026-04-02T07:18:00',
  avatarInitials: 'AK'
};

const currentUserSession: CurrentUserSession = {
  isAuthenticated: true,
  profile: currentUser
};

export function getStaticCurrentUserSession() {
  return currentUserSession;
}
