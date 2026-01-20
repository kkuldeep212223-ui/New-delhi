
import React, { useState, useEffect, useRef } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import { SpinResult } from '../types';

const WheelSpin: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUsers } = useGame();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [showResult, setShowResult] = useState<number | null>(null);

  if (!currentUser) return null;

  const totalSpinsAvailable = Math.floor(currentUser.totalDeposit / 500);
  const remainingSpins = Math.max(0, totalSpinsAvailable - (currentUser.totalSpinsUsed || 0));

  // Updated Segments to strictly use: 50, 67, 125, 77, 190
  // Mapped across 8 slices for visual symmetry (45 degrees each)
  const segments = [
    { label: '₹50', amount: 50, color: '#f06292' }, 
    { label: '₹67', amount: 67, color: '#ba68c8' },
    { label: '₹125', amount: 125, color: '#9575cd' },
    { label: '₹77', amount: 77, color: '#7986cb' },
    { label: '₹190', amount: 190, color: '#4fc3f7' },
    { label: '₹50', amount: 50, color: '#4db6ac' },
    { label: '₹67', amount: 67, color: '#81c784' },
    { label: '₹125', amount: 125, color: '#aed581' },
  ];

  const handleSpin = () => {
    if (spinning) return;
    if (remainingSpins <= 0) {
      alert("No spins remaining! Recharge ₹500 to get 1 spin.");
      return;
    }

    setSpinning(true);
    setShowResult(null);

    // Pick a random index from the 8 available segments
    const targetIndex = Math.floor(Math.random() * segments.length);
    const wonAmount = segments[targetIndex].amount;

    // Calculate rotation
    const extraRotations = 10;
    const segmentAngle = 45;
    // We want targetIndex to be at the top pointer (Needle is pointing UP at 0 deg)
    // To land targetIndex at 0, we rotate by (360 - index * 45)
    const targetAngle = 360 - (targetIndex * segmentAngle);
    const totalRotation = rotation + (extraRotations * 360) + (targetAngle - (rotation % 360));

    setRotation(totalRotation);

    setTimeout(() => {
      setSpinning(false);
      setShowResult(wonAmount);
      
      const newSpin: SpinResult = {
        id: `spin_${Date.now()}`,
        amount: wonAmount,
        timestamp: Date.now()
      };

      const updatedUser = {
        ...currentUser,
        balance: currentUser.balance + wonAmount,
        totalSpinsUsed: (currentUser.totalSpinsUsed || 0) + 1,
        spinHistory: [newSpin, ...(currentUser.spinHistory || [])]
      };

      setCurrentUser(updatedUser);
      setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    }, 5000);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white overflow-x-hidden">
      {/* Header */}
      <div className="p-4 flex items-center bg-[#000a3d] border-b border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 active:scale-90 transition-all">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-base font-black uppercase tracking-widest text-center flex-1">Lucky Wheel</h1>
      </div>

      <div className="p-4 space-y-4">
        {/* Info Card */}
        <div className="bg-[#000a3d] rounded-2xl p-6 border border-white/5 shadow-2xl space-y-6">
          <div className="flex justify-between items-center">
            <span className="text-sm font-black text-gray-400 uppercase tracking-widest">Total Recharge</span>
            <div className="bg-gradient-to-r from-teal-400 to-teal-600 text-[#000521] px-6 py-2 rounded-xl font-black text-sm flex items-center space-x-2">
              <span>₹{(currentUser.totalDeposit || 0).toFixed(2)}</span>
              <span className="text-xs">🔄</span>
            </div>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm font-black text-gray-400 uppercase tracking-widest">Number of spins</span>
            <span className="text-base font-black text-[#ff4d4d]">
              {remainingSpins}/{totalSpinsAvailable}
            </span>
          </div>
        </div>

        {/* Wheel UI */}
        <div className="relative flex justify-center py-10">
          <div className="relative w-80 h-80 rounded-full border-[10px] border-[#ffa500] shadow-[0_0_40px_rgba(255,165,0,0.4)] flex items-center justify-center bg-[#000a3d]">
            {/* Spinning Parts */}
            <div 
              className="relative w-72 h-72 rounded-full overflow-hidden transition-transform duration-[5000ms] cubic-bezier(0.15, 0, 0.15, 1)"
              style={{ transform: `rotate(${rotation}deg)` }}
            >
              {segments.map((seg, i) => (
                <div 
                  key={i}
                  className="absolute top-0 left-1/2 w-1/2 h-full origin-left"
                  style={{ 
                    backgroundColor: seg.color, 
                    transform: `rotate(${i * 45}deg)`,
                    clipPath: 'polygon(0 0, 100% 0, 100% 45%, 0 50%)'
                  }}
                >
                  <div 
                    className="absolute top-8 left-8 text-center"
                    style={{ transform: 'rotate(22.5deg)' }}
                  >
                    <p className="text-[11px] font-black text-white whitespace-pre-line leading-tight uppercase drop-shadow-md">
                      {seg.label}
                    </p>
                    <div className="mt-4 bg-[#ffd700] w-10 h-10 rounded-full mx-auto flex items-center justify-center shadow-md">
                       <span className="text-[#8B4513] font-bold">₹</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Center Button Hub */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
              <div 
                onClick={handleSpin}
                className="relative w-24 h-24 bg-gradient-to-br from-red-400 to-red-600 rounded-full shadow-[0_0_20px_rgba(255,0,0,0.5)] border-4 border-white/30 flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <span className="text-white font-black text-xl tracking-tighter uppercase">GO</span>
                {/* Needle pointer */}
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[24px] border-b-red-500"></div>
              </div>
            </div>

            {/* Glowing outer rim dots */}
            {[...Array(12)].map((_, i) => (
              <div 
                key={i}
                className="absolute w-2.5 h-2.5 rounded-full bg-white shadow-[0_0_8px_white]"
                style={{ 
                  transform: `rotate(${i * 30}deg) translate(0, -154px)`
                }}
              ></div>
            ))}
          </div>
        </div>

        {/* History Section */}
        <div className="mt-10 space-y-4 px-2">
          <div className="flex items-center space-x-3 text-[#00ffd5] mb-4">
             <div className="w-8 h-8 bg-teal-500/10 rounded-lg flex items-center justify-center text-xl">📋</div>
             <h3 className="font-black text-sm uppercase tracking-[0.2em]">History</h3>
          </div>
          <div className="space-y-3">
            {currentUser.spinHistory?.map(h => (
              <div key={h.id} className="bg-[#000a3d] p-5 rounded-2xl border border-white/5 flex justify-between items-center shadow-xl animate-in slide-in-from-left duration-300">
                <div>
                  <p className="text-xs font-black uppercase text-gray-300">Spin Reward</p>
                  <p className="text-[9px] text-gray-500 font-bold mt-1 tracking-widest">{new Date(h.timestamp).toLocaleString()}</p>
                </div>
                <div className="text-[#00ffd5] font-black text-base italic">
                  +₹{h.amount.toFixed(2)}
                </div>
              </div>
            ))}
            {(!currentUser.spinHistory || currentUser.spinHistory.length === 0) && (
              <div className="text-center py-20 text-gray-700 uppercase font-black tracking-widest text-[10px]">No Records Found</div>
            )}
          </div>
        </div>
      </div>

      {/* Result Modal */}
      {showResult !== null && (
        <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-[#000a3d] p-10 rounded-[4rem] border border-[#00ffd5]/20 shadow-[0_0_60px_rgba(0,255,213,0.15)] text-center pop-animation">
             <div className="text-7xl mb-6">🎰</div>
             <h2 className="text-2xl font-black text-[#00ffd5] uppercase tracking-tighter mb-2">Jackpot!</h2>
             <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-10">You've won from the lucky wheel</p>
             <div className="text-5xl font-black text-white mb-10 italic tracking-tighter">₹{showResult.toFixed(2)}</div>
             <button 
               onClick={() => setShowResult(null)}
               className="w-full bg-[#00ffd5] text-[#000521] py-5 rounded-[2rem] font-black uppercase tracking-widest text-xs shadow-xl shadow-[#00ffd5]/20 active:scale-95 transition-all"
             >
               Confirm
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default WheelSpin;
