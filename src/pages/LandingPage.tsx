import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  Shield, 
  Zap, 
  Search, 
  Cpu, 
  MessageSquare, 
  FileText 
} from 'lucide-react';

const Features = [
  {
    icon: <Cpu className="w-6 h-6 text-brand-blue" />,
    title: "Instant Summary",
    desc: "Get the most important points from any paper immediately."
  },
  {
    icon: <MessageSquare className="w-6 h-6 text-brand-purple" />,
    title: "AI Chat",
    desc: "Ask questions and get answers based on the paper's content."
  },
  {
    icon: <Search className="w-6 h-6 text-cyan-400" />,
    title: "Topic Mining",
    desc: "Discover hidden connections and key research topics automatically."
  },
  {
    icon: <Shield className="w-6 h-6 text-indigo-400" />,
    title: "Secure Cloud",
    desc: "Your data is encrypted and saved in our enterprise-grade vault."
  }
];

export default function LandingPage() {
  return (
    <div className="relative overflow-hidden min-h-screen bg-navy-deep">
      {/* Background Ambient Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-900/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none"></div>

      {/* Navigation */}
      <nav className="relative z-20 flex items-center justify-between px-12 py-8 max-w-7xl mx-auto border-b border-white/5 bg-navy-deep/20 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gradient-to-tr from-brand-blue to-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.4)]">
            <Sparkles className="text-white w-6 h-6" />
          </div>
          <span className="text-2xl font-black tracking-tight text-white italic">PaperMind <span className="text-brand-blue">AI</span></span>
        </div>
        <div className="hidden md:flex items-center gap-10 text-xs font-mono uppercase tracking-[0.2em] text-slate-500">
          <a href="#features" className="hover:text-brand-blue transition-colors">Features</a>
          <a href="#demo" className="hover:text-brand-blue transition-colors">Neural Sync</a>
          <a href="#pricing" className="hover:text-brand-blue transition-colors">Archive</a>
        </div>
        <Link to="/dashboard" className="px-6 py-2.5 bg-brand-blue text-black text-xs font-black uppercase tracking-widest rounded-full hover:scale-105 transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)]">
          Start Now
        </Link>
      </nav>

      <main className="relative z-10 max-w-7xl mx-auto px-8 pt-32 pb-40">
        <div className="text-center mb-40">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-blue/10 border border-brand-blue/20 text-[10px] font-mono text-brand-blue mb-8 uppercase tracking-[0.3em]"
          >
            <Zap className="w-3 h-3" /> Neural Session Ready: 204-Delta
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="text-7xl md:text-9xl font-bold tracking-tight leading-[1] mb-10 text-white"
          >
            Summarize <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-blue to-brand-purple">Instantly.</span>
          </motion.h1>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 max-w-xl mx-auto mb-16 leading-relaxed"
          >
            Upload any research paper and get key insights in seconds. 
            Chat with your documents to find exactly what you need.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <Link 
              to="/dashboard" 
              className="px-10 py-5 bg-brand-blue text-black font-black uppercase tracking-widest text-xs rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:scale-105 active:scale-95 transition-all"
            >
              Get Started Free
            </Link>
          </motion.div>
        </div>

        {/* Feature Grid */}
        <section id="features" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Features.map((f, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="glass-panel p-8 group hover:border-brand-blue/30 transition-all h-[280px] flex flex-col"
            >
              <div className="mb-8 w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center group-hover:scale-110 group-hover:bg-brand-blue/10 transition-all duration-500">
                {f.icon}
              </div>
              <h3 className="text-lg font-bold mb-3 text-white uppercase tracking-tight">{f.title}</h3>
              <p className="text-slate-500 text-sm leading-relaxed group-hover:text-slate-300 transition-colors">{f.desc}</p>
            </motion.div>
          ))}
        </section>

        {/* CTA Section */}
        <section className="mt-40 rounded-[40px] bg-gradient-to-tr from-brand-blue/10 to-brand-purple/10 border border-white/5 p-20 text-center relative overflow-hidden backdrop-blur-xl">
           <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-brand-blue/20 blur-[100px] rounded-full pointer-events-none"></div>
           <h2 className="text-5xl font-bold mb-8 text-white tracking-tight">Ready to save hours?</h2>
           <p className="text-slate-400 mb-12 max-w-lg mx-auto text-lg leading-relaxed text-balance italic">Join thousands of researchers using PaperMind to summarize and archive their knowledge instantly.</p>
           <Link to="/dashboard" className="inline-flex items-center gap-3 px-12 py-6 bg-white text-black font-black uppercase tracking-[0.2em] text-xs rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-2xl">
             Start Researching <FileText className="w-4 h-4" />
           </Link>
        </section>
      </main>

      <footer className="border-t border-white/5 py-16 px-8 text-center bg-black/20">
        <p className="text-[10px] font-mono text-slate-600 uppercase tracking-[0.4em]">&copy; 2026 PaperMind AI Hub - Neural Sync Established</p>
      </footer>
    </div>
  );
}
