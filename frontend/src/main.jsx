import React, {useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {HashRouter, Routes, Route} from 'react-router-dom';
import {Landmark, Search, Globe, ArrowRight, ChevronRight, Check, Shield, MapPin,
  BookOpen, Layers, Users, User, Leaf, Heart, Zap, BriefcaseBusiness, House,
  Wallet, Bus, Soup, Bookmark, FileText, MessageCircle, LayoutGrid, Menu, Sparkles, Mail, LockKeyhole} from 'lucide-react';
import i18next from 'i18next';
import axios from 'axios';
import './tailwind.css';
import {startApp, labels, configureClient} from './app.js';

await i18next.init({
  lng: 'en',
  fallbackLng: 'en',
  resources: Object.fromEntries(Object.entries(labels).map(([lng, translation]) => [lng, {translation}]))
});
configureClient({
  icons: Object.fromEntries(Object.entries({
    landmark:Landmark, search:Search, globe:Globe, arrow:ArrowRight, chevron:ChevronRight,
    check:Check, shield:Shield, pin:MapPin, book:BookOpen, layers:Layers, users:Users,
    user:User, leaf:Leaf, heart:Heart, bolt:Zap, brief:BriefcaseBusiness, home:House,
    wallet:Wallet, bus:Bus, food:Soup, bookmark:Bookmark, file:FileText,
    chat:MessageCircle, grid:LayoutGrid, menu:Menu, spark:Sparkles, mail:Mail, lock:LockKeyhole
  }).map(([name, Component]) => [name, renderToStaticMarkup(<Component className="icon" size={20} strokeWidth={1.8} aria-hidden="true"/>)])),
  translate: (key, lng) => i18next.t(key, {lng}),
  request: async (path, options) => {
    const response = await axios.request({
      url: '/api' + path, method: options.method || 'GET',
      data: options.body, headers: {'Content-Type': 'application/json'},
      validateStatus: () => true
    });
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

createRoot(document.getElementById('root')).render(
  <HashRouter><Routes><Route path="*" element={<Navigator />} /></Routes></HashRouter>
);
