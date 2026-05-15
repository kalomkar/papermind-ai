import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Sparkles, 
  Mail, 
  Lock, 
  User, 
  ArrowRight, 
  Github, 
  Chrome,
  ShieldCheck,
  Cpu,
  Phone,
  Hash
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [authMethod, setAuthMethod] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const setupRecaptcha = () => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': () => {},
        'expired-callback': () => {
          setError('Recaptcha expired. Please try again.');
        }
      });
    }
  };

  const handlePhoneSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      setupRecaptcha();
      const verifier = (window as any).recaptchaVerifier;
      // Ensure phone number starts with + and country code
      const formattedPhone = phoneNumber.startsWith('+') ? phoneNumber : `+${phoneNumber}`;
      const result = await signInWithPhoneNumber(auth, formattedPhone, verifier);
      setConfirmationResult(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to send verification code');
      if ((window as any).recaptchaVerifier) {
        (window as any).recaptchaVerifier.clear();
        (window as any).recaptchaVerifier = null;
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!confirmationResult) throw new Error('No confirmation result found');
      const { user } = await confirmationResult.confirm(verificationCode);
      
      await setDoc(doc(db, 'users', user.uid), {
        name: name || user.phoneNumber || 'Neural Link',
        email: user.email || '',
        phoneNumber: user.phoneNumber,
        createdAt: serverTimestamp(),
        profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`
      }, { merge: true });

      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Invalid verification code');
    } finally {
      setLoading(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        const { user } = await createUserWithEmailAndPassword(auth, email, password);
        await setDoc(doc(db, 'users', user.uid), {
          name: name,
          email: email,
          createdAt: serverTimestamp(),
          profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`
        });
      }
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const { user } = await signInWithPopup(auth, provider);
      await setDoc(doc(db, 'users', user.uid), {
        name: user.displayName || 'Neural Entity',
        email: user.email,
        createdAt: serverTimestamp(),
        profileImage: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`
      }, { merge: true });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[#05080F] relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md glass-panel p-10 relative z-10 border-white/10"
      >
        <div className="hud-line"></div>
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 bg-gradient-to-tr from-brand-blue to-blue-600 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)] mb-6">
            <Sparkles className="text-white w-7 h-7" />
          </div>
          <h2 className="text-2xl font-black tracking-tight text-center text-white uppercase italic">
            PaperMind <span className="text-brand-blue">AI</span>
          </h2>
          <p className="text-slate-500 text-[10px] uppercase font-mono tracking-[0.2em] mt-3">
            {isLogin ? 'Initialize Neural Connection' : 'Generate Cognitive Identity'}
          </p>
        </div>

        <div className="flex bg-white/5 p-1 rounded-xl mb-8 border border-white/10">
          <button 
            onClick={() => { setAuthMethod('email'); setConfirmationResult(null); }}
            className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-widest rounded-lg transition-all ${authMethod === 'email' ? 'bg-brand-blue text-black' : 'text-slate-500 hover:text-white'}`}
          >
            Email
          </button>
          <button 
            onClick={() => { setAuthMethod('phone'); setConfirmationResult(null); }}
            className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-widest rounded-lg transition-all ${authMethod === 'phone' ? 'bg-brand-blue text-black' : 'text-slate-500 hover:text-white'}`}
          >
            Phone
          </button>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-[10px] rounded-xl font-mono uppercase tracking-widest">
            {error}
          </div>
        )}

        <div className="mb-6 p-3 bg-white/5 border border-dashed border-white/10 rounded-xl">
          <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-2 px-1">Testing Credentials</p>
          <button 
            type="button"
            onClick={() => {
              setAuthMethod('email');
              setIsLogin(true);
              setEmail('test123@gmail.com');
              setPassword('test@123');
            }}
            className="w-full py-2 bg-white/5 hover:bg-white/10 text-[10px] font-mono text-brand-blue rounded-lg border border-white/5 transition-all flex items-center justify-center gap-2"
          >
            Use Demo Identity (test123@gmail.com)
          </button>
        </div>

        {authMethod === 'email' ? (
          <form onSubmit={handleAuth} className="space-y-5">
            {!isLogin && (
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest pl-1">Biological Identity</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe" 
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand-blue/50 transition-colors text-white text-xs placeholder:text-slate-700"
                    required
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest pl-1">Quantum Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@nexus.com" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand-blue/50 transition-colors text-white text-xs placeholder:text-slate-700"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-end pl-1">
                <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">Encyption Key</label>
                {isLogin && <button type="button" className="text-[9px] text-brand-blue uppercase font-bold hover:underline">Lost access?</button>}
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" 
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand-blue/50 transition-colors text-white text-xs placeholder:text-slate-700"
                  required
                />
              </div>
            </div>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-brand-blue text-black font-black uppercase tracking-widest text-[10px] py-4 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
            >
              {loading ? 'Processing...' : (isLogin ? 'Initialize Link' : 'Secure Identity')} <ArrowRight size={16} />
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            <div id="recaptcha-container"></div>
            {!confirmationResult ? (
              <form onSubmit={handlePhoneSignIn} className="space-y-5">
                {!isLogin && (
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest pl-1">Biological Identity</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                        type="text" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="John Doe" 
                        className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand-blue/50 transition-colors text-white text-xs placeholder:text-slate-700"
                        required
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest pl-1">Neural Frequency (Phone)</label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="tel" 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="+1234567890" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand-blue/50 transition-colors text-white text-xs placeholder:text-slate-700"
                      required
                    />
                  </div>
                  <p className="text-[9px] text-slate-600 pl-1">Include country code (e.g. +91...)</p>
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-brand-blue text-black font-black uppercase tracking-widest text-[10px] py-4 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading ? 'Sending Code...' : 'Transmit OTP'} <ArrowRight size={16} />
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-slate-500 uppercase tracking-widest pl-1">Verification Code</label>
                  <div className="relative">
                    <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input 
                      type="text" 
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      placeholder="6-digit code" 
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:border-brand-blue/50 transition-colors text-white text-xs placeholder:text-slate-700 tracking-[0.5em]"
                      required
                      maxLength={6}
                    />
                  </div>
                </div>
                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-brand-purple text-white font-black uppercase tracking-widest text-[10px] py-4 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50"
                >
                  {loading ? 'Verifying...' : 'Synchronize Identity'} <ArrowRight size={16} />
                </button>
                <button 
                  type="button"
                  onClick={() => setConfirmationResult(null)}
                  className="w-full text-[9px] text-slate-500 uppercase font-bold hover:text-white transition-colors"
                >
                  Change Phone Number
                </button>
              </form>
            )}
          </div>
        )}

        <div className="mt-8 flex flex-col gap-4">
          <div className="flex items-center gap-4 text-slate-700">
            <div className="h-[1px] flex-1 bg-white/5" />
            <span className="text-[9px] font-mono whitespace-nowrap uppercase tracking-[0.3em]">Alternate Bridge</span>
            <div className="h-[1px] flex-1 bg-white/5" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button 
              type="button" 
              onClick={handleGoogleLogin} 
              className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-bold text-white group"
            >
              <Chrome size={16} className="text-brand-blue group-hover:scale-110 transition-transform" /> <span>Google</span>
            </button>
            <button type="button" className="flex items-center justify-center gap-2 py-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 transition-all text-xs font-bold text-white group">
              <Github size={16} className="text-white group-hover:scale-110 transition-transform" /> <span>GitHub</span>
            </button>
          </div>
        </div>

        <p className="mt-8 text-center text-[10px] uppercase font-mono tracking-widest text-slate-500">
          {isLogin ? "No identity recorded?" : "Identity already detected?"} {' '}
          <button 
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-brand-blue font-bold hover:underline"
          >
            {isLogin ? 'Register' : 'Initialize'}
          </button>
        </p>

        <div className="mt-10 flex items-center justify-center gap-2 text-[9px] text-slate-700 font-mono uppercase tracking-[0.3em]">
          <ShieldCheck size={12} className="text-brand-purple" /> Neural Session Secure
        </div>
      </motion.div>
    </div>
  );
}
