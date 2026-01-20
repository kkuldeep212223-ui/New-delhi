
import React, { useState, useMemo } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate } = ReactRouterDOM;

import { useGame } from '../App';
import { TransactionStatus, WithdrawalRequest } from '../types';

const Wallet: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, deposits, setDeposits, withdrawals, setWithdrawals } = useGame();
  
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdrawal'>('deposit');
  const [amount, setAmount] = useState(0);
  const [showQR, setShowQR] = useState(false);
  const [utr, setUtr] = useState('');
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const refreshBalance = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  const generateOrderNo = (prefix: string = 'W') => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 100000);
    return `${prefix}${timestamp}${random}`;
  };

  const handleDepositRequest = () => {
    if (amount < 100) {
      alert("Minimum deposit is ₹100");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setShowQR(true);
    }, 1200);
  };

  const submitUTR = () => {
    const cleanUtr = utr.trim();
    if (cleanUtr.length !== 12) {
      alert("Enter valid 12-digit UTR number");
      return;
    }
    const req = {
      id: `dep_${Date.now()}`,
      orderNo: generateOrderNo('D'),
      userId: currentUser?.id || '',
      amount,
      utr: cleanUtr,
      status: TransactionStatus.PENDING,
      timestamp: Date.now()
    };
    setDeposits([req, ...deposits]);
    
    // Custom Success Popup logic
    setShowQR(false);
    setAmount(0);
    setUtr('');
    setShowSuccessPopup(true);
  };

  const handleWithdrawal = () => {
    if (!currentUser) return;
    if (!currentUser.bankAccount) {
      alert("Please bind bank card first in Profile Settings!");
      return;
    }
    const requiredBet = Math.max(0, currentUser.totalDeposit - currentUser.totalBet);
    if (requiredBet > 0) {
      alert(`Need to bet ₹${requiredBet.toFixed(2)} to be able to withdraw.`);
      return;
    }
    if (currentUser.remainingWithdrawals <= 0) {
      alert("Daily withdrawal limit (2) reached!");
      return;
    }
    if (amount < 110) {
      alert("Minimum withdrawal is ₹110");
      return;
    }
    if (amount > currentUser.balance) {
      alert("Insufficient balance!");
      return;
    }

    const req: WithdrawalRequest = {
      id: `wit_${Date.now()}`,
      orderNo: generateOrderNo('W'),
      userId: currentUser.id,
      amount,
      status: TransactionStatus.PENDING,
      timestamp: Date.now(),
      bankInfo: currentUser.bankAccount
    };
    
    setWithdrawals([req, ...withdrawals]);
    const updatedUser = { 
      ...currentUser, 
      balance: currentUser.balance - amount,
      remainingWithdrawals: Math.max(0, currentUser.remainingWithdrawals - 1)
    };
    setCurrentUser(updatedUser);
    alert("Withdrawal submitted! Order ID: " + req.orderNo);
    setAmount(0);
  };

  const goBack = () => navigate('/', { replace: true });
  const openRecords = () => navigate('/records');

  const requiredBetAmount = Math.max(0, (currentUser?.totalDeposit || 0) - (currentUser?.totalBet || 0));

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white relative">
      {/* Header with Records Button */}
      <div className="p-4 flex items-center justify-between border-b border-white/5 sticky top-0 bg-[#000521] z-50">
        <button onClick={goBack} className="p-2 active:scale-90 transition-all">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
        </button>
        <h2 className="text-sm font-bold uppercase tracking-widest text-[#00ffd5]">
          {activeTab === 'deposit' ? 'Recharge' : 'Withdraw'}
        </h2>
        <button onClick={openRecords} className="p-2 active:scale-90 transition-all">
          <svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
        </button>
      </div>

      <div className="flex p-2 bg-[#000a3d] border-b border-white/5">
        <button 
          onClick={() => setActiveTab('deposit')} 
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'deposit' ? 'bg-[#00ffd5] text-[#000521]' : 'text-gray-500'}`}
        >
          Deposit
        </button>
        <button 
          onClick={() => setActiveTab('withdrawal')} 
          className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'withdrawal' ? 'bg-[#00ffd5] text-[#000521]' : 'text-gray-500'}`}
        >
          Withdraw
        </button>
      </div>

      <div className="p-4 pb-24 overflow-y-auto">
         {/* Balance Card */}
         <div className="bg-[#000a3d] p-8 rounded-[3rem] border border-white/5 shadow-2xl flex flex-col items-center mb-6">
             <div className="flex items-center space-x-3 mb-2">
                <h3 className="text-3xl font-black text-[#00ffd5]">₹{(currentUser?.balance || 0).toFixed(2)}</h3>
                <button onClick={refreshBalance} className={refreshing ? 'animate-spin' : ''}><svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg></button>
             </div>
             <p className="text-[9px] font-black uppercase text-gray-500 tracking-[0.3em]">Total balance</p>
         </div>

         {activeTab === 'deposit' ? (
           <>
             {!showQR ? (
               <div className="space-y-6">
                  <div className="bg-[#000a3d] p-8 rounded-[3rem] border border-white/5">
                     <div className="grid grid-cols-3 gap-3 mb-8">
                        {[100, 300, 500, 1000, 5000, 10000].map(v => (
                           <button 
                             key={v} 
                             onClick={() => setAmount(v)}
                             className={`py-3.5 rounded-2xl font-black text-xs transition-all ${amount === v ? 'bg-[#00ffd5] text-[#000521] shadow-lg shadow-[#00ffd5]/20' : 'bg-[#000521] text-gray-500 border border-white/5'}`}
                           >
                             ₹{v}
                           </button>
                        ))}
                     </div>
                     <div className="bg-[#000521] rounded-[2rem] p-5 flex items-center border border-white/5">
                        <span className="text-2xl font-black text-[#00ffd5] mr-3">₹</span>
                        <input 
                          type="number" 
                          value={amount || ''} 
                          onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                          placeholder="Minimum ₹100.00"
                          className="bg-transparent w-full text-xl font-black outline-none text-white placeholder:text-gray-800"
                        />
                     </div>
                  </div>

                  <button 
                    onClick={handleDepositRequest}
                    className="w-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] text-[#000521] py-6 rounded-[2rem] font-black text-lg shadow-2xl uppercase tracking-[0.3em] active:scale-95 transition-all"
                  >
                    Recharge Now
                  </button>

                  {/* Deposit Instructions */}
                  <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5 mt-8">
                    <h4 className="text-[10px] font-black text-[#00ffd5] uppercase tracking-widest mb-4">Recharge Instructions</h4>
                    <ul className="space-y-4">
                      {[
                        "If you have any problem with recharge, contact customer service.",
                        "Minimum deposit amount is ₹100.",
                        "Please fill the correct 12-digit UTR number for faster processing.",
                        "Do not use the same UTR number multiple times."
                      ].map((item, i) => (
                        <li key={i} className="flex items-start space-x-3">
                          <span className="w-4 h-4 rounded-full bg-[#00ffd5]/10 flex items-center justify-center text-[8px] font-bold text-[#00ffd5] shrink-0 mt-0.5">{i+1}</span>
                          <p className="text-[10px] text-gray-400 font-bold leading-relaxed">{item}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
               </div>
             ) : (
               <div className="text-center animate-in zoom-in duration-300">
                  <div className="bg-[#000a3d] p-10 rounded-[4rem] border border-white/5 shadow-2xl space-y-8">
                     <p className="text-xs font-black uppercase text-[#00ffd5] tracking-widest">Pay via UPI QR</p>
                     <div className="bg-white p-6 inline-block rounded-[3rem] border-[10px] border-[#00ffd5]/10 shadow-inner">
                        <img src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=upi://pay?pa=storttvofficial@okhdfcbank&am=${amount}`} className="w-56 h-56" alt="QR" />
                     </div>
                     <div className="text-left space-y-6">
                        <div>
                           <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4 mb-2 block">UTR No (12 Digits)</label>
                           <input 
                             type="text" 
                             value={utr} 
                             onChange={(e) => setUtr(e.target.value)}
                             className="w-full bg-[#000521] border border-white/5 rounded-3xl p-5 text-sm font-black text-white outline-none focus:border-[#00ffd5] tracking-[0.2em]"
                             placeholder="0000 0000 0000"
                             maxLength={12}
                           />
                        </div>
                        <button onClick={submitUTR} className="w-full bg-[#00ffd5] text-[#000521] py-5 rounded-[2rem] font-black uppercase tracking-widest shadow-xl active:scale-95 transition-all">Confirm Payment</button>
                        <button onClick={() => setShowQR(false)} className="w-full text-gray-600 text-[10px] font-black uppercase tracking-widest">Cancel</button>
                     </div>
                  </div>
               </div>
             )}
           </>
         ) : (
           <div className="space-y-6">
              {/* Withdrawal Form */}
              <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5">
                  <div className="flex items-center justify-between mb-6">
                      <div className="flex flex-col">
                          <p className="text-[8px] font-black text-gray-500 uppercase tracking-widest mb-1">Select Bank Card</p>
                          <p className="text-xs font-black text-white">{currentUser?.bankAccount?.bankName || "No bank bound"}</p>
                      </div>
                      <button onClick={() => navigate('/profile')} className="text-[#00ffd5] text-[10px] font-black uppercase">Change</button>
                  </div>

                  <div className="bg-[#000521] rounded-2xl p-4 flex items-center space-x-3 border border-white/5 mb-6">
                     <span className="text-2xl font-black text-[#00ffd5]">₹</span>
                     <input 
                       type="number" 
                       value={amount || ''} 
                       onChange={(e) => setAmount(Math.max(0, parseInt(e.target.value) || 0))}
                       placeholder="Min ₹110"
                       className="bg-transparent w-full text-lg font-black outline-none placeholder:text-gray-700 text-white"
                     />
                  </div>
                  <button 
                    onClick={handleWithdrawal}
                    className="w-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] text-[#000521] py-5 rounded-[2rem] font-black text-lg shadow-xl uppercase tracking-[0.2em] active:scale-[0.98] transition-all"
                  >
                    Withdraw Now
                  </button>
              </div>

              {/* Withdrawal Rules/Stats */}
              <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5 grid grid-cols-2 gap-3">
                  <div className="bg-[#000521] p-4 rounded-2xl border border-white/5">
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Required Bets</p>
                      <p className="text-sm font-black text-red-500">₹{requiredBetAmount.toFixed(2)}</p>
                  </div>
                  <div className="bg-[#000521] p-4 rounded-2xl border border-white/5">
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Daily Limit</p>
                      <p className="text-sm font-black text-[#00ffd5]">{currentUser?.remainingWithdrawals} / 2</p>
                  </div>
                  <div className="bg-[#000521] p-4 rounded-2xl border border-white/5">
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Withdrawal Time</p>
                      <p className="text-[10px] font-black text-white">24/7 (Instantly)</p>
                  </div>
                  <div className="bg-[#000521] p-4 rounded-2xl border border-white/5">
                      <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mb-1">Min. Amount</p>
                      <p className="text-sm font-black text-white">₹110.00</p>
                  </div>
              </div>

              {/* Withdrawal Instructions */}
              <div className="bg-[#000a3d] p-6 rounded-[2.5rem] border border-white/5">
                <h4 className="text-[10px] font-black text-[#00ffd5] uppercase tracking-widest mb-4">Withdrawal Rules</h4>
                <ul className="space-y-4">
                  {[
                    "Daily withdrawal limit is 2 times.",
                    "Withdrawal is available 24/7.",
                    "Ensure your bank details are correct before applying.",
                    "Required bets must be completed before withdrawal.",
                    "Processing time is usually 0-24 hours."
                  ].map((item, i) => (
                    <li key={i} className="flex items-start space-x-3">
                      <span className="w-4 h-4 rounded-full bg-red-500/10 flex items-center justify-center text-[8px] font-bold text-red-500 shrink-0 mt-0.5">{i+1}</span>
                      <p className="text-[10px] text-gray-400 font-bold leading-relaxed">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>
           </div>
         )}
      </div>

      {/* Custom Bottom Success Popup */}
      {showSuccessPopup && (
        <div className="fixed inset-0 bg-[#000521]/90 backdrop-blur-sm z-[100] flex items-end justify-center animate-in fade-in duration-300 p-6">
           <div className="bg-[#000a3d] w-full max-w-sm rounded-[2.5rem] p-8 text-center shadow-2xl border border-[#00ffd5]/20 animate-in slide-in-from-bottom duration-500">
              <div className="w-20 h-20 bg-[#00ffd5]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-10 h-10 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
              </div>
              <h3 className="text-lg font-black text-white uppercase tracking-tighter mb-2">Request Submitted</h3>
              <p className="text-xs text-gray-400 font-bold leading-relaxed mb-8">
                payment request has been sent wait 5 minutes
              </p>
              <button 
                onClick={() => setShowSuccessPopup(false)}
                className="w-full bg-[#00ffd5] text-[#000521] py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-[#00ffd5]/20 active:scale-95 transition-all"
              >
                Okay
              </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default Wallet;
