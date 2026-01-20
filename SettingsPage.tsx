
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGame } from '../App';
import { BankDetails } from '../types';

type SettingsView = 'main' | 'password' | 'bank';

const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, setCurrentUser, setUsers } = useGame();
  const [view, setView] = useState<SettingsView>('main');

  // Password Edit State
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  // Bank Update State
  const [bankName, setBankName] = useState(currentUser?.bankAccount?.bankName || '');
  const [holderName, setHolderName] = useState(currentUser?.bankAccount?.holderName || '');
  const [accountNumber, setAccountNumber] = useState(currentUser?.bankAccount?.accountNumber || '');
  const [ifscCode, setIfscCode] = useState(currentUser?.bankAccount?.ifscCode || '');

  const handleUpdatePassword = () => {
    if (!currentUser) return;
    if (oldPass !== currentUser.password) {
      alert("Old password is incorrect!");
      return;
    }
    if (newPass.length < 6) {
      alert("New password must be at least 6 characters!");
      return;
    }
    if (newPass !== confirmPass) {
      alert("New passwords do not match!");
      return;
    }

    const updated = { ...currentUser, password: newPass };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    alert("Password updated successfully!");
    setView('main');
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
  };

  const handleUpdateBank = () => {
    if (!currentUser) return;
    if (!bankName || !holderName || !accountNumber || !ifscCode) {
      alert("Please fill all bank details!");
      return;
    }

    const newBank: BankDetails = {
      bankName,
      holderName,
      accountNumber,
      ifscCode
    };

    const updated = { ...currentUser, bankAccount: newBank };
    setCurrentUser(updated);
    setUsers(prev => prev.map(u => u.id === currentUser.id ? updated : u));
    alert("Bank details updated successfully!");
    setView('main');
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] text-white">
      {/* Header */}
      <div className="p-4 flex items-center bg-[#000a3d] border-b border-white/5 sticky top-0 z-50">
        <button 
          onClick={() => view === 'main' ? navigate(-1) : setView('main')} 
          className="p-2 mr-2 active:scale-90 transition-all"
        >
          <svg className="w-6 h-6 text-[#00ffd5]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-sm font-black uppercase tracking-widest text-center flex-1">
          {view === 'main' ? 'Settings' : view === 'password' ? 'Login Password' : 'Bank Updates'}
        </h1>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {view === 'main' && (
          <div className="space-y-2 animate-in fade-in duration-300">
            <button 
              onClick={() => setView('password')}
              className="w-full bg-[#000a3d] p-5 rounded-2xl flex items-center justify-between border border-white/5 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-xl">🔒</div>
                <div className="text-left">
                  <p className="text-xs font-black uppercase tracking-widest">Login Password</p>
                  <p className="text-[9px] font-bold text-gray-500">Edit your login password</p>
                </div>
              </div>
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>

            <button 
              onClick={() => setView('bank')}
              className="w-full bg-[#000a3d] p-5 rounded-2xl flex items-center justify-between border border-white/5 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center space-x-4">
                <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-xl">🏦</div>
                <div className="text-left">
                  <p className="text-xs font-black uppercase tracking-widest">Bank Updates</p>
                  <p className="text-[9px] font-bold text-gray-500">Update withdrawal bank details</p>
                </div>
              </div>
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
            </button>

            <div className="p-6 bg-[#000a3d]/30 rounded-3xl mt-10">
               <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Account Security Tips</h3>
               <ul className="space-y-4">
                  <li className="flex items-start space-x-3">
                     <span className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center text-[8px] font-bold text-blue-400 mt-0.5">1</span>
                     <p className="text-[10px] text-gray-500 font-bold leading-relaxed">Don't share your password with anyone, even with customer service.</p>
                  </li>
                  <li className="flex items-start space-x-3">
                     <span className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center text-[8px] font-bold text-blue-400 mt-0.5">2</span>
                     <p className="text-[10px] text-gray-500 font-bold leading-relaxed">Use a mix of letters, numbers and special characters for a strong password.</p>
                  </li>
                  <li className="flex items-start space-x-3">
                     <span className="w-4 h-4 rounded-full bg-blue-500/10 flex items-center justify-center text-[8px] font-bold text-blue-400 mt-0.5">3</span>
                     <p className="text-[10px] text-gray-500 font-bold leading-relaxed">Regularly update your bank information to ensure smooth withdrawals.</p>
                  </li>
               </ul>
            </div>
          </div>
        )}

        {view === 'password' && (
          <div className="space-y-6 animate-in slide-in-from-right duration-300">
             <div className="space-y-4">
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">Old Password</label>
                 <input 
                   type="password" 
                   value={oldPass}
                   onChange={e => setOldPass(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="Enter old password"
                 />
               </div>
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">New Password</label>
                 <input 
                   type="password" 
                   value={newPass}
                   onChange={e => setNewPass(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="Enter new password"
                 />
               </div>
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">Confirm New Password</label>
                 <input 
                   type="password" 
                   value={confirmPass}
                   onChange={e => setConfirmPass(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="Confirm new password"
                 />
               </div>
             </div>
             <button 
               onClick={handleUpdatePassword}
               className="w-full bg-[#00ffd5] text-[#000521] py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl active:scale-95 transition-all"
             >
               Update Password
             </button>
          </div>
        )}

        {view === 'bank' && (
          <div className="space-y-6 animate-in slide-in-from-right duration-300">
             <div className="space-y-4">
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">Bank Name</label>
                 <input 
                   type="text" 
                   value={bankName}
                   onChange={e => setBankName(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="e.g. State Bank of India"
                 />
               </div>
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">Account Holder Name</label>
                 <input 
                   type="text" 
                   value={holderName}
                   onChange={e => setHolderName(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="Name on bank account"
                 />
               </div>
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">Account Number</label>
                 <input 
                   type="text" 
                   value={accountNumber}
                   onChange={e => setAccountNumber(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="Bank account number"
                 />
               </div>
               <div className="bg-[#000a3d] p-5 rounded-2xl border border-white/5">
                 <label className="block text-[10px] font-black text-gray-500 uppercase mb-2">IFSC Code</label>
                 <input 
                   type="text" 
                   value={ifscCode}
                   onChange={e => setIfscCode(e.target.value)}
                   className="w-full bg-transparent text-white font-black outline-none"
                   placeholder="11 digit IFSC code"
                 />
               </div>
             </div>
             <button 
               onClick={handleUpdateBank}
               className="w-full bg-[#00ffd5] text-[#000521] py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl active:scale-95 transition-all"
             >
               Save Bank Details
             </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
