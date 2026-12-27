import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {supabase, supabaseConfigured, supabaseConfigError} from '../lib/supabaseClient.js';
import {bindAuth} from '../lib/authBridge.js';

const AuthContext = createContext(null);
let adminServiceProblem = '';
let adminSchemaMissing = false;

function missingAdminSchema(error) {
  return error?.code === 'PGRST202' ||
    /could not find the function public\.(admin_my_access|request_admin_access)/i.test(error?.message || '');
}

function isEmailVerified(user) {
  if (!user) return false;
  return Boolean(user.email_confirmed_at || user.confirmed_at);
}

function trustedRole(profile) {
  return profile?.role === 'admin' ? 'admin' : 'citizen';
}

async function adminRpc(name) {
  const {data, error} = await withTimeout(supabase.rpc(name), 8000);
  if (error) {
    if (missingAdminSchema(error)) {
      adminSchemaMissing = true;
      adminServiceProblem = 'Admin setup is incomplete. Apply docs/admin-management.sql in the Supabase SQL Editor, then refresh status.';
      throw new Error('Admin setup is incomplete. Apply docs/admin-management.sql in the Supabase SQL Editor.');
    }
    throw new Error(error.message || 'Administrator service unavailable');
  }
  return data;
}

async function getAdminAccess(retry = false) {
  if (adminSchemaMissing && !retry) return null;
  if (retry) adminSchemaMissing = false;
  try {
    const access = await adminRpc('admin_my_access');
    adminSchemaMissing = false;
    adminServiceProblem = '';
    return access;
  } catch (error) {
    adminServiceProblem = adminSchemaMissing
      ? 'Admin setup is incomplete. Apply docs/admin-management.sql in the Supabase SQL Editor, then refresh status.'
      : 'The administrator service is unavailable. Check your connection and refresh status.';
    return null;
  }
}

async function withTimeout(promise, milliseconds) {
  let timer;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('Authentication request timed out')), milliseconds);
      })
    ]);
  } finally {
    clearTimeout(timer);
  }
}

async function fetchProfile(user) {
  if (!supabase || !user) return null;
  const fallback = {
    id: user.id,
    email: user.email,
    full_name: user.user_metadata?.full_name || user.user_metadata?.name || '',
    mobile: user.user_metadata?.mobile || user.user_metadata?.phone || '',
    state: user.user_metadata?.state || '',
    preferred_language: user.user_metadata?.preferred_language || 'en',
    role: 'citizen'
  };
  let data, error;
  try {
    ({data, error} = await withTimeout(
      supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(), 8000
    ));
  } catch {
    return fallback;
  }
  if (error || !data) return fallback;
  return {
    ...fallback,
    ...data,
    email: data.email || user.email,
    role: trustedRole(data)
  };
}

