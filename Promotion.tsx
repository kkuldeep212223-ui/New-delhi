
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import Navbar from './Navbar';

interface BonusTier {
  deposit: number;
  bonus: number;
}

const ALL_TIERS: BonusTier[] = [
  { deposit: 100, bonus: 28 },
  { deposit: 200, bonus: 38 },
  { deposit: 500, bonus: 68 },
  { deposit: 1000, bonus: 118 },
  { deposit: 3000, bonus: 228 },
  { deposit: 10000, bonus: 588 },
  { deposit: 50000, bonus: 2388 },
];

const Promotion: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUsers } = useGame();

  const handleClaim = (tier: BonusTier) => {
    if (!currentUser) return;
    if (currentUser.claimedDepositBonuses?.includes(tier.deposit)) {
      alert("Bonus already claimed!");
      return;
    }
    if (currentUser.totalDeposit < tier.deposit) {
      navigate('/wallet');
      return;
    }

    const updatedUser = {
      ...currentUser,
      balance: currentUser.balance + tier.bonus,
      claimedDepositBonuses: [...(currentUser.claimedDepositBonuses || []), tier.deposit]
    };

    setCurrentUser(updatedUser);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
    alert(`Success! ₹${tier.bonus} bonus added to your wallet.`);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] pb-24 text-white">
      {/* Header */}
      <div className="p-4 flex items-center bg-[#000a3d] border-b border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate(-1)} className="p-2 mr-2 active:scale-90 transition-all">
          <svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-sm font-black uppercase tracking-widest text-[#00ffd5]">Activity Center</h1>
      </div>

      <div className="p-6">
        <div className="mb-8">
           <h2 className="text-xl font-black uppercase text-white tracking-tight">First deposit bonus</h2>
           <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Boost your start with our premium rewards</p>
        </div>

        <div className="space-y-4">
          {ALL_TIERS.map((tier) => {
            const isClaimed = currentUser?.claimedDepositBonuses?.includes(tier.deposit);
            const progress = Math.min(100, ((currentUser?.totalDeposit || 0) / tier.deposit) * 100);
            const canClaim = (currentUser?.totalDeposit || 0) >= tier.deposit && !isClaimed;

            return (
              <div key={tier.deposit} className="bg-[#000a3d] p-5 rounded-[2rem] border border-white/5 shadow-xl space-y-4 animate-in slide-in-from-bottom duration-500">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black text-white">First deposit <span className="text-[#00ffd5]">{tier.deposit}</span></h3>
                    <p className="text-[9px] text-gray-500 font-bold mt-1">Deposit {tier.deposit} and get extra bonus</p>
                  </div>
                  <p className="text-base font-black text-[#00ffd5]">+ ₹{tier.bonus.toFixed(2)}</p>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="flex-1 h-2 bg-[#000521] rounded-full overflow-hidden relative border border-white/5">
                    <div className="h-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] transition-all duration-1000 shadow-[0_0_10px_rgba(0,255,213,0.3)]" style={{ width: `${progress}%` }}></div>
                  </div>
                  <p className="text-[9px] font-black text-gray-500">{currentUser?.totalDeposit || 0} / {tier.deposit}</p>
                </div>

                <button 
                  onClick={() => handleClaim(tier)}
                  className={`w-full py-3.5 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] shadow-lg active:scale-[0.98] transition-all ${isClaimed ? 'bg-white/5 text-gray-600 border border-white/5' : (canClaim ? 'bg-[#00ffd5] text-[#000521]' : 'bg-[#000521] text-gray-500 border border-white/5')}`}
                >
                  {isClaimed ? 'Already Received' : (canClaim ? 'Claim Bonus Now' : 'Go Deposit')}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <Navbar />
    </div>
  );
};

export default Promotion;
