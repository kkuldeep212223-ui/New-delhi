
import React, { useState, useEffect, createContext, useContext, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter as Router, Routes, Route, Navigate, useLocation, useNavigate, Link } from 'react-router-dom';
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, setDoc, onSnapshot, query, where, getDocs, updateDoc, deleteDoc } from "firebase/firestore";

// --- Firebase Initialization ---
const firebaseConfig = {
  apiKey: "AIzaSyDTsHyXjYsF5sU4SsXVnct2HqgxpiGSgHk",
  authDomain: "new-delhi-53e11.firebaseapp.com",
  projectId: "new-delhi-53e11",
  storageBucket: "new-delhi-53e11.firebasestorage.app",
  messagingSenderId: "372178941194",
  appId: "1:372178941194:web:dc13465878ce82f19bb6f3"
};
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// --- Constants ---
const APP_NAME = "NEW DELHI";
const IMAGES = {
  SPLASH: "https://iili.io/fv9C0zb.png",
  MAIN_BG: "https://iili.io/f8A7rga.png",
  RESULT_HEADER: "https://iili.io/fUtBDCJ.png",
  TIMER_DIGIT: "https://iili.io/fSDzUlt.png",
  AVATARS: ["https://iili.io/fv9jpzF.png", "https://iili.io/fv9OuNS.png", "https://iili.io/fv9OyX9.png"]
};

// --- Context ---
const GameContext = createContext<any>(null);
const useGame = () => useContext(GameContext);

// --- Navigation ---
const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const items = [
    { label: 'Home', path: '/', icon: '🏠' },
    { label: 'Activity', path: '/activity', icon: '📢' },
    { label: 'Promotion', path: '/promotion', icon: '🚀' },
    { label: 'Wallet', path: '/wallet', icon: '💰' },
    { label: 'Profile', path: '/profile', icon: '👤' }
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 max-w-[450px] mx-auto navbar-glow flex justify-around items-center h-20 z-50 rounded-t-3xl border-t border-white/5">
      {items.map(item => (
        <button key={item.path} onClick={() => navigate(item.path)} className={`flex flex-col items-center flex-1 transition-all ${location.pathname === item.path ? 'text-red-500 scale-110' : 'text-gray-500'}`}>
          <span className="text-xl mb-1">{item.icon}</span>
          <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>
        </button>
      ))}
    </div>
  );
};

const Header = ({ title, showBack = true, right = null }: any) => {
  const navigate = useNavigate();
  return (
    <div className="p-4 flex items-center justify-between bg-[#010b35] border-b border-white/5 sticky top-0 z-[60]">
      {showBack ? <button onClick={() => navigate(-1)} className="p-2 text-white">⬅️</button> : <div className="w-10" />}
      <h1 className="text-sm font-black uppercase tracking-widest text-white">{title}</h1>
      {right || <div className="w-10" />}
    </div>
  );
};

// --- Pages ---