export function AuthProvider({children}) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [adminAccess, setAdminAccess] = useState(null);
  const [adminServiceError, setAdminServiceError] = useState('');
  const [loading, setLoading] = useState(true);
  const [loginDestination, setLoginDestination] = useState('/home');
  const applied = useRef(0);
  const signingIn = useRef(false);

  const applySession = useCallback(async (nextSession) => {
    const token = ++applied.current;
    const nextUser = nextSession?.user ?? null;
    if (nextUser && !isEmailVerified(nextUser)) {
      setSession(nextSession);
      setUser(nextUser);
      setProfile(null);
      setAdminAccess(null);
      return;
    }
    if (!nextUser) {
      setSession(null);
      setUser(null);
      setProfile(null);
      setAdminAccess(null);
      return;
    }
    const nextProfile = await fetchProfile(nextUser);
    let access = await getAdminAccess();
    if (token === applied.current) setAdminServiceError(adminServiceProblem);
    if (!access && nextUser.user_metadata?.requested_admin === true) {
      try { access = await adminRpc('request_admin_access'); } catch { /* Migration may be unavailable. */ }
    }
    if (access && window.location.hash.includes('role=admin')) {
      setLoginDestination(access.status === 'approved' ? '/admin' : '/admin-status');
    }
    if (token === applied.current) {
      setProfile(nextProfile);
      setAdminAccess(access);
      setSession(nextSession);
      setUser(nextUser);
    }
  }, []);

  useEffect(() => {
    if (!supabase) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    // The OAuth return reloads the app. Wait for Supabase's PKCE exchange
    // before the router decides whether the visitor is signed in.
    const googleIntent = window.sessionStorage.getItem('schemesaathi-google-return')
      || window.sessionStorage.getItem('schemesaathi-admin-oauth');
    let finishingGoogle = Boolean(googleIntent);
    let initializing = !googleIntent;
    if (googleIntent) {
      const finishGoogleSignIn = async () => {
        let destination = '/home';
        let verifiedSession = null;
        try {
          const {data, error} = await withTimeout(supabase.auth.getSession(), 15000);
          if (error || !data.session || !isEmailVerified(data.session.user)) {
            destination = '/login?error=google';
          } else {
            verifiedSession = data.session;
          }
          if (verifiedSession && (googleIntent === 'admin-login' || googleIntent === 'admin-signup')) {
            let access = await getAdminAccess();
            if (googleIntent === 'admin-signup' && !access) access = await adminRpc('request_admin_access');
            if (!access || access.status !== 'approved') {
              destination = '/admin-status';
            } else {
              destination = '/admin';
            }
          }
          if (!destination.startsWith('/login')) {
            await applySession(verifiedSession);
            setLoginDestination(destination);
          } else {
            await applySession(null);
          }
        } catch {
          destination = '/login?error=google';
          await applySession(null);
        } finally {
          if (active) {
            window.sessionStorage.removeItem('schemesaathi-google-return');
            window.sessionStorage.removeItem('schemesaathi-admin-oauth');
            // A hash-only replace does not reload the app. Complete the
            // session here so the route guard can leave its loading state.
            window.history.replaceState(null, '', window.location.pathname + window.location.hash);
            window.location.hash = destination;
            finishingGoogle = false;
            setLoading(false);
          }
        }
      };
      finishGoogleSignIn();
    }
    const {data: listener} = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'INITIAL_SESSION') return;
      // Run profile queries outside the Supabase auth callback lock.
      setTimeout(async () => {
        if (!active || signingIn.current || finishingGoogle || initializing) return;
        try {
          await applySession(nextSession);
        } finally {
          if (active) setLoading(false);
        }
      }, 0);
    });
    if (!googleIntent) {
      const initialize = async () => {
        try {
          const {data, error} = await withTimeout(supabase.auth.getSession(), 15000);
          if (active && !error) await applySession(data.session);
        } catch {
          if (active) await applySession(null);
        } finally {
          initializing = false;
          if (active) setLoading(false);
        }
      };
      initialize();
    }
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [applySession]);

  const refreshProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      return null;
    }
    const nextProfile = await fetchProfile(user);
    setProfile(nextProfile);
    setAdminAccess(await getAdminAccess(true));
    setAdminServiceError(adminServiceProblem);
    return nextProfile;
  }, [user]);

  useEffect(() => {
    if (!user || !supabase) return undefined;
    let active = true;
    const recheck = async () => {
      const access = await getAdminAccess();
      if (active) setAdminAccess(access);
    };
    const timer = setInterval(recheck, 60000);
    window.addEventListener('focus', recheck);
    return () => {active=false;clearInterval(timer);window.removeEventListener('focus', recheck)};
  }, [user]);

  const login = useCallback(async (email, password, role = 'user') => {
    if (!supabaseConfigured || !supabase) {
      throw new Error(supabaseConfigError);
    }
    signingIn.current = true;
    try {
      const {data, error} = await supabase.auth.signInWithPassword({email, password});
      if (error) throw error;
      if (data.user && !isEmailVerified(data.user)) {
        await supabase.auth.signOut({scope: 'local'});
        await applySession(null);
        throw new Error('Please verify your email before logging in. Check your inbox for the confirmation link.');
      }
      let access = role === 'admin' ? await getAdminAccess() : null;
      if (role === 'admin' && !access && data.user?.user_metadata?.requested_admin === true) {
        access = await adminRpc('request_admin_access');
      }
      const destination = role === 'admin' ? (access?.status === 'approved' ? '/admin' : '/admin-status') : '/home';
      setLoginDestination(destination);
      await applySession(data.session);
      setLoading(false);
      return {...data, destination};
    } finally {
      signingIn.current = false;
    }
  }, [applySession]);

  const signup = useCallback(async ({fullName, email, mobile, password, state, language, requestedAdmin = false}) => {
    if (!supabaseConfigured || !supabase) {
      throw new Error(supabaseConfigError);
    }
    signingIn.current = true;
    try {
    const {data, error} = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          name: fullName,
          mobile,
          phone: mobile,
          state,
          preferred_language: language,
          requested_admin: requestedAdmin
        },
        emailRedirectTo: `${window.location.origin}/#/login${requestedAdmin ? '?role=admin' : ''}`
      }
    });
    if (error) throw error;
    const needsVerification = !data.session || (data.user && !isEmailVerified(data.user));
    if (!needsVerification) {
      if (requestedAdmin) await adminRpc('request_admin_access');
      setLoginDestination(requestedAdmin ? '/admin-status' : '/home');
      await applySession(data.session);
      setLoading(false);
    }
    return {data, needsVerification};
    } finally {
      signingIn.current = false;
    }
  }, [applySession]);

  const signInWithGoogle = useCallback(async (intent = 'user') => {
    if (!supabaseConfigured || !supabase) throw new Error(supabaseConfigError);
    // Return to the app root so Supabase can exchange the PKCE code before
    // HashRouter redirects the authenticated user to /home.
    window.sessionStorage.removeItem('schemesaathi-admin-oauth');
    window.sessionStorage.setItem('schemesaathi-google-return', intent);
    const {error} = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {redirectTo: `${window.location.origin}${window.location.pathname}`}
    });
    if (error) {
      window.sessionStorage.removeItem('schemesaathi-admin-oauth');
      window.sessionStorage.removeItem('schemesaathi-google-return');
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setProfile(null);
    setAdminAccess(null);
    setAdminServiceError('');
    setLoginDestination('/home');
    window.location.hash = '/login';
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!supabaseConfigured || !supabase) {
      throw new Error(supabaseConfigError);
    }
    const {error} = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/#/login`
    });
    if (error) throw error;
  }, []);

  const updateMyName = useCallback(async (name) => {
    if (!supabase || !user) throw new Error('Please sign in to edit your profile.');
    const fullName = String(name || '').trim();
    if (!fullName || fullName.length > 120) throw new Error('Enter a name of up to 120 characters.');
    const {data, error} = await supabase.from('profiles')
      .update({full_name: fullName}).eq('id', user.id).select('full_name').maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new Error('Your existing profile record could not be updated.');
    await refreshProfile();
  }, [user, refreshProfile]);

  const changeMyPassword = useCallback(async (password) => {
    if (!supabase || !user) throw new Error('Please sign in to change your password.');
    if (typeof password !== 'string' || password.length < 8) throw new Error('Use at least 8 characters.');
    const {error} = await supabase.auth.updateUser({password});
    if (error) throw new Error(error.message);
  }, [user]);

  const trackApplication = useCallback(async (id) => {
    const {error} = await withTimeout(supabase.rpc('track_scheme_application', {p_scheme_id:id}), 8000);
    if (error) throw new Error(error.message);
  }, []);

  const isAuthenticated = Boolean(session && user && isEmailVerified(user));
  const isAdmin = adminAccess?.status === 'approved';

  const value = useMemo(() => ({
    user,
    session,
    profile,
    adminAccess,
    adminServiceError,
    loading,
    isAuthenticated,
    isAdmin,
    loginDestination,
    supabaseConfigured,
    login,
    signup,
    signInWithGoogle,
    logout,
    resetPassword,
    updateMyName,
    changeMyPassword,
    refreshProfile
  }), [user, session, profile, adminAccess, adminServiceError, loading, isAuthenticated, isAdmin, loginDestination, login, signup, signInWithGoogle, logout, resetPassword, updateMyName, changeMyPassword, refreshProfile]);

  useEffect(() => {
    bindAuth({
      login,
      signup,
      signInWithGoogle,
      logout,
      resetPassword,
      updateMyName,
      changeMyPassword,
      refreshProfile,
      trackApplication,
      getState: () => ({user, session, profile, isAdmin, isAuthenticated})
    });
  }, [login, signup, signInWithGoogle, logout, resetPassword, updateMyName, changeMyPassword, refreshProfile, trackApplication, user, session, profile, isAdmin, isAuthenticated]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used within AuthProvider');
  return value;
}
