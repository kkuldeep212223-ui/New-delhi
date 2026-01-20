
import React, { useState, useEffect } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { GameMode } from '../types';
import { ASSETS, APP_NAME } from '../constants';
import Navbar from './Navbar';
import { useGame } from '../App';
import BonusPopup from './BonusPopup';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useGame();
  const [confirmGame, setConfirmGame] = useState<GameMode | null>(null);
  const [loadingGame, setLoadingGame] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showBonus, setShowBonus] = useState(false);

  useEffect(() => {
    if (currentUser) {
      const lastDismissed = localStorage.getItem(`no_bonus_reminders_${currentUser.id}`);
      const now = Date.now();
      const oneDay = 24 * 60 * 60 * 1000;

      // Show popup if never dismissed or if more than 24 hours have passed since 'No more reminders' was ticked
      if (!lastDismissed || (now - parseInt(lastDismissed) > oneDay)) {
        const timer = setTimeout(() => setShowBonus(true), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [currentUser]);

  const refreshBalance = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleGameEntry = (mode: GameMode) => {
    setLoadingGame(true);
    setTimeout(() => {
      setLoadingGame(false);
      setConfirmGame(mode);
    }, 1500);
  };

  const confirmEnter = () => {
    if (confirmGame) {
      navigate(`/game/${confirmGame}`);
      setConfirmGame(null);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] pb-28 text-white overflow-x-hidden">
      {showBonus && <BonusPopup onClose={() => setShowBonus(false)} />}
      
      {/* Top Header */}
      <div className="pt-12 pb-6 px-6 text-center">
        <h1 className="text-3xl font-black italic tracking-tighter text-[#00ffd5] drop-shadow-[0_0_10px_rgba(0,255,213,0.3)] uppercase">
          {APP_NAME} APP
        </h1>
        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] mt-2">Premium Lottery Experience</p>
      </div>

      {/* Feature Grid: Wheel & VIP */}
      <div className="grid grid-cols-2 gap-4 px-6 mb-8">
        <div 
          onClick={() => navigate('/wheel-spin')}
          className="bg-gradient-to-br from-[#1a2c5b] to-[#000a3d] p-5 rounded-[2rem] border border-white/5 shadow-xl active:scale-95 transition-all flex flex-col items-center group"
        >
          <div className="text-4xl mb-3 group-hover:rotate-45 transition-transform duration-500">🎡</div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#00ffd5]">Wheel of Fortune</p>
        </div>
        <div 
          onClick={() => navigate('/vip')}
          className="bg-gradient-to-br from-[#1a2c5b] to-[#000a3d] p-5 rounded-[2rem] border border-white/5 shadow-xl active:scale-95 transition-all flex flex-col items-center group"
        >
          <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">👑</div>
          <p className="text-[10px] font-black uppercase tracking-widest text-[#00ffd5]">VIP Privileges</p>
        </div>
      </div>

      {/* WinGo Game Card */}
      <div className="px-6 mb-8">
        <div 
          onClick={() => handleGameEntry(GameMode.WINGO_1)}
          className="relative h-56 rounded-[2.5rem] overflow-hidden group cursor-pointer border border-[#00ffd5]/30 shadow-[0_0_30px_rgba(0,255,213,0.1)] active:scale-[0.98] transition-all bg-[#000a3d]"
        >
          <img 
            src={ASSETS.WINGO_GAME_UI} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" 
            alt="WinGo 1 Min" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#000521]/40 to-transparent pointer-events-none" />
        </div>
      </div>

      {/* Balance & Wallet Section */}
      <div className="px-6 mb-8">
        <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
            <div className="text-6xl">👛</div>
          </div>
          
          <div className="flex flex-col">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Available balance</p>
            <div className="flex items-center space-x-3 mb-6">
              <h2 className="text-3xl font-black text-white">₹{(currentUser?.balance || 0).toFixed(2)}</h2>
              <button 
                onClick={refreshBalance}
                className={`p-2 bg-white/5 rounded-full border border-white/5 active:scale-75 transition-all ${refreshing ? 'animate-spin' : ''}`}
              >
                <svg className="w-4 h-4 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>

            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => navigate('/wallet')}
                className="bg-[#ff4141] px-5 py-3 rounded-xl flex items-center space-x-2 shadow-lg shadow-red-600/20 active:scale-95 transition-all border border-white/10"
              >
                <span className="text-[10px] font-black uppercase text-white">Deposit</span>
                <span className="text-white text-xs">↓</span>
              </button>
              <button 
                onClick={() => navigate('/wallet')}
                className="bg-[#ffcc00] px-5 py-3 rounded-xl flex items-center space-x-2 shadow-lg shadow-yellow-600/20 active:scale-95 transition-all border border-white/10"
              >
                <span className="text-[10px] font-black uppercase text-[#000521]">Withdraw</span>
                <span className="text-[#000521] text-xs">↑</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Live Winners Section */}
      <div className="px-6 space-y-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-black text-gray-500 uppercase tracking-[0.2em]">🏆 Live Winners</h3>
          <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
        </div>
        {[1, 2, 3, 4, 5].map((i) => (
          <div 
            key={i} 
            className="bg-[#000a3d]/50 p-4 rounded-2xl flex items-center justify-between border border-white/5 animate-in slide-in-from-bottom duration-500"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-center space-x-4">
              <div className="w-10 h-10 rounded-xl bg-[#000521] overflow-hidden border border-white/5">
                <img src={`https://i.pravatar.cc/100?u=user_win_${i}`} alt="User" />
              </div>
              <div>
                 <p className="text-xs font-black text-gray-300">User ***{Math.floor(Math.random()*9000)+1000}</p>
                 <p className="text-[8px] text-gray-500 uppercase tracking-widest font-black">Winning Streak</p>
              </div>
            </div>
            <div className="text-right">
               <p className="text-sm font-black text-[#00ffd5] tracking-tighter">₹{(Math.random()*2000 + 50).toFixed(2)}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Overlays */}
      {loadingGame && (
        <div className="fixed inset-0 bg-black/80 flex flex-col items-center justify-center z-[500] backdrop-blur-md">
           <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-[#00ffd5] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-3 h-3 bg-[#00ffd5] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-3 h-3 bg-[#00ffd5] rounded-full animate-bounce"></div>
           </div>
           <p className="mt-4 text-[10px] font-black uppercase tracking-[0.4em] text-[#00ffd5]">Initializing...</p>
        </div>
      )}

      {confirmGame && (
        <div className="fixed inset-0 bg-black/95 flex items-center justify-center z-[600] p-8 backdrop-blur-xl animate-in fade-in duration-300">
           <div className="bg-[#000a3d] p-10 rounded-[3rem] border border-white/10 shadow-2xl max-w-xs w-full text-center pop-animation">
              <div className="text-5xl mb-6">🎰</div>
              <h3 className="text-lg font-black uppercase text-[#00ffd5] mb-2 tracking-tighter">Enter WinGo</h3>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-8 leading-relaxed">Are you want to enter the game and start winning?</p>
              <div className="flex space-x-3">
                 <button onClick={() => setConfirmGame(null)} className="flex-1 py-4 rounded-2xl bg-white/5 text-gray-400 text-[10px] font-black uppercase tracking-widest">No</button>
                 <button onClick={confirmEnter} className="flex-1 py-4 rounded-2xl bg-[#00ffd5] text-[#000521] text-[10px] font-black uppercase tracking-widest shadow-lg shadow-[#00ffd5]/20 active:scale-95 transition-all">Yes</button>
              </div>
           </div>
        </div>
      )}

      <Navbar />
    </div>
  );
};

export default Dashboard;