const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useGame();
  return (
    <div className="pb-24 page-transition">
      <div className="p-6 text-center">
        <h1 className="text-3xl font-black italic text-red-500 tracking-tighter uppercase drop-shadow-[0_0_8px_rgba(255,0,0,0.5)]">{APP_NAME}</h1>
        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em] mt-1">Live Lottery Pro</p>
      </div>

      <div className="px-4 mb-6">
        <div onClick={() => navigate('/game/WINGO_1')} className="relative h-48 rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/10 cursor-pointer active:scale-95 transition-all">
          <img src={IMAGES.RESULT_HEADER} className="w-full h-full object-cover" alt="Wingo" />
          <div className="absolute inset-0 bg-black/30" />
          <div className="absolute bottom-6 left-8">
             <h2 className="text-2xl font-black text-white italic">WinGo 1Min</h2>
             <p className="text-[10px] font-black text-red-500 uppercase tracking-widest">Tap to start winning</p>
          </div>
        </div>
      </div>

      <div className="px-4 mb-8">
        <div className="bg-[#000a3d] p-8 rounded-[3rem] border border-white/5 shadow-2xl">
          <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mb-1">Total Assets</p>
          <div className="flex items-center justify-between">
            <h2 className="text-4xl font-black text-white">₹{(currentUser?.balance || 0).toFixed(2)}</h2>
            <div className="flex space-x-3">
              <button onClick={() => navigate('/wallet')} className="bg-red-600 text-white px-5 py-3 rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-red-600/20">Deposit</button>
              <button onClick={() => navigate('/wallet')} className="bg-yellow-500 text-[#010b35] px-5 py-3 rounded-2xl text-[10px] font-black uppercase shadow-lg shadow-yellow-500/20">Withdraw</button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 px-4">
        <div onClick={() => navigate('/promotion')} className="bg-[#000a3d] p-8 rounded-[2.5rem] border border-white/5 text-center flex flex-col items-center active:scale-95 transition-all">
          <span className="text-4xl mb-3">🚀</span>
          <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Promotions</span>
        </div>
        <div onClick={() => navigate('/activity')} className="bg-[#000a3d] p-8 rounded-[2.5rem] border border-white/5 text-center flex flex-col items-center active:scale-95 transition-all">
          <span className="text-4xl mb-3">📢</span>
          <span className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Activities</span>
        </div>
      </div>
      <Navbar />
    </div>
  );
};

const LoginPage = () => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const { setCurrentUser } = useGame();
  const navigate = useNavigate();

  const handleLogin = async (e: any) => {
    e.preventDefault();
    const q = query(collection(db, "users"), where("mobile", "==", mobile.trim()));
    const snap = await getDocs(q);
    if (snap.empty) return alert("Account not found");
    const user = snap.docs[0].data();
    if (user.password !== password) return alert("Wrong password");
    setCurrentUser(user);
    navigate('/');
  };

  return (
    <div className="min-h-screen auth-bg flex flex-col p-8 justify-center page-transition">
      <div className="bg-black/70 p-10 rounded-[4rem] backdrop-blur-xl border border-white/10 shadow-2xl">
        <h1 className="text-3xl font-black text-center text-red-500 mb-10 italic tracking-tighter uppercase drop-shadow-[0_0_8px_rgba(255,0,0,0.5)]">{APP_NAME}</h1>
        <form onSubmit={handleLogin} className="space-y-6">
          <div className="bg-black/30 p-4 rounded-3xl border border-white/5">
             <input value={mobile} onChange={e => setMobile(e.target.value)} type="tel" placeholder="Mobile Number" className="w-full bg-transparent outline-none font-bold text-white text-lg" />
          </div>
          <div className="bg-black/30 p-4 rounded-3xl border border-white/5">
             <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" className="w-full bg-transparent outline-none font-bold text-white text-lg" />
          </div>
          <button className="w-full bg-gradient-to-r from-red-600 to-red-800 text-white py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-xl shadow-red-600/30">Sign In</button>
        </form>
        <p className="text-center mt-8 text-xs font-bold text-gray-400">New player? <Link to="/register" className="text-red-500 underline">Join Now</Link></p>
      </div>
    </div>
  );
};

const RegisterPage = () => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const { setCurrentUser } = useGame();
  const navigate = useNavigate();

  const handleRegister = async (e: any) => {
    e.preventDefault();
    const id = `u_${Date.now()}`;
    const user = { id, mobile, password, balance: 0, avatar: IMAGES.AVATARS[0], totalDeposit: 0, totalBet: 0 };
    await setDoc(doc(db, "users", id), user);
    setCurrentUser(user);
    navigate('/');
  };

  return (
    <div className="min-h-screen reg-bg flex flex-col p-8 justify-center page-transition">
      <div className="bg-black/70 p-10 rounded-[4rem] backdrop-blur-xl border border-white/10 shadow-2xl">
        <h1 className="text-3xl font-black text-center text-red-500 mb-10 italic tracking-tighter uppercase drop-shadow-[0_0_8px_rgba(255,0,0,0.5)]">REGISTER</h1>
        <form onSubmit={handleRegister} className="space-y-6">
           <div className="bg-black/30 p-4 rounded-3xl border border-white/5">
              <input value={mobile} onChange={e => setMobile(e.target.value)} type="tel" placeholder="Mobile Number" className="w-full bg-transparent outline-none font-bold text-white text-lg" />
           </div>
           <div className="bg-black/30 p-4 rounded-3xl border border-white/5">
              <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Set Password" className="w-full bg-transparent outline-none font-bold text-white text-lg" />
           </div>
           <button className="w-full bg-gradient-to-r from-red-600 to-red-800 text-white py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] shadow-xl shadow-red-600/30">Create Account</button>
        </form>
        <p className="text-center mt-8 text-xs font-bold text-gray-400">Already member? <Link to="/login" className="text-red-500 underline">Login</Link></p>
      </div>
    </div>
  );
};

