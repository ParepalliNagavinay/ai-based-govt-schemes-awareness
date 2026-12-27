import React, {useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {HashRouter, Navigate, Route, Routes, useLocation} from 'react-router-dom';
import {Landmark, Search, Globe, ArrowRight, ChevronRight, Check, Shield, MapPin,
  BookOpen, Layers, Users, User, Leaf, Heart, Zap, BriefcaseBusiness, House,
  Wallet, Bus, Soup, Bookmark, FileText, MessageCircle, LayoutGrid, Menu, Sparkles, Mail, LockKeyhole} from 'lucide-react';
import i18next from 'i18next';
import axios from 'axios';
import {apiUrl} from './lib/apiConfig.js';
import './tailwind.css';
import {startApp, labels, configureClient} from './app.js';
import {getAccessToken} from './lib/supabaseClient.js';
import {authBridge} from './lib/authBridge.js';
import {AuthProvider, useAuth} from './context/AuthContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/PublicOnlyRoute.jsx';
import AdminProtectedRoute from './components/AdminProtectedRoute.jsx';
import AuthLoading from './components/AuthLoading.jsx';
import AdminWorkspace, {AdminStatus} from './components/AdminWorkspace.jsx';
import CategoryIcon from './components/CategoryIcon.jsx';
import './admin.css';

await i18next.init({
  lng: 'en',
  fallbackLng: 'en',
  resources: Object.fromEntries(Object.entries(labels).map(([lng, translation]) => [lng, {translation}]))
});
configureClient({
  categoryIcon: (category, color, fallback) => renderToStaticMarkup(
    <CategoryIcon category={category} color={color} fallback={fallback}/>
  ),
  icons: Object.fromEntries(Object.entries({
    landmark:Landmark, search:Search, globe:Globe, arrow:ArrowRight, chevron:ChevronRight,
    check:Check, shield:Shield, pin:MapPin, book:BookOpen, layers:Layers, users:Users,
    user:User, leaf:Leaf, heart:Heart, bolt:Zap, brief:BriefcaseBusiness, home:House,
    wallet:Wallet, bus:Bus, food:Soup, bookmark:Bookmark, file:FileText,
    chat:MessageCircle, grid:LayoutGrid, menu:Menu, spark:Sparkles, mail:Mail, lock:LockKeyhole
  }).map(([name, Component]) => [name, renderToStaticMarkup(<Component className="icon" size={20} strokeWidth={1.8} aria-hidden="true"/>)])),
  translate: (key, lng) => i18next.t(key, {lng}),
  auth: authBridge,
  request: async (path, options) => {
    const token = await getAccessToken();
    const headers = {'Content-Type': options.body instanceof Blob ? (options.body.type || 'application/octet-stream') : 'application/json'};
    if (token) headers.Authorization = `Bearer ${token}`;
    const response = await axios.request({
      url: apiUrl(path), method: options.method || 'GET',
      data: options.body, headers,
      validateStatus: () => true
    });
    if (response.status === 401) {
      window.location.hash = '/login';
      throw Error(response.data?.detail || 'Authentication required');
    }
    if (response.status >= 400) throw Error(response.data?.detail || 'Request failed');
    return response.data;
  }
});

function Navigator() {
  useEffect(() => {
    let cleanup;
    let disposed = false;
    startApp().then(fn => {
      if (disposed) fn();
      else cleanup = fn;
    });
    return () => { disposed = true; cleanup?.(); };
  }, []);
  return <div id="app" />;
}

function RootRedirect() {
  const {loading, isAuthenticated} = useAuth();
  if (loading) return <AuthLoading />;
  return <Navigate to={isAuthenticated ? '/home' : '/login'} replace />;
}

const websiteRoutes = [
  'home', 'about', 'explore', 'explore-schemes', 'contact', 'dashboard', 'profile',
  'recommended-schemes', 'recommendations', 'eligibility-checker', 'eligibility',
  'saved-schemes', 'saved', 'document-checklist', 'documents', 'ai-assistant',
  'assistant', 'chat-history', 'history', 'settings', 'how', 'scheme/*'
];
const adminRoutes = ['admin', 'admin/dashboard', 'admin/approvals', 'admin/administrators',
  'admin/users', 'admin/schemes', 'admin/manage-schemes', 'admin/category-icons', 'admin/andhra-pradesh', 'admin/telangana',
  'admin/applications', 'admin/analytics', 'admin/notifications', 'admin/settings',
  'admin/profile', 'admin/audit', 'admin/reports'];

function Empty() {
  return null;
}

function AppRoutes() {
  useLocation();
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/forgot" element={<Navigate to="/forgot-password" replace />} />
      <Route element={<PublicOnlyRoute><Navigator /></PublicOnlyRoute>}>
        <Route path="/login" element={<Empty />} />
        <Route path="/signup" element={<Empty />} />
        <Route path="/forgot-password" element={<Empty />} />
      </Route>
      <Route element={<AdminProtectedRoute><Navigator /></AdminProtectedRoute>}>
        <Route path="/admin/add-scheme" element={<Empty />} />
      </Route>
      {adminRoutes.map(path => <Route key={path} path={`/${path}`}
        element={<AdminProtectedRoute><AdminWorkspace /></AdminProtectedRoute>} />)}
      <Route path="/admin-status" element={<ProtectedRoute><AdminStatus /></ProtectedRoute>} />
      <Route element={<ProtectedRoute><Navigator /></ProtectedRoute>}>
        {websiteRoutes.map(path => <Route key={path} path={`/${path}`} element={<Empty />} />)}
        <Route path="*" element={<Empty />} />
      </Route>
    </Routes>
  );
}

const reactRoot = import.meta.hot?.data.reactRoot || createRoot(document.getElementById('root'));
if (import.meta.hot) import.meta.hot.dispose(data => { data.reactRoot = reactRoot; });
reactRoot.render(
  <HashRouter>
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  </HashRouter>
);
