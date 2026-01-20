
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import Navbar from './Navbar';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setIsAdminAuthenticated } = useGame();
  const [refreshing, setRefreshing] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const refreshBalance = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setIsAdminAuthenticated(false);
    navigate('/login');
  };

  const copyUID = () => {
    if (currentUser) {
      const uid = currentUser.id.split('_')[1] || "9027870";
      navigator.clipboard.writeText(uid);
      alert("UID copied!");
    }
  };

  const lastLogin = new Date().toISOString().slice(0, 19).replace('T', ' ');

  return (
    <div className="flex flex-col min-h-screen bg-[#010b35] text-white pb-24 overflow-y-auto relative">
      {showLogoutConfirm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-[300] p-8 backdrop-blur-md animate-in fade-in duration-300">
           <div className="bg-[#000a3d] p-10 rounded-[3rem] border border-white/10 shadow-2xl max-w-xs w-full text-center animate-in zoom-in-95">
              <div className="text-5xl mb-6">🚪</div>
              <h3 className="text-lg font-black uppercase text-red-500 mb-2 tracking-tighter">Sign Out</h3>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-8 leading-relaxed">Are you confirm to logout from your account?</p>
              <div className="flex space-x-3">
                 <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest">Wait</button>
                 <button onClick={handleLogout} className="flex-1 py-4 rounded-2xl bg-red-600 text-white text-[10px] font-black uppercase tracking-widest shadow-lg shadow-red-600/20 active:scale-95">Yes, Exit</button>
              </div>
           </div>
        </div>
      )}

      <div className="p-6 bg-[#000a3d] flex items-center space-x-4 border-b border-white/5">
        <div className="w-20 h-20 rounded-full border-2 border-[#00ffd5] overflow-hidden bg-gray-800 shadow-[0_0_20px_rgba(0,255,213,0.3)]">
          <img src={currentUser?.avatar} className="w-full h-full object-cover" alt="Avatar" />
        </div>
        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <span className="font-black text-lg truncate max-w-[150px] uppercase">MEMBERNNGWB5KE</span>
            <span className="bg-gray-400 text-[#000521] text-[8px] px-2 py-0.5 rounded font-black uppercase flex items-center">
              <span className="mr-1">★</span>VIP{currentUser?.vipLevel || 0}
            </span>
          </div>
          <div className="flex items-center mt-1">
             <span className="bg-orange-500 text-white text-[8px] px-2 py-0.5 rounded-l font-bold">UID</span>
             <span className="bg-[#00ffd5]/10 text-[#00ffd5] text-[8px] px-2 py-0.5 rounded-r font-bold flex items-center space-x-1 border-y border-r border-[#00ffd5]/20">
               <span>{currentUser?.id.split('_')[1] || "9027870"}</span>
               <button onClick={copyUID}><svg className="w-2.5 h-2.5" fill="currentColor" viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg></button>
             </span>
          </div>
          <p className="text-[9px] text-gray-500 mt-2 font-bold uppercase">Last login: {lastLogin}</p>
        </div>
      </div>

      <div className="px-4 mt-4">
        <div className="bg-[#0d215d] rounded-2xl p-6 shadow-xl border border-white/5">
          <p className="text-[10px] text-gray-400 font-bold uppercase mb-2">Total balance</p>
          <div className="flex items-center space-x-2">
            <h2 className="text-3xl font-black">₹{currentUser?.balance.toFixed(2)}</h2>
            <button onClick={refreshBalance} className={`active:rotate-180 transition-transform ${refreshing ? 'animate-spin' : ''}`}>
              <svg className="w-4 h-4 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            </button>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-6">
            <button onClick={() => navigate('/wallet')} className="flex flex-col items-center space-y-1 group">
               <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">👛</span></div>
               <span className="text-[8px] font-black text-gray-300 uppercase">ARWallet</span>
            </button>
            <button onClick={() => navigate('/wallet')} className="flex flex-col items-center space-y-1 group">
               <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">💰</span></div>
               <span className="text-[8px] font-black text-gray-300 uppercase">Deposit</span>
            </button>
            <button onClick={() => navigate('/wallet')} className="flex flex-col items-center space-y-1 group">
               <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">💳</span></div>
               <span className="text-[8px] font-black text-gray-300 uppercase">Withdraw</span>
            </button>
            <button onClick={() => navigate('/vip')} className="flex flex-col items-center space-y-1 group">
               <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">👑</span></div>
               <span className="text-[8px] font-black text-gray-300 uppercase">VIP</span>
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 px-4 mt-6">
        <button onClick={() => navigate('/records')} className="bg-[#00174c] p-4 rounded-xl flex items-center space-x-3 border border-white/5 group active:scale-[0.98]">
           <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center"><span className="text-xl">📑</span></div>
           <div className="text-left"><p className="text-[10px] font-black uppercase text-white">Game History</p><p className="text-[8px] font-bold text-gray-500">My game history</p></div>
        </button>
        <button onClick={() => navigate('/records')} className="bg-[#00174c] p-4 rounded-xl flex items-center space-x-3 border border-white/5 group active:scale-[0.98]">
           <div className="w-10 h-10 bg-green-600/20 rounded-lg flex items-center justify-center"><span className="text-xl">📊</span></div>
           <div className="text-left"><p className="text-[10px] font-black uppercase text-white">Transaction</p><p className="text-[8px] font-bold text-gray-500">My transaction history</p></div>
        </button>
        <button onClick={() => navigate('/records')} className="bg-[#00174c] p-4 rounded-xl flex items-center space-x-3 border border-white/5 group active:scale-[0.98]">
           <div className="w-10 h-10 bg-red-600/20 rounded-lg flex items-center justify-center"><span className="text-xl">📕</span></div>
           <div className="text-left"><p className="text-[10px] font-black uppercase text-white">Deposit</p><p className="text-[8px] font-bold text-gray-500">My deposit history</p></div>
        </button>
        <button onClick={() => navigate('/records')} className="bg-[#00174c] p-4 rounded-xl flex items-center space-x-3 border border-white/5 group active:scale-[0.98]">
           <div className="w-10 h-10 bg-orange-600/20 rounded-lg flex items-center justify-center"><span className="text-xl">📙</span></div>
           <div className="text-left"><p className="text-[10px] font-black uppercase text-white">Withdraw</p><p className="text-[8px] font-bold text-gray-500">My withdraw history</p></div>
        </button>
      </div>

      <div className="px-4 mt-6 space-y-1">
        <button onClick={() => navigate('/notifications')} className="w-full bg-[#00174c] p-5 flex items-center justify-between border-b border-white/5 first:rounded-t-2xl">
           <div className="flex items-center space-x-3"><span className="text-lg">✉️</span><span className="text-[11px] font-bold text-gray-300">Notification</span></div>
           <div className="flex items-center space-x-2"><span className="bg-red-500 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">1</span><svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg></div>
        </button>
        <button onClick={() => navigate('/gift-code')} className="w-full bg-[#00174c] p-5 flex items-center justify-between border-b border-white/5">
           <div className="flex items-center space-x-3"><span className="text-lg">🎁</span><span className="text-[11px] font-bold text-gray-300">Gifts</span></div>
           <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
        </button>
        <button className="w-full bg-[#00174c] p-5 flex items-center justify-between last:rounded-b-2xl">
           <div className="flex items-center space-x-3"><span className="text-lg">🌐</span><span className="text-[11px] font-bold text-gray-300">Language</span></div>
           <div className="flex items-center space-x-2"><span className="text-[10px] text-gray-500 font-bold">English</span><svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg></div>
        </button>
      </div>

      <div className="mt-8 px-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 ml-2">Service center</h3>
        <div className="bg-[#00174c] rounded-2xl p-6">
           <div className="grid grid-cols-3 gap-y-8">
              <button onClick={() => navigate('/settings')} className="flex flex-col items-center space-y-2 group">
                 <div className="w-12 h-12 rounded-full bg-[#00ffd5]/10 flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">⚙️</span></div>
                 <span className="text-[9px] font-bold text-gray-400">Settings</span>
              </button>
              <button onClick={() => navigate('/feedback')} className="flex flex-col items-center space-y-2 group">
                 <div className="w-12 h-12 rounded-full bg-[#00ffd5]/10 flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">📝</span></div>
                 <span className="text-[9px] font-bold text-gray-400">Feedback</span>
              </button>
              <button onClick={() => window.open('https://t.me/yonobabu', '_blank')} className="flex flex-col items-center space-y-2 group">
                 <div className="w-12 h-12 rounded-full bg-[#00ffd5]/10 flex items-center justify-center transition-all group-active:scale-90"><span className="text-xl">💬</span></div>
                 <span className="text-[9px] font-bold text-gray-400 text-center leading-tight">Customer Service</span>
              </button>
           </div>
        </div>
      </div>

      <div className="px-4 mt-8 pb-10">
        <button 
          onClick={() => setShowLogoutConfirm(true)}
          className="w-full border border-red-500/30 text-red-500 py-4 rounded-full font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center space-x-2 active:bg-red-500/10 transition-all"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
          <span>Log out</span>
        </button>
      </div>

      <Navbar />
    </div>
  );
};

export default Profile;
