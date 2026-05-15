import React, { useEffect } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Search, 
  Cpu, 
  MessageSquare, 
  Mic, 
  BookOpen, 
  Settings, 
  Plus, 
  ArrowRight,
  Sparkles,
  Zap,
  Shield,
  LayoutDashboard,
  LogOut,
  User
} from 'lucide-react';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';

// Pages
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import PaperDetail from './pages/PaperDetail';

export default function App() {
  useEffect(() => {
    // Auto sync with anonymous identity if not logged in
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        signInAnonymously(auth).catch(err => console.error("Auto-sync failed:", err));
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen text-slate-200">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/paper/:id" element={<PaperDetail />} />
      </Routes>
    </div>
  );
}
