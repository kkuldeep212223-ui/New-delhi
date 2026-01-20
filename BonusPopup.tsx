
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../App';

interface BonusTier {
  deposit: number;
  bonus: number;
}

const BONUS_TIERS: BonusTier[] = [
  { deposit: 100, bonus: 28 },
  { deposit: 200, bonus: 38 },
  { deposit: 500, bonus: 68 },
  { deposit: 1000, bonus: 118 },
];

const BonusPopup: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUsers } = useGame();
  const [noReminders, setNoReminders] = useState(false);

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

  const closeAndSave = () => {
    if (noReminders && currentUser) {
      localStorage.setItem(`no_bonus_reminders_${currentUser.id}`, Date.now().toString());
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[1000] bg-black/90 flex items-center justify-center p-4 animate-in fade-in duration-300 backdrop-blur-md">
      <div className="bg-[#000521] w-full max-w-sm rounded-[3rem] flex flex-col overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.8)] border border-white/10 pop-animation">
        <div className="p-8 text-center border-b border-white/5">
          <h2 className="text-xl font-black text-[#00ffd5] uppercase tracking-tighter">First Deposit Bonus</h2>
          <p className="text-[9px] text-gray-500 font-black uppercase mt-1 tracking-widest">Rewards for every new recharge</p>
        </div>

        <div className="p-6 space-y-4 max-h-[50vh] overflow-y-auto custom-scrollbar">
          {BONUS_TIERS.map((tier) => {
            const isClaimed = currentUser?.claimedDepositBonuses?.includes(tier.deposit);
            const progress = Math.min(100, ((currentUser?.totalDeposit || 0) / tier.deposit) * 100);
            const canClaim = (currentUser?.totalDeposit || 0) >= tier.deposit && !isClaimed;

            return (
              <div key={tier.deposit} className="bg-[#000a3d] p-5 rounded-[2rem] border border-white/5 space-y-4 shadow-xl">
                <div className="flex justify-between items-center">
                  <p className="text-[11px] font-black text-white uppercase tracking-tight">Deposit <span className="text-[#00ffd5]">₹{tier.deposit}</span></p>
                  <p className="text-[11px] font-black text-[#00ffd5] italic">+ ₹{tier.bonus.toFixed(2)}</p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="flex-1 h-3.5 bg-[#000521] rounded-full overflow-hidden relative border border-white/5">
                    <div 
                      className="h-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] transition-all duration-1000 shadow-[0_0_10px_rgba(0,255,213,0.3)]" 
                      style={{ width: `${progress}%` }}
                    ></div>
                    <span className="absolute inset-0 flex items-center justify-center text-[7px] font-black text-white uppercase tracking-tighter">
                      {currentUser?.totalDeposit || 0} / {tier.deposit}
                    </span>
                  </div>
                  <button 
                    onClick={() => handleClaim(tier)}
                    className={`px-5 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest shadow-lg active:scale-95 transition-all ${isClaimed ? 'bg-white/5 text-gray-700 cursor-not-allowed' : (canClaim ? 'bg-[#00ffd5] text-[#000521]' : 'bg-[#000521] text-gray-500 border border-white/5')}`}
                  >
                    {isClaimed ? 'Claimed' : (canClaim ? 'Claim' : 'Go')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-6 bg-[#000a3d]/30 flex flex-col space-y-4 border-t border-white/5">
          <div 
            className="flex items-center space-x-3 cursor-pointer group px-2 mb-2" 
            onClick={() => setNoReminders(!noReminders)}
          >
            <div className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${noReminders ? 'bg-[#00ffd5] border-[#00ffd5]' : 'border-white/20 group-hover:border-white/40'}`}>
              {noReminders && <svg className="w-3.5 h-3.5 text-[#000521]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="4" d="M5 13l4 4L19 7" /></svg>}
            </div>
            <span className="text-[9px] text-gray-500 font-black uppercase tracking-widest group-hover:text-gray-300">No more reminders today</span>
          </div>

          <div className="space-y-3">
            <button 
              onClick={() => { closeAndSave(); navigate('/activity'); }}
              className="w-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] text-[#000521] py-4 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] shadow-xl shadow-[#00ffd5]/10 active:scale-95 transition-all"
            >
              Activity Center
            </button>
            <button 
              onClick={closeAndSave}
              className="w-full bg-white/5 text-gray-400 py-4 rounded-2xl font-black uppercase tracking-[0.3em] text-[10px] border border-white/5 active:bg-white/10 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BonusPopup;
