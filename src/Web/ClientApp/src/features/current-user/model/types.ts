export type CurrentUserProfile = {
  fullName: string;
  roleLabel: string;
  email: string;
  department: string;
  monitoredArea: string;
  preferredViews: string[];
  lastLoginAt: string;
  avatarInitials: string;
};

export type CurrentUserSession = {
  isAuthenticated: boolean;
  profile: CurrentUserProfile | null;
};