const Wallet = () => {
  const { currentUser } = useGame();
  const [tab, setTab] = useState<'dep' | 'wit'>('dep');
  const [amount, setAmount] = useState('');
  const navigate = useNavigate();

  const handleAction = async () => {
    const val = parseFloat(amount);
    if (!val || val < 100) return alert("Min. amount ₹100");
    const id = `${tab === 'dep' ? 'd' : 'w'}_${Date.now()}`;
    const tx = { id, userId: currentUser.id, amount: val, type: tab === 'dep' ? 'DEPOSIT' : 'WITHDRAWAL', status: 'PENDING', timestamp: Date.now(), orderNo: id.toUpperCase() };
    await setDoc(doc(db, "transactions", id), tx);
    
    if (tab === 'wit') {
      if (val > currentUser.balance) return alert("Insufficient balance");
      await updateDoc(doc(db, "users", currentUser.id), { balance: currentUser.balance - val });
    }
    alert("Request submitted successfully!");
    setAmount('');
  };

  return (
    <div className="page-transition pb-24">
      <Header title={tab === 'dep' ? "Recharge" : "Withdrawal"} right={<button onClick={() => navigate('/records')}>📜</button>} />
      
      <div className="flex bg-[#000a3d] p-2 border-b border-white/5">
        <button onClick={() => setTab('dep')} className={`flex-1 py-4 text-[10px] font-black uppercase rounded-2xl transition-all ${tab === 'dep' ? 'bg-red-600 text-white' : 'text-gray-500'}`}>Recharge</button>
        <button onClick={() => setTab('wit')} className={`flex-1 py-4 text-[10px] font-black uppercase rounded-2xl transition-all ${tab === 'wit' ? 'bg-red-600 text-white' : 'text-gray-500'}`}>Withdrawal</button>
      </div>

      <div className="p-4">
        {/* Top Header for Balance requested with Red/Yellow buttons */}
        <div className="bg-[#000a3d] p-8 rounded-[3rem] border border-white/5 shadow-2xl mb-8 text-center">
           <p className="text-[10px] font-black text-red-500 uppercase tracking-[0.4em] mb-2">Available Balance</p>
           <h2 className="text-4xl font-black text-white mb-8">₹{(currentUser?.balance || 0).toFixed(2)}</h2>
           <div className="flex space-x-4">
              <button onClick={() => setTab('dep')} className="flex-1 bg-red-600 text-white py-4 rounded-2xl font-black uppercase text-xs shadow-lg shadow-red-600/30">Recharge</button>
              <button onClick={() => setTab('wit')} className="flex-1 bg-yellow-500 text-[#010b35] py-4 rounded-2xl font-black uppercase text-xs shadow-lg shadow-yellow-500/20">Withdraw</button>
           </div>
        </div>

        <div className="bg-[#000a3d] p-8 rounded-[3.5rem] border border-white/5 shadow-2xl">
           <div className="grid grid-cols-3 gap-3 mb-8">
              {[100, 500, 1000, 5000, 10000, 50000].map(v => (
                <button key={v} onClick={() => setAmount(v.toString())} className={`py-4 rounded-2xl text-[10px] font-black border transition-all ${amount === v.toString() ? 'border-red-500 bg-red-500/10 text-red-500' : 'border-white/5 text-gray-500'}`}>₹{v}</button>
              ))}
           </div>
           
           {/* Amount Input Box requested */}
           <div className="bg-[#010b35] p-6 rounded-3xl border border-white/5 flex items-center mb-8">
              <span className="text-2xl font-black text-red-500 mr-4">₹</span>
              <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="Enter amount" className="bg-transparent w-full text-xl font-black outline-none text-white" />
           </div>

           {tab === 'dep' && (
             <div className="mb-8">
                <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-4">Payment Method</p>
                <div className="bg-[#010b35] p-5 rounded-3xl border border-red-500 flex items-center justify-between shadow-xl">
                   <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-2xl">🇮🇳</div>
                      <span className="text-xs font-black uppercase text-white tracking-widest">Local UPI</span>
                   </div>
                   <div className="w-6 h-6 rounded-full bg-red-500 flex items-center justify-center text-white text-[10px]">✓</div>
                </div>
             </div>
           )}

           <button onClick={handleAction} className="w-full bg-gradient-to-r from-red-600 to-red-800 text-white py-6 rounded-[2.5rem] font-black uppercase tracking-[0.3em] text-sm shadow-2xl">Confirm Request</button>
        </div>
      </div>
      <Navbar />
    </div>
  );
};

