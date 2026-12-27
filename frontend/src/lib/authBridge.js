const missing = async () => {
  throw new Error('Authentication is still loading. Please wait a moment and try again.');
};

export const authBridge = {
  login: missing,
  signup: missing,
  signInWithGoogle: missing,
  logout: missing,
  resetPassword: missing,
  refreshProfile: missing,
  getState: () => ({user: null, session: null, profile: null, isAdmin: false, isAuthenticated: false})
};

export function bindAuth(api) {
  Object.assign(authBridge, api);
}
