
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import { GiftClaim } from '../types';

const GiftCodePage: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const { currentUser, setCurrentUser, setUsers, giftCodes, setGiftCodes } = useGame();

  const handleRedeem = () => {
    if (!currentUser) return;
    const cleanCode = code.trim().toUpperCase();
    const gc = giftCodes.find(g => g.code === cleanCode);
    
    if (!gc) {
      alert("Invalid gift code! Please enter correctly.");
      return;
    }
    if (gc.expiresAt < Date.now()) {
      alert("Gift code has expired!");
      return;
    }
    if (gc.claimedBy.includes(currentUser.id)) {
      alert("You have already claimed this gift code!");
      return;
    }
    if (gc.claimedBy.length >= gc.validFor) {
      alert("Gift code usage limit reached!");
      return;
    }
    if (currentUser.totalBet < gc.requiredBets) {
      alert(`Required bets: ₹${gc.requiredBets}. Your valid total bets: ₹${currentUser.totalBet.toFixed(2)}`);
      return;
    }
    if (currentUser.totalDeposit < gc.requiredDeposit) {
      alert(`Required deposit: ₹${gc.requiredDeposit}. Your total deposit: ₹${currentUser.totalDeposit}`);
      return;
    }

    // Success
    const newClaim: GiftClaim = {
      id: `claim_${Date.now()}`,
      code: cleanCode,
      amount: gc.amount,
      timestamp: Date.now()
    };

    const updatedGC = { ...gc, claimedBy: [...gc.claimedBy, currentUser.id] };
    const updatedUser = { 
      ...currentUser, 
      balance: currentUser.balance + gc.amount,
      giftHistory: [newClaim, ...(currentUser.giftHistory || [])]
    };
    
    setGiftCodes(prev => prev.map(g => g.code === cleanCode ? updatedGC : g));
    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    
    alert(`Success! ₹${gc.amount} added to your balance.`);
    setCode('');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white">
      {/* Header */}
      <div className="p-4 flex items-center bg-[#000a3d] border-b border-white/5 sticky top-0 z-50">
        <button 
          onClick={() => navigate('/')} 
          className="text-white p-2 hover:bg-white/5 rounded-full active:scale-90 transition-all"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-base font-bold text-center flex-1">Gift</h2>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto pb-10">
        {/* Banner Section */}
        <div className="w-full aspect-[16/9] bg-gradient-to-b from-orange-300 to-orange-100 relative overflow-hidden">
          {/* Stylized background elements to mimic the banner */}
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="w-48 h-48 bg-orange-400/30 rounded-full blur-3xl animate-pulse"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="relative transform hover:scale-110 transition-transform duration-700">
               <span className="text-8xl">🎁</span>
               <div className="absolute -top-10 -right-10 text-4xl animate-bounce">🎈</div>
               <div className="absolute -bottom-6 -left-10 text-4xl animate-bounce [animation-delay:0.5s]">🎈</div>
            </div>
          </div>
          {/* Lottery balls decorations */}
          <div className="absolute top-10 left-10 w-8 h-8 bg-teal-500 rounded-full flex items-center justify-center text-[10px] font-bold shadow-lg">4</div>
          <div className="absolute bottom-10 right-10 w-10 h-10 bg-red-500 rounded-full flex items-center justify-center text-sm font-bold shadow-lg">9</div>
          <div className="absolute top-20 right-20 w-6 h-6 bg-pink-500 rounded-full flex items-center justify-center text-[8px] font-bold shadow-lg">8</div>
        </div>

        {/* Redeem Card */}
        <div className="p-4">
          <div className="bg-[#000a3d] rounded-2xl p-6 space-y-6 shadow-2xl border border-white/5">
            <div>
              <h3 className="text-lg font-bold text-gray-200">Hi</h3>
              <p className="text-sm text-gray-400 mt-1">We have a gift for you</p>
            </div>

            <div className="space-y-4">
              <p className="text-sm font-medium text-gray-300">Please enter the gift code below</p>
              <input 
                type="text" 
                value={code} 
                onChange={e => setCode(e.target.value)}
                placeholder="Please enter gift code"
                className="w-full bg-[#000521] border border-white/10 rounded-full px-6 py-4 text-sm font-medium outline-none focus:border-[#00ffd5] transition-all text-white placeholder:text-gray-600 shadow-inner"
              />
              <button 
                onClick={handleRedeem}
                className="w-full bg-[#00ffd5] text-[#000521] py-4 rounded-full font-bold text-sm shadow-lg shadow-[#00ffd5]/20 active:scale-95 transition-all uppercase tracking-widest"
              >
                Receive
              </button>
            </div>
          </div>
        </div>

        {/* History Section */}
        <div className="p-4 space-y-4">
          <div className="flex items-center space-x-2 px-2">
            <div className="bg-teal-500/20 p-1.5 rounded-lg">
               <svg className="w-5 h-5 text-[#00ffd5]" fill="currentColor" viewBox="0 0 24 24"><path d="M19 3h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 0c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm2 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/></svg>
            </div>
            <h4 className="text-base font-bold text-gray-200">History</h4>
          </div>

          <div className="bg-[#000a3d] rounded-2xl min-h-[300px] flex flex-col items-center justify-center p-8 border border-white/5">
             {(currentUser?.giftHistory || []).length > 0 ? (
               <div className="w-full space-y-4">
                 {currentUser?.giftHistory.map(claim => (
                   <div key={claim.id} className="bg-[#000521] p-4 rounded-xl flex justify-between items-center border border-white/5 animate-in slide-in-from-bottom duration-300">
                     <div className="flex flex-col">
                        <span className="text-xs font-bold text-teal-400 uppercase tracking-widest">{claim.code}</span>
                        <span className="text-[10px] text-gray-500 mt-1">{new Date(claim.timestamp).toLocaleString()}</span>
                     </div>
                     <span className="text-sm font-black text-white">₹{claim.amount.toFixed(2)}</span>
                   </div>
                 ))}
               </div>
             ) : (
               <div className="flex flex-col items-center opacity-40">
                 <div className="w-32 h-32 bg-[#000521] rounded-full flex items-center justify-center mb-4 relative overflow-hidden">
                    {/* Stylized scroll/paper icon */}
                    <div className="w-12 h-16 bg-gray-700 rounded-sm transform -rotate-12 relative">
                       <div className="absolute top-2 left-2 right-2 h-1 bg-gray-800"></div>
                       <div className="absolute top-5 left-2 right-2 h-1 bg-gray-800"></div>
                       <div className="absolute top-8 left-2 right-6 h-1 bg-gray-800"></div>
                    </div>
                    {/* Shadow/Ground effect */}
                    <div className="absolute bottom-4 w-20 h-2 bg-black/50 rounded-full blur-md"></div>
                 </div>
                 <p className="text-xs font-bold text-gray-500 uppercase tracking-[0.2em]">No data</p>
               </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default GiftCodePage;