const Profile = () => {
  const { currentUser, setCurrentUser } = useGame();
  const navigate = useNavigate();
  return (
    <div className="pb-24 page-transition">
      <div className="relative h-72 overflow-hidden profile-header-bg">
         {/* Top Image requested */}
         <img src={IMAGES.SPLASH} className="absolute top-0 left-0 w-full h-40 object-cover opacity-50 mix-blend-overlay" />
         
         <div className="absolute inset-0 bg-gradient-to-t from-[#010b35] via-transparent to-transparent" />
         <div className="absolute bottom-10 left-8 flex items-center space-x-6">
            <div className="w-24 h-24 rounded-full border-4 border-red-600 overflow-hidden shadow-2xl">
               <img src={currentUser?.avatar} className="w-full h-full object-cover" />
            </div>
            <div>
               <h3 className="text-2xl font-black text-white italic tracking-tighter truncate max-w-[200px] uppercase">{currentUser?.mobile || "Guest User"}</h3>
               <div className="flex items-center space-x-2 mt-1">
                 <span className="bg-red-600 text-white text-[8px] font-black px-3 py-1 rounded-full uppercase">VIP Member</span>
                 <span className="text-[9px] font-black text-gray-500">ID: {currentUser?.id?.slice(-6).toUpperCase() || "000000"}</span>
               </div>
            </div>
         </div>
      </div>

      <div className="px-4 -mt-10 mb-8">
         <div className="bg-[#000a3d] p-8 rounded-[3.5rem] border border-white/5 shadow-2xl relative z-10 flex justify-around">
            <div onClick={() => navigate('/wallet')} className="flex flex-col items-center">
               <div className="w-14 h-14 bg-red-600/10 rounded-[1.5rem] flex items-center justify-center text-3xl mb-2">💰</div>
               <span className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Recharge</span>
            </div>
            <div onClick={() => navigate('/wallet')} className="flex flex-col items-center">
               <div className="w-14 h-14 bg-yellow-500/10 rounded-[1.5rem] flex items-center justify-center text-3xl mb-2">🏦</div>
               <span className="text-[9px] font-black uppercase text-gray-500 tracking-widest">Withdraw</span>
            </div>
         </div>
      </div>

      <div className="p-4 space-y-3">
         {[
           { label: 'Game History', icon: '📑', path: '/records' },
           { label: 'Transaction Details', icon: '📝', path: '/records' },
           { label: 'VIP Status', icon: '👑', path: '/vip' },
           { label: 'Settings', icon: '⚙️', path: '/settings' },
           { label: 'Logout', icon: '🚪', path: '/login' }
         ].map(item => (
           <div key={item.label} onClick={() => item.label === 'Logout' ? setCurrentUser(null) : navigate(item.path)} className="bg-[#000a3d] p-6 rounded-3xl border border-white/5 flex items-center justify-between cursor-pointer active:bg-white/5 transition-all">
              <div className="flex items-center space-x-5">
                 <span className="text-2xl">{item.icon}</span>
                 <span className="text-[11px] font-black text-gray-300 uppercase tracking-widest">{item.label}</span>
              </div>
              <span className="text-gray-600">➡️</span>
           </div>
         ))}
      </div>
      <Navbar />
    </div>
  );
};

