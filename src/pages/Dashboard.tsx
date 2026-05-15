import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Search, 
  Plus, 
  FileText, 
  Clock, 
  TrendingUp, 
  MessageSquare,
  Sparkles,
  ArrowRight,
  Upload,
  X,
  Loader2,
  LogOut,
  Cpu,
  Zap,
  BookOpen
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  serverTimestamp,
  updateDoc,
  doc
} from 'firebase/firestore';

export default function Dashboard() {
  const [isUploading, setIsUploading] = useState(false);
  const [isPasting, setIsPasting] = useState(false);
  const [pastedText, setPastedText] = useState('');
  const [pastedTitle, setPastedTitle] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [papers, setPapers] = useState<any[]>([]);
  const [userProfile, setUserProfile] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribeAuth = auth.onAuthStateChanged((user) => {
      if (user) {
        // Fetch user profile if it exists
        const userDocRef = doc(db, 'users', user.uid);
        onSnapshot(userDocRef, (snapshot) => {
          if (snapshot.exists()) {
            setUserProfile(snapshot.data());
          } else {
            // Default guest profile
            setUserProfile({
              name: 'Guest Researcher',
              profileImage: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`
            });
          }
        });

        // Fetch user papers
        const q = query(
          collection(db, 'researchPapers'),
          where('userId', '==', user.uid),
          orderBy('uploadedAt', 'desc')
        );

        const unsubscribePapers = onSnapshot(q, (snapshot) => {
          const papersList = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          setPapers(papersList);
        }, (error) => {
          handleFirestoreError(error, OperationType.LIST, 'researchPapers');
        });

        return () => unsubscribePapers();
      }
    });

    return () => unsubscribeAuth();
  }, [navigate]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !auth.currentUser) return;

    setIsUploading(true);
    setUploadProgress(10);
    const formData = new FormData();
    formData.append('pdf', file);

    try {
      // 1. Create document in Firestore
      const paperRef = await addDoc(collection(db, 'researchPapers'), {
        userId: auth.currentUser.uid,
        filename: file.name,
        uploadedAt: serverTimestamp(),
        status: 'Processing'
      });
      setUploadProgress(30);

      // 2. Extract text on server
      const extractRes = await axios.post('/api/pdf/extract', formData);
      setUploadProgress(60);
      const text = extractRes.data.text || "No text could be extracted from this document.";

      // 3. Update with text
      await updateDoc(paperRef, { extractedText: text });
      setUploadProgress(70);

      // 4. Get AI Summary & Keywords (Combined Fast Call)
      setUploadProgress(85);
      let summary = "";
      let keywords: string[] = [];

      try {
        console.log("Requesting Fast AI Processing...");
        const aiRes = await axios.post('/api/ai/process', { 
          text: text, 
          type: 'full' 
        });
        
        summary = aiRes.data.summary;
        keywords = aiRes.data.keywords ? aiRes.data.keywords.split(',').map((k: string) => k.trim()) : ["Research"];
        
        console.log("Fast AI Processing complete");
      } catch (err: any) {
        console.error("AI Processing failed:", err);
        summary = "AI was unable to generate a summary. Please try again or query the assistant.";
        keywords = ["Document"];
      }
      
      await updateDoc(paperRef, {
        summary: summary || "Summary unavailable.",
        keywords: keywords,
        status: 'Processed'
      });

      setUploadProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);

    } catch (error) {
      console.error('Upload Error:', error);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pastedText || !pastedTitle || !auth.currentUser) return;

    const textPayload = pastedText;
    const titlePayload = pastedTitle;

    setIsPasting(false);
    setIsUploading(true);
    setUploadProgress(20);
    setPastedText('');
    setPastedTitle('');

    try {
      // 1. Create document in Firestore
      const paperRef = await addDoc(collection(db, 'researchPapers'), {
        userId: auth.currentUser.uid,
        filename: titlePayload,
        uploadedAt: serverTimestamp(),
        status: 'Processing',
        extractedText: textPayload
      });
      setUploadProgress(50);

      // 2. Get AI Summary & Keywords
      setUploadProgress(75);
      
      console.log("Requesting AI Processing for pasted text...");
      const aiRes = await axios.post('/api/ai/process', { 
        text: textPayload, 
        type: 'full' 
      });
      
      const summary = aiRes.data.summary || "Summary unavailable.";
      const keywords = aiRes.data.keywords ? aiRes.data.keywords.split(',').map((k: string) => k.trim()) : ["Research"];
      
      await updateDoc(paperRef, {
        summary: summary,
        keywords: keywords,
        status: 'Processed'
      });

      setUploadProgress(100);
      setTimeout(() => {
        setIsUploading(false);
        setUploadProgress(0);
      }, 500);

    } catch (error) {
      console.error('Paste Error:', error);
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="flex h-screen bg-navy-deep">
      {/* Sidebar - Mini Rail */}
      <nav className="w-20 border-r border-white/5 flex flex-col items-center py-8 gap-10 bg-black/20 backdrop-blur-md relative z-10">
        <Link to="/" className="w-12 h-12 bg-gradient-to-tr from-brand-blue to-brand-purple rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.5)] active:scale-95 transition-transform">
          <Sparkles className="text-white w-6 h-6" />
        </Link>
        
        <div className="flex flex-col gap-8">
          <RailLink icon={<LayoutDashboard size={24} />} active />
          <RailLink icon={<FileText size={24} />} />
          <RailLink icon={<MessageSquare size={24} />} />
          <RailLink icon={<TrendingUp size={24} />} />
        </div>

        <div className="mt-auto flex flex-col gap-6 items-center">
          <div className="w-10 h-10 rounded-full border border-brand-blue/20 p-1">
            <img 
              src={userProfile?.profileImage || `https://api.dicebear.com/7.x/avataaars/svg?seed=guest`} 
              className="rounded-full bg-slate-800 w-full h-full object-cover" 
              alt="Profile"
            />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 flex flex-col bg-navy-deep relative z-10">
        <header className="h-20 border-b border-white/5 px-8 flex items-center justify-between bg-navy-deep/40 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold tracking-tight text-white">PaperMind <span className="text-brand-blue italic">AI</span></h1>
            <div className="h-4 w-[1px] bg-white/20"></div>
            <span className="text-[10px] font-mono text-brand-blue/80 uppercase tracking-[0.2em]">Research Assistant</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Search papers..." 
                className="bg-white/5 border border-white/10 rounded-full py-2 pl-10 pr-4 text-xs w-48 focus:w-64 focus:outline-none focus:border-brand-blue/50 transition-all text-white"
              />
            </div>
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setIsPasting(true)}
                className="bg-white/5 border border-white/10 text-white px-5 py-2 rounded-full text-xs font-bold hover:bg-white/10 transition-all flex items-center gap-2"
              >
                <MessageSquare size={14} /> Paste Text
              </button>
              <label className="cursor-pointer bg-brand-blue text-black px-6 py-2 rounded-full text-xs font-black uppercase tracking-widest hover:scale-105 transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                <Plus size={14} /> Upload PDF
                <input type="file" className="hidden" accept=".pdf" onChange={handleFileUpload} />
              </label>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar relative">
          {isPasting && (
            <div className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-10">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-navy-dark border border-white/10 w-full max-w-2xl rounded-[32px] p-10 shadow-2xl overflow-hidden relative"
              >
                <button onClick={() => setIsPasting(false)} className="absolute top-6 right-6 text-slate-500 hover:text-white">
                  <X size={24} />
                </button>
                <h3 className="text-2xl font-bold text-white mb-6">Paste Research Content</h3>
                <form onSubmit={handlePasteSubmit} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-mono text-brand-blue uppercase tracking-widest mb-2 font-bold">Document Title</label>
                    <input 
                      type="text" 
                      required
                      value={pastedTitle}
                      onChange={(e) => setPastedTitle(e.target.value)}
                      placeholder="e.g., Advances in Neural Networks 2026"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand-blue/50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-brand-blue uppercase tracking-widest mb-2 font-bold">Paste Text</label>
                    <textarea 
                      required
                      value={pastedText}
                      onChange={(e) => setPastedText(e.target.value)}
                      rows={10}
                      placeholder="Paste the abstract, result section, or the whole paper text here..."
                      className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 px-5 text-white focus:outline-none focus:border-brand-blue/50 text-sm resize-none custom-scrollbar"
                    />
                  </div>
                  <button className="w-full py-4 bg-brand-blue text-black font-black uppercase tracking-[0.2em] text-xs rounded-2xl shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:scale-105 active:scale-95 transition-all">
                    Process Manuscript
                  </button>
                </form>
              </motion.div>
            </div>
          )}

          <div className="max-w-7xl mx-auto space-y-10">
            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <StatCard label="Total Papers" value={papers.length.toString()} sub="Stored in your library" icon={<BookOpen className="text-brand-blue" />} />
              <StatCard label="AI Efficiency" value="98%" sub="High precision" icon={<Sparkles className="text-brand-purple" />} />
              <StatCard label="Processing Speed" value="Fast" sub="Gemini Flash" icon={<Zap className="text-yellow-400" />} />
            </div>

          {isUploading && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }} 
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel p-6 border-brand-blue/30"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-brand-blue animate-spin" />
                  <span className="font-bold text-white">Analyzing Document...</span>
                </div>
                <span className="text-xs font-mono text-slate-400">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <motion.div 
                  className="bg-brand-blue h-full" 
                  initial={{ width: 0 }}
                  animate={{ width: `${uploadProgress}%` }}
                />
              </div>
            </motion.div>
          )}

          {/* Paper List */}
          <div className="glass-panel overflow-hidden border-white/5">
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
              <h2 className="font-bold text-white">Your Library</h2>
              <button className="text-xs text-brand-blue hover:underline">View All</button>
            </div>
            <div className="divide-y divide-white/5">
              {papers.length === 0 && !isUploading && (
                <div className="p-20 text-center text-slate-500">
                   <FileText size={48} className="mx-auto mb-4 opacity-20" />
                   <p>No papers yet. Upload a PDF to get started.</p>
                </div>
              )}
              {papers.map((p) => (
                <Link to={`/paper/${p.id}`} key={p.id} className="flex items-center px-6 py-4 hover:bg-white/5 transition-colors group">
                  <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mr-4 group-hover:bg-brand-blue/10">
                    <FileText className="w-5 h-5 text-slate-400 group-hover:text-brand-blue" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-white">{p.filename}</p>
                    <p className="text-xs text-slate-500">Uploaded on {p.uploadedAt?.toDate().toLocaleDateString() || 'Recently'}</p>
                  </div>
                  <div className="flex items-center gap-6">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                      p.status === 'Processed' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'
                    }`}>
                      {p.status || 'Processing'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-brand-blue group-hover:translate-x-1 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
          </div>
        </div>
      </main>
    </div>
  );
}


function RailLink({ icon, active = false }: { icon: React.ReactNode, active?: boolean }) {
  return (
    <button className={`p-3 rounded-xl transition-all cursor-pointer ${
      active 
        ? 'text-brand-blue border border-brand-blue/30 bg-brand-blue/10 shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
        : 'text-slate-500 hover:text-white hover:bg-white/5'
    }`}>
      {icon}
    </button>
  );
}

function StatCard({ label, value, sub, icon }: { label: string, value: string, sub: string, icon: React.ReactNode }) {
  return (
    <div className="glass-panel p-6 border-white/10 relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
        {icon}
      </div>
      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest mb-1">{label}</p>
      <p className="text-3xl font-bold mb-1 tracking-tighter text-white">{value}</p>
      <p className="text-[10px] text-slate-500">{sub}</p>
    </div>
  );
}
