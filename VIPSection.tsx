
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import { VIP_LEVELS } from '../constants';

const VIPSection: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUsers } = useGame();
  const [activeTab, setActiveTab] = useState<'benefits' | 'history' | 'rules'>('benefits');
  const [viewedLevel, setViewedLevel] = useState(currentUser?.vipLevel || 0);

  if (!currentUser) return null;

  const currentVip = VIP_LEVELS.find(v => v.level === currentUser.vipLevel) || VIP_LEVELS[0];
  const viewedVip = VIP_LEVELS.find(v => v.level === viewedLevel) || currentVip;
  const nextVip = VIP_LEVELS.find(v => v.level === viewedLevel + 1);
  const prevVip = VIP_LEVELS.find(v => v.level === viewedLevel - 1);
  
  const progressToNext = nextVip ? Math.min(100, (currentUser.vipExp / nextVip.expNeeded) * 100) : 100;

  const handleClaimLevelReward = (level: number) => {
    const config = VIP_LEVELS.find(v => v.level === level);
    if (!config || level > currentUser.vipLevel) return;
    if (currentUser.claimedLevelRewards?.includes(level)) {
      alert("Reward already claimed!");
      return;
    }

    const updated = {
      ...currentUser,
      balance: currentUser.balance + config.upReward,
      claimedLevelRewards: [...(currentUser.claimedLevelRewards || []), level]
    };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    alert(`Level ${level} Reward ₹${config.upReward} claimed!`);
  };

  const handleClaimMonthlyReward = () => {
    const lastClaim = currentUser.lastMonthlyClaim || 0;
    const now = Date.now();
    const oneMonth = 30 * 24 * 60 * 60 * 1000;

    if (now - lastClaim < oneMonth) {
      alert("Monthly reward can only be claimed once a month!");
      return;
    }

    const updated = {
      ...currentUser,
      balance: currentUser.balance + currentVip.monthly,
      lastMonthlyClaim: now
    };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    alert(`Monthly Reward ₹${currentVip.monthly} claimed!`);
  };

  const getCardStyle = (style: string) => {
    switch (style) {
      case 'silver': return 'from-slate-300 to-slate-500 text-slate-900 shadow-slate-500/20';
      case 'golden': return 'from-amber-300 via-yellow-500 to-amber-600 text-amber-950 shadow-amber-500/20';
      case 'platinum': return 'from-cyan-100 via-zinc-400 to-cyan-300 text-cyan-950 shadow-cyan-300/20';
      case 'diamond': return 'from-blue-400 via-white to-blue-200 text-blue-900 shadow-blue-400/20';
      case 'heroic': return 'from-red-600 via-orange-500 to-yellow-500 text-white shadow-red-500/20';
      case 'master': return 'from-purple-900 via-indigo-700 to-black text-[#00ffd5] shadow-purple-900/40';
      default: return 'from-gray-700 to-gray-900 text-gray-300 shadow-black/20';
    }
  };

  const swipeLeft = () => {
    if (viewedLevel < VIP_LEVELS.length - 1) setViewedLevel(prev => prev + 1);
  };

  const swipeRight = () => {
    if (viewedLevel > 0) setViewedLevel(prev => prev - 1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white pb-24">
      {/* Header */}
      <div className="p-4 flex items-center bg-[#000a3d] border-b border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 active:scale-90 transition-all">
          <svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-sm font-black uppercase tracking-widest text-[#00ffd5]">VIP Status</h1>
      </div>

      {/* Tabs */}
      <div className="flex bg-[#000a3d] border-b border-white/5">
        {[
          { id: 'benefits', label: 'VIP' },
          { id: 'history', label: 'History' },
          { id: 'rules', label: 'Rules' }
        ].map(t => (
          <button 
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all relative ${activeTab === t.id ? 'text-[#00ffd5]' : 'text-gray-500'}`}
          >
            {t.label}
            {activeTab === t.id && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#00ffd5] shadow-[0_0_10px_#00ffd5]"></div>}
          </button>
        ))}
      </div>

      <div className="p-4 overflow-y-auto flex-1">
        {activeTab === 'benefits' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom duration-500">
            {/* User Profile Info */}
            <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5 shadow-2xl">
              <div className="flex items-center space-x-4 mb-4">
                <img src={currentUser.avatar} className="w-14 h-14 rounded-full border-2 border-[#00ffd5]/20 shadow-xl" />
                <div>
                  <h3 className="font-black text-sm uppercase truncate max-w-[150px]">Member{currentUser.id.slice(-5)}</h3>
                  <span className="text-[10px] font-black text-[#00ffd5]">Current: VIP{currentUser.vipLevel}</span>
                </div>
              </div>
              
              {/* Experience Info */}
              <div className="bg-[#000521] p-4 rounded-2xl border border-white/5 flex justify-between items-center">
                 <div>
                    <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">My Experience</p>
                    <p className="text-lg font-black text-[#00ffd5]">{currentUser.vipExp}</p>
                 </div>
                 <div className="text-right">
                    <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest">Need for next</p>
                    <p className="text-lg font-black text-white">{nextVip ? Math.max(0, nextVip.expNeeded - currentUser.vipExp) : 0}</p>
                 </div>
              </div>
            </div>

            {/* Swipable VIP Card Carousel */}
            <div className="relative group">
               {/* Navigation Arrows (Hints) */}
               {prevVip && (
                 <button 
                  onClick={swipeRight}
                  className="absolute left-[-15px] top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md active:scale-75 transition-all"
                 >
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M15 19l-7-7 7-7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                 </button>
               )}
               {nextVip && (
                 <button 
                  onClick={swipeLeft}
                  className="absolute right-[-15px] top-1/2 -translate-y-1/2 z-20 w-8 h-8 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-md active:scale-75 transition-all"
                 >
                   <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>
                 </button>
               )}

               <div className={`bg-gradient-to-br ${getCardStyle(viewedVip.style)} p-8 rounded-[3rem] shadow-2xl relative overflow-hidden animate-in zoom-in duration-300 min-h-[220px] flex flex-col justify-between`}>
                  <div className="flex justify-between items-start relative z-10">
                     <div className="flex items-center space-x-3">
                        <span className="text-3xl">🏆</span>
                        <div>
                          <h2 className="font-black text-2xl uppercase tracking-tighter">VIP{viewedVip.level}</h2>
                          <p className="text-[9px] font-black uppercase opacity-70 tracking-[0.2em]">{viewedVip.style}</p>
                        </div>
                     </div>
                     <div className="bg-white/10 px-3 py-1.5 rounded-full border border-white/20">
                        <span className="text-[9px] font-black uppercase tracking-widest">
                          {viewedLevel <= currentUser.vipLevel ? 'Unlocked' : 'Locked'}
                        </span>
                     </div>
                  </div>

                  <div className="relative z-10">
                    <div className="flex justify-between mb-2">
                       <span className="text-[9px] font-bold uppercase tracking-widest opacity-80">Progress to VIP{viewedVip.level + 1}</span>
                       <span className="text-[9px] font-black">{progressToNext.toFixed(0)}%</span>
                    </div>
                    <div className="h-2 w-full bg-black/10 rounded-full overflow-hidden mb-4 border border-white/5">
                       <div className="h-full bg-white shadow-[0_0_10px_white] transition-all duration-1000" style={{ width: `${progressToNext}%` }}></div>
                    </div>
                    <p className="text-[8px] font-black uppercase tracking-[0.3em] text-center italic opacity-60">Swipe to view more levels ↔️</p>
                  </div>
               </div>
            </div>

            {/* Benefits of viewed level */}
            <div className="bg-[#000a3d] rounded-[2.5rem] p-6 border border-white/5 shadow-2xl space-y-6">
              <h4 className="text-[10px] font-black uppercase text-[#00ffd5] tracking-[0.4em] text-center mb-8">VIP{viewedVip.level} Benefits Details</h4>

              <div className="grid grid-cols-2 gap-4">
                 <div className="bg-[#000521] p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                    <p className="text-[8px] text-gray-500 font-black uppercase mb-2">Level Reward</p>
                    <p className="text-xl font-black text-[#00ffd5]">₹{viewedVip.upReward}</p>
                    <button 
                      onClick={() => handleClaimLevelReward(viewedVip.level)}
                      disabled={viewedLevel > currentUser.vipLevel || currentUser.claimedLevelRewards?.includes(viewedVip.level)}
                      className={`mt-3 w-full py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${viewedLevel <= currentUser.vipLevel ? (currentUser.claimedLevelRewards?.includes(viewedVip.level) ? 'bg-gray-800 text-gray-500' : 'bg-[#00ffd5] text-[#000521]') : 'bg-white/5 text-gray-700'}`}
                    >
                      {currentUser.claimedLevelRewards?.includes(viewedVip.level) ? 'Received' : 'Claim'}
                    </button>
                 </div>
                 <div className="bg-[#000521] p-4 rounded-2xl border border-white/5 flex flex-col items-center">
                    <p className="text-[8px] text-gray-500 font-black uppercase mb-2">Monthly Reward</p>
                    <p className="text-xl font-black text-[#00ffd5]">₹{viewedVip.monthly}</p>
                    <button 
                      onClick={handleClaimMonthlyReward}
                      disabled={viewedLevel !== currentUser.vipLevel}
                      className={`mt-3 w-full py-2 rounded-xl text-[8px] font-black uppercase tracking-widest transition-all ${viewedLevel === currentUser.vipLevel ? 'bg-[#00ffd5] text-[#000521]' : 'bg-white/5 text-gray-700'}`}
                    >
                      Receive
                    </button>
                 </div>
              </div>

              <div className="bg-[#000521] p-5 rounded-3xl border border-white/5 flex items-center justify-between">
                 <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-teal-500/10 rounded-xl flex items-center justify-center">💰</div>
                    <div>
                       <p className="text-[10px] font-black uppercase text-white">Rebate Rate</p>
                       <p className="text-[8px] font-bold text-gray-500">Increase every bet return</p>
                    </div>
                 </div>
                 <div className="text-lg font-black text-[#00ffd5]">{viewedVip.rebate}%</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'history' && (
          <div className="space-y-4 animate-in fade-in duration-500">
             {currentUser.vipHistory?.map(h => (
               <div key={h.id} className="bg-[#000a3d] p-4 rounded-2xl border border-white/5 flex justify-between items-center shadow-lg">
                 <div>
                   <p className="text-xs font-black uppercase">{h.type}</p>
                   <p className="text-[8px] text-gray-500 font-bold mt-1">{new Date(h.timestamp).toLocaleString()}</p>
                 </div>
                 <div className="text-[#00ffd5] font-black text-xs">+{h.amount} EXP</div>
               </div>
             ))}
             {!currentUser.vipHistory?.length && (
               <div className="py-20 text-center text-gray-700 uppercase font-black tracking-widest text-[9px]">No experience data available</div>
             )}
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="space-y-6 animate-in fade-in duration-500">
             <div className="bg-[#000a3d] rounded-[2.5rem] p-8 border border-white/5 shadow-2xl">
                <h4 className="text-xs font-black uppercase text-[#00ffd5] tracking-[0.3em] mb-6">VIP Rules Description</h4>
                <div className="space-y-6 text-[11px] text-gray-400 font-bold leading-relaxed">
                   <div className="space-y-2">
                      <p className="text-white uppercase text-[10px]">1. Promotion standard</p>
                      <p>Experience points (valid bets) meet the requirements of the corresponding level to promote. Statistics start from registration.</p>
                   </div>
                   <div className="space-y-2">
                      <p className="text-white uppercase text-[10px]">2. Maintenance requirement</p>
                      <p>Complete maintenance bets within 30 days after level change. Failure to maintain may lead to level degradation.</p>
                   </div>
                   <div className="space-y-2">
                      <p className="text-white uppercase text-[10px]">3. Reward details</p>
                      <p>Upgrade rewards can only be claimed once. Monthly rewards are settled on the 1st of every month.</p>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default VIPSection;