const WingoGame = () => {
  const [timeLeft, setTimeLeft] = useState(60);
  const { currentUser } = useGame();
  const navigate = useNavigate();
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const t = setInterval(() => setTimeLeft(p => p <= 0 ? 60 : p - 1), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
     setHistory(Array.from({length: 12}, (_, i) => ({
       p: `202412${i}`,
       n: Math.floor(Math.random()*10),
       s: Math.random() > 0.5 ? 'big' : 'small',
       c: Math.random() > 0.5 ? 'red' : 'green'
     })));
  }, []);

  const tStr = String(timeLeft).padStart(2, '0');

  return (
    <div className="pb-24 page-transition">
      <Header title="WinGo 1Min" />
      
      <div className="p-4">
         <div className="bg-gradient-to-br from-red-600 to-red-900 rounded-[3rem] p-8 shadow-2xl mb-8 relative overflow-hidden border border-white/10">
            <div className="relative z-10 flex justify-between items-center">
               <div>
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-3">Time Remaining</p>
                  <div className="flex space-x-2">
                     <span className="w-12 h-16 timer-digit-bg flex items-center justify-center text-3xl font-black text-white rounded-xl">0</span>
                     <span className="w-12 h-16 timer-digit-bg flex items-center justify-center text-3xl font-black text-white rounded-xl">0</span>
                     <span className="text-3xl font-black text-white self-center mx-1">:</span>
                     <span className="w-12 h-16 timer-digit-bg flex items-center justify-center text-3xl font-black text-white rounded-xl">{tStr[0]}</span>
                     <span className="w-12 h-16 timer-digit-bg flex items-center justify-center text-3xl font-black text-white rounded-xl">{tStr[1]}</span>
                  </div>
               </div>
               <div className="text-right">
                  <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em] mb-3">Period ID</p>
                  <p className="text-xl font-black text-white italic tracking-tighter">20241215101</p>
               </div>
            </div>
         </div>

         <div className="bg-[#000a3d] p-8 rounded-[3.5rem] border border-white/5 mb-8 shadow-2xl">
            <div className="grid grid-cols-3 gap-4 mb-8">
               <button className="bg-emerald-500 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95">Green</button>
               <button className="bg-purple-600 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95">Violet</button>
               <button className="bg-red-600 py-5 rounded-2xl text-[10px] font-black uppercase tracking-widest shadow-lg active:scale-95">Red</button>
            </div>
            <div className="grid grid-cols-5 gap-3 mb-8">
               {[0,1,2,3,4,5,6,7,8,9].map(n => (
                 <button key={n} className="bg-[#010b35] h-14 rounded-full border border-white/10 text-sm font-black text-gray-400 active:text-red-500 active:border-red-500 transition-all">{n}</button>
               ))}
            </div>
            <div className="flex space-x-4">
               <button className="flex-1 bg-orange-500 py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] text-xs shadow-lg active:scale-95">Big</button>
               <button className="flex-1 bg-blue-600 py-5 rounded-[2rem] font-black uppercase tracking-[0.3em] text-xs shadow-lg active:scale-95">Small</button>
            </div>
         </div>

         {/* Result History Header Image requested */}
         <div className="bg-[#000a3d] rounded-[3.5rem] overflow-hidden border border-white/5 shadow-2xl">
            <img src={IMAGES.RESULT_HEADER} className="w-full h-auto" />
            <div className="p-6">
               <table className="w-full text-center border-collapse">
                  <thead>
                     <tr className="text-[10px] text-gray-600 font-black uppercase border-b border-white/5">
                        <th className="py-5">Period</th>
                        <th className="py-5">Number</th>
                        <th className="py-5">Size</th>
                        <th className="py-5">Color</th>
                     </tr>
                  </thead>
                  <tbody>
                     {history.map((h, i) => (
                        <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors">
                           <td className="py-5 text-[10px] font-mono text-gray-400">{h.p}</td>
                           <td className={`py-5 font-black text-lg ${h.c === 'red' ? 'text-red-500' : 'text-emerald-500'}`}>{h.n}</td>
                           <td className="py-5 text-[10px] font-black uppercase text-gray-500">{h.s}</td>
                           <td className="py-5 flex justify-center">
                              <div className={`w-4 h-4 rounded-full shadow-inner ${h.c === 'red' ? 'bg-red-500' : 'bg-emerald-500'}`} />
                           </td>
                        </tr>
                     ))}
                  </tbody>
               </table>
            </div>
         </div>
      </div>
      <Navbar />
    </div>
  );
};

