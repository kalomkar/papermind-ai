import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Sparkles, 
  FileText, 
  MessageSquare, 
  Share2, 
  Download,
  Send,
  Loader2,
  LayoutDashboard,
  BrainCircuit,
  Bot,
  User,
  History,
  Info,
  Maximize2,
  RefreshCw,
  LogOut,
  Copy
} from 'lucide-react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  doc, 
  onSnapshot, 
  collection, 
  query, 
  orderBy, 
  addDoc, 
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';

export default function PaperDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [paperData, setPaperData] = useState<any>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user && id) {
        // Fetch Paper Data
        const unsubscribePaper = onSnapshot(doc(db, 'researchPapers', id), (docSnap) => {
          if (!docSnap.exists()) {
            navigate('/dashboard');
            return;
          }
          setPaperData({ id: docSnap.id, ...docSnap.data() });
          setIsLoading(false);
        }, (error) => {
          handleFirestoreError(error, OperationType.GET, `researchPapers/${id}`);
        });

        // Fetch Chats
        const q = query(
          collection(db, 'researchPapers', id, 'chats'),
          orderBy('timestamp', 'asc')
        );
        const unsubscribeChats = onSnapshot(q, (snapshot) => {
          const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
          setChatMessages(msgs);
        }, (error) => {
          handleFirestoreError(error, OperationType.LIST, `researchPapers/${id}/chats`);
        });

        return () => {
          unsubscribePaper();
          unsubscribeChats();
        };
      } else if (!user) {
        navigate('/');
      }
    });

    return () => unsubscribeAuth();
  }, [id, navigate]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [chatMessages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !id || !auth.currentUser) return;

    const input = chatInput;
    setChatInput('');
    setIsTyping(true);

    try {
      // Add user message to Firestore
      const userMsgRef = await addDoc(collection(db, 'researchPapers', id, 'chats'), {
        userId: auth.currentUser.uid,
        role: 'user',
        content: input,
        timestamp: serverTimestamp()
      });

      // Crucial: Use history from BEFORE the current message was added
      // to avoid consecutive user/user turns in the AI context
      const contextHistory = chatMessages.slice(-10).map(m => ({
        role: m.role === 'model' || m.role === 'ai' ? 'model' : 'user',
        content: m.content
      }));

      const response = await axios.post('/api/ai/chat', {
        prompt: input,
        paperContext: paperData.extractedText || "No text available for this manuscript.",
        history: contextHistory
      });

      // Add AI response to Firestore
      await addDoc(collection(db, 'researchPapers', id, 'chats'), {
        userId: auth.currentUser.uid,
        role: 'model',
        content: response.data.text,
        timestamp: serverTimestamp()
      });

    } catch (err) {
      console.error("Chat error:", err);
      // Add error message to chat so user knows what happened
      await addDoc(collection(db, 'researchPapers', id, 'chats'), {
        userId: auth.currentUser.uid,
        role: 'model',
        content: "_Systems check failed. Neural link interrupted. Please try re-sending your query._",
        timestamp: serverTimestamp()
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleRegenerateSummary = async () => {
    if (!id || !paperData?.extractedText) return;
    setIsRegenerating(true);

    try {
      const res = await axios.post('/api/ai/process', {
        text: paperData.extractedText,
        type: 'full'
      });

      const { summary, keywords } = res.data;
      const paperRef = doc(db, 'researchPapers', id);
      await updateDoc(paperRef, {
        summary: summary || "Summary unavailable.",
        keywords: keywords ? keywords.split(',').map((k: string) => k.trim()) : ["Research"],
        status: 'Processed'
      });
    } catch (err) {
      console.error("Regeneration error:", err);
    } finally {
      setIsRegenerating(false);
    }
  };

  const handleDownloadSummary = () => {
    if (!paperData?.summary) return;
    
    const element = document.createElement("a");
    const file = new Blob([paperData.summary], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = `${paperData.filename?.replace(/\.[^/.]+$/, "")}_Summary.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (isLoading) return (
     <div className="h-screen flex flex-col items-center justify-center bg-[#050505]">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="relative mb-8"
        >
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 blur-xl opacity-50 absolute inset-0"></div>
          <BrainCircuit className="w-16 h-16 text-cyan-400 relative z-10" />
        </motion.div>
        <p className="font-mono text-sm uppercase tracking-[0.3em] text-cyan-500/80">initializing neural link...</p>
     </div>
  );

  return (
    <div className="flex h-screen bg-[#050505] text-slate-200 overflow-hidden font-sans">
      {/* Sidebar - Mini Navigation */}
      <nav className="w-20 border-r border-white/5 flex flex-col items-center py-8 gap-10 bg-black/40 backdrop-blur-3xl z-50">
        <Link to="/dashboard" className="group relative">
          <div className="absolute inset-0 bg-cyan-500/20 blur-xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <div className="w-12 h-12 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform relative z-10">
            <Sparkles className="text-white w-6 h-6" />
          </div>
        </Link>
        <div className="flex flex-col gap-6">
          <button onClick={() => navigate('/dashboard')} className="p-3 rounded-2xl transition-all text-slate-500 hover:text-white hover:bg-white/5">
            <LayoutDashboard size={22} />
          </button>
          <button className="p-3 rounded-2xl transition-all text-cyan-400 bg-cyan-400/10 border border-cyan-400/20">
            <FileText size={22} />
          </button>
          <button className="p-3 rounded-2xl transition-all text-slate-500 hover:text-white hover:bg-white/5">
            <History size={22} />
          </button>
        </div>
        <div className="mt-auto flex flex-col gap-6 items-center">
           <button onClick={() => auth.signOut()} className="p-3 rounded-2xl text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-all">
             <LogOut size={22} />
           </button>
        </div>
      </nav>

      {/* Main Analysis View */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 border-b border-white/5 px-8 flex items-center justify-between bg-black/20 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('/dashboard')} className="p-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400">
              <ArrowLeft size={20} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-lg font-bold text-white truncate max-w-md">{paperData?.filename}</h1>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono text-cyan-500 uppercase tracking-widest">Analysis Mode: Active</span>
                <span className="w-1 h-1 rounded-full bg-slate-700"></span>
                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{paperData?.status}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
             <button onClick={handleRegenerateSummary} disabled={isRegenerating} className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all text-xs font-bold disabled:opacity-50">
               {isRegenerating ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
               Regenerate AI Data
             </button>
             <button 
               onClick={handleDownloadSummary}
               className="p-2.5 bg-cyan-500 text-black rounded-xl hover:shadow-[0_0_20px_rgba(6,182,212,0.5)] transition-all"
               title="Download Summary"
             >
               <Download size={18} />
             </button>
          </div>
        </header>

        {/* Content Grid */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Panel: Summary & Data */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-8 bg-[#080808]">
            <div className="max-w-4xl mx-auto space-y-10">
              {/* Main Summary Card */}
              <section className="relative">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-cyan-500/10 rounded-lg">
                    <Sparkles size={20} className="text-cyan-400" />
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Executive Summary</h3>
                </div>

                <div className="p-8 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-3xl relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] -translate-y-1/2 translate-x-1/2"></div>
                   
                   <div className="markdown-body prose prose-invert prose-cyan max-w-none prose-p:text-slate-300 prose-headings:text-white prose-strong:text-cyan-400 prose-code:bg-white/5 prose-code:p-1 prose-code:rounded prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/5">
                      {paperData?.summary ? (
                        <ReactMarkdown>
                          {paperData.summary}
                        </ReactMarkdown>
                      ) : paperData?.status === 'Processing' || paperData?.status === 'Uploading' ? (
                        <div className="flex flex-col items-center justify-center py-20 space-y-4 opacity-50">
                           <Loader2 className="w-8 h-8 animate-spin text-cyan-400" />
                           <p className="text-xs font-mono uppercase tracking-widest">AI is synthesizing manuscript data...</p>
                        </div>
                      ) : (
                        <p className="text-slate-500 italic">No summary available for this document.</p>
                      )}
                   </div>
                </div>
              </section>

              {/* Research Entities & Keywords */}
              <section>
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-2 bg-purple-500/10 rounded-lg">
                    <BrainCircuit size={20} className="text-purple-400" />
                  </div>
                  <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400">Latent Entities</h3>
                </div>
                
                <div className="flex flex-wrap gap-3">
                  {paperData?.keywords?.map((k: string, i: number) => (
                    <motion.div 
                      key={i}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-medium text-slate-300 hover:border-cyan-500/50 transition-colors cursor-default"
                    >
                      {k}
                    </motion.div>
                  )) || <p className="text-slate-500 text-sm">No entities detected yet.</p>}
                </div>
              </section>

              {/* Citation Engine */}
              <section className="grid grid-cols-2 gap-6 pb-20">
                <div className="group p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-cyan-500/30 transition-all">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">IEEE Citation</h4>
                  <p className="text-xs font-mono text-cyan-400/80 leading-relaxed">
                    [1] Author, "{paperData?.filename}," PaperMind Neural Library, vol. 1, 2026.
                  </p>
                </div>
                <div className="group p-6 rounded-3xl bg-white/[0.02] border border-white/5 hover:border-blue-500/30 transition-all">
                  <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Chicago Manual</h4>
                  <p className="text-xs font-mono text-blue-400/80 leading-relaxed">
                    Author. "{paperData?.filename}." PaperMind AI. Accessed May 2026.
                  </p>
                </div>
              </section>
            </div>
          </div>

          {/* Right Panel: AI Chat assistant (ChatGPT Style) */}
          <div className="w-[450px] border-l border-white/5 flex flex-col bg-black/60 relative">
            {/* Chat Header */}
            <div className="h-16 px-6 border-b border-white/5 flex items-center justify-between bg-black/40 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                  <Bot size={18} className="text-cyan-400" />
                </div>
                <span className="text-xs font-bold text-white">Assistant</span>
              </div>
              <button className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-500">
                <Maximize2 size={16} />
              </button>
            </div>

            {/* Chat Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
              {chatMessages.length === 0 && (
                <div className="h-full flex flex-col items-center justify-center space-y-4 opacity-30 px-10 text-center">
                   <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-600 flex items-center justify-center">
                     <MessageSquare size={32} />
                   </div>
                   <p className="text-xs font-medium text-slate-400">Ask me anything about this manuscript. I am familiar with all extracted content.</p>
                </div>
              )}
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center ${m.role === 'user' ? 'bg-blue-600' : 'bg-slate-800 border border-white/10'}`}>
                    {m.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-cyan-400" />}
                  </div>
                  <div className={`flex flex-col gap-2 max-w-[85%] ${m.role === 'user' ? 'items-end' : ''}`}>
                    <div className={`p-4 rounded-2xl text-sm leading-relaxed markdown-chat ${
                      m.role === 'user' 
                        ? 'bg-blue-600/10 border border-blue-500/20 text-blue-100 rounded-tr-none' 
                        : 'bg-white/5 border border-white/10 text-slate-200 rounded-tl-none'
                    }`}>
                      <ReactMarkdown>{m.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 border border-white/10 flex items-center justify-center">
                    <Bot size={16} className="text-cyan-400 animate-pulse" />
                  </div>
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl italic text-xs text-slate-500">
                    <motion.span
                      animate={{ opacity: [0, 1, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      Synapsing data nodes...
                    </motion.span>
                  </div>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <div className="p-6 bg-black/60 border-t border-white/5">
              <form onSubmit={handleSendMessage} className="relative group">
                <div className="absolute inset-0 bg-cyan-500/5 blur-xl group-focus-within:opacity-100 opacity-0 transition-opacity"></div>
                <textarea 
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e as any);
                    }
                  }}
                  placeholder="Analyze paper details..." 
                  rows={1}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-5 pr-14 text-sm focus:outline-none focus:border-cyan-500/40 transition-all text-white placeholder:text-slate-600 resize-none max-h-40 overflow-y-auto"
                />
                <button 
                  type="submit" 
                  disabled={!chatInput.trim() || isTyping}
                  className="absolute right-3 bottom-3 p-2 bg-cyan-500 text-black rounded-xl hover:scale-110 active:scale-95 transition-all disabled:opacity-50 disabled:scale-100"
                >
                  <Send size={18} />
                </button>
              </form>
              <div className="mt-3 flex items-center justify-center gap-4">
                <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Shift + Enter for new line</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function TabButton({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={`flex items-center gap-2 pb-4 text-sm font-bold transition-all relative ${
        active ? 'text-white' : 'text-slate-500 hover:text-slate-300'
      }`}
    >
      {icon}
      {label}
      {active && (
        <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-blue shadow-[0_0_10px_rgba(0,242,255,1)]" />
      )}
    </button>
  );
}

function CitationCard({ type, value }: { type: string, value: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="glass-panel p-4 border-white/5 group relative overflow-hidden">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-bold text-slate-500">{type}</span>
        <button onClick={copy} className="opacity-0 group-hover:opacity-100 transition-opacity">
          {copied ? <span className="text-[10px] text-green-400 font-bold">COPIED</span> : <Copy size={12} className="text-brand-blue" />}
        </button>
      </div>
      <p className="text-[10px] text-slate-400 font-mono leading-relaxed truncate">{value}</p>
    </div>
  );
}
