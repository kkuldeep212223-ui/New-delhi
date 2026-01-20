
import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate, Link } = ReactRouterDOM;

import { useGame } from '../App';
import { ASSETS, ADMIN_CONFIG, APP_NAME } from '../constants';
import { db } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { User } from '../types';

const LoginPage: React.FC = () => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [logoClicks, setLogoClicks] = useState(0);
  const [adminMode, setAdminMode] = useState(false);
  const [adminPass, setAdminPass] = useState('');
  
  const navigate = useNavigate();
  const { setCurrentUser, setIsAdminAuthenticated } = useGame();

  useEffect(() => {
    const saved = localStorage.getItem('remembered_login');
    if (saved) {
      try {
        const { mobile: m, password: p } = JSON.parse(saved);
        setMobile(m);
        setPassword(p);
        setRemember(true);
      } catch (e) {
        localStorage.removeItem('remembered_login');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanMobile = mobile.trim();
    const cleanPass = password.trim();

    if (!cleanMobile || !cleanPass) {
      setError("Please enter both mobile and password");
      return;
    }

    setLoading(true);
    
    try {
      const q = query(collection(db, "users"), where("mobile", "==", cleanMobile));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        setError("Account does not exist");
        setLoading(false);
        return;
      }

      const user = querySnapshot.docs[0].data() as User;

      if (user.password !== cleanPass) {
        setError("Invalid password");
        setLoading(false);
        return;
      }

      if (user.isBanned) {
        setError("Account suspended. Contact support.");
        setLoading(false);
        return;
      }

      if (remember) {
        localStorage.setItem('remembered_login', JSON.stringify({ mobile: cleanMobile, password: cleanPass }));
      } else {
        localStorage.removeItem('remembered_login');
      }

      localStorage.setItem('wingo_user_id', user.id);
      setCurrentUser(user);
      
      setTimeout(() => {
        setLoading(false);
        navigate('/', { replace: true });
      }, 600);
    } catch (err) {
      console.error("Login error:", err);
      setError("Login failed. Please check connection.");
      setLoading(false);
    }
  };

  const handleLogoClick = () => {
    const newCount = logoClicks + 1;
    setLogoClicks(newCount);
    if (newCount >= 7) {
      setAdminMode(true);
      setLogoClicks(0);
    }
  };

  const handleAdminAccess = () => {
    if (adminPass === ADMIN_CONFIG.PASSWORD) {
      setIsAdminAuthenticated(true);
      navigate('/admin');
    } else {
      setError("Incorrect admin password.");
    }
    setAdminMode(false);
    setAdminPass('');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] p-8 text-white relative">
      <div className="flex flex-col items-center mb-12 mt-12">
        <img src={ASSETS.LOGO_IMG} alt="Logo" className="w-24 h-24 mb-6 object-contain float-animation cursor-pointer" onClick={handleLogoClick} />
        <h1 className="text-2xl font-black uppercase tracking-tighter text-[#00ffd5]">{APP_NAME} LOGIN</h1>
        <p className="text-[10px] text-gray-500 mt-2 uppercase font-black tracking-widest text-center">{APP_NAME} Lottery Pro Edition</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/40 rounded-2xl text-red-500 text-xs font-bold text-center animate-in slide-in-from-top duration-300">
          <div className="flex items-center justify-center space-x-2 uppercase tracking-widest">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <span>{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-8">
        <div className="relative border-b border-white/10 focus-within:border-[#00ffd5] transition-all pb-3">
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Account (Mobile)</label>
          <div className="flex items-center">
            <span className="text-[#00ffd5] mr-3 font-bold">🇮🇳</span>
            <input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full bg-transparent text-lg font-black outline-none placeholder:text-gray-800 text-white" placeholder="Enter mobile number" required />
          </div>
        </div>
        
        <div className="relative border-b border-white/10 focus-within:border-[#00ffd5] transition-all pb-3">
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent text-lg font-black outline-none placeholder:text-gray-800 text-white" placeholder="Enter password" required />
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 active:scale-95 transition-transform cursor-pointer" onClick={() => setRemember(!remember)}>
            <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${remember ? 'bg-[#00ffd5] border-[#00ffd5]' : 'border-white/20'}`}>
              {remember && <svg className="w-4 h-4 text-[#000521]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>}
            </div>
            <label className="text-[10px] text-gray-400 font-black uppercase tracking-widest cursor-pointer">Remember Me</label>
          </div>
        </div>

        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] text-[#000521] py-5 rounded-[2rem] text-sm font-black uppercase tracking-widest shadow-xl shadow-[#00ffd5]/20 active:scale-95 transition-all duration-300">
          {loading ? 'Authenticating...' : 'Login Now'}
        </button>
      </form>

      {adminMode && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[100] p-6 backdrop-blur-md">
          <div className="bg-[#000a3d] p-8 rounded-3xl w-full max-w-xs text-center border border-white/10 animate-in zoom-in">
            <h2 className="text-xl font-black text-[#00ffd5] mb-6 uppercase tracking-widest">Admin Access</h2>
            <input type="password" value={adminPass} onChange={e => setAdminPass(e.target.value)} placeholder="Enter Admin Password" 
              className="w-full bg-[#000521] border border-white/5 rounded-2xl p-4 text-center font-black outline-none mb-6 focus:border-[#00ffd5] transition-all" />
            <div className="flex space-x-3">
              <button onClick={() => setAdminMode(false)} className="flex-1 py-3 rounded-xl bg-white/5 text-gray-400 text-[10px] font-black uppercase">Cancel</button>
              <button onClick={handleAdminAccess} className="flex-1 py-3 rounded-xl bg-[#00ffd5] text-[#000521] text-[10px] font-black uppercase">Enter</button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-12 text-center pb-20">
        <p className="text-xs text-gray-500 font-black uppercase tracking-widest">No account? <Link to="/register" className="text-[#00ffd5] font-black ml-2 active:scale-95 inline-block transition-transform underline">Register</Link></p>
      </div>
    </div>
  );
};

export default LoginPage;