const Records = () => {
   const { currentUser } = useGame();
   const [txs, setTxs] = useState<any[]>([]);

   useEffect(() => {
     if (!currentUser) return;
     // Fetch without orderBy to avoid index requirement
     const q = query(collection(db, "transactions"), where("userId", "==", currentUser.id));
     return onSnapshot(q, (snap) => {
        const sorted = snap.docs.map(d => d.data()).sort((a:any, b:any) => b.timestamp - a.timestamp);
        setTxs(sorted);
     });
   }, [currentUser]);

   return (
      <div className="page-transition pb-24">
         <Header title="Game Records" />
         <div className="p-4 space-y-4">
            {txs.map(t => (
               <div key={t.id} className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5 shadow-xl flex justify-between items-center">
                  <div>
                     <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest">{t.orderNo}</p>
                     <p className="text-sm font-black text-white mt-1 uppercase tracking-tight">{t.type}</p>
                     <p className="text-[9px] text-gray-700 mt-1">{new Date(t.timestamp).toLocaleTimeString()}</p>
                  </div>
                  <div className="text-right">
                     {/* Amount symbols requested */}
                     <p className={`text-lg font-black italic tracking-tighter ${t.type === 'DEPOSIT' ? 'text-emerald-500' : 'text-red-500'}`}>
                        {t.type === 'DEPOSIT' ? `+₹${t.amount.toFixed(1)}` : `-₹${t.amount.toFixed(1)}`}
                     </p>
                     <span className={`text-[8px] font-black uppercase px-3 py-1 rounded-full ${t.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-yellow-500/10 text-yellow-500'}`}>{t.status}</span>
                  </div>
               </div>
            ))}
            {txs.length === 0 && <p className="text-center py-24 text-gray-800 font-black uppercase tracking-[0.4em] opacity-20">No Records Found</p>}
         </div>
      </div>
   );
};

// --- App Shell ---

const App = () => {
  const [splash, setSplash] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const t = setTimeout(() => setSplash(false), 2000);
    return () => clearTimeout(t);
  }, []);

  // No LocalStorage used as requested
  
  if (splash) {
    return (
      <div className="fixed inset-0 z-[1000] bg-[#010b35] flex items-center justify-center overflow-hidden">
        <img src={IMAGES.SPLASH} className="w-full h-full object-cover animate-in fade-in duration-500" alt="Splash" />
      </div>
    );
  }

  return (
    <GameContext.Provider value={{ currentUser, setCurrentUser }}>
      <div className="app-container">
        <Routes>
          <Route path="/" element={currentUser ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/wallet" element={currentUser ? <Wallet /> : <Navigate to="/login" />} />
          <Route path="/profile" element={currentUser ? <Profile /> : <Navigate to="/login" />} />
          <Route path="/game/:mode" element={currentUser ? <WingoGame /> : <Navigate to="/login" />} />
          <Route path="/records" element={currentUser ? <Records /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </GameContext.Provider>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<Router><App /></Router>);
