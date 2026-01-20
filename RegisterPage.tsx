
import React, { useState } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { useNavigate, Link } = ReactRouterDOM;

import { useGame } from '../App';
import { ASSETS, APP_NAME } from '../constants';
import { User } from '../types';
import { db } from '../firebase';
import { doc, setDoc, getDocs, collection, query, where } from 'firebase/firestore';

const RegisterPage: React.FC = () => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setCurrentUser, users, setUsers } = useGame();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const cleanMobile = mobile.trim();
    
    if (cleanMobile.length < 10) {
      setError("Enter a valid 10-digit mobile number");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match!");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    
    setLoading(true);

    try {
      // Check Firestore for existing user
      const q = query(collection(db, "users"), where("mobile", "==", cleanMobile));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        setError("Account already exists");
        setLoading(false);
        return;
      }

      const userId = `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      const personalReferral = Math.floor(1000000000 + Math.random() * 9000000000).toString();

      const newUser: User = {
        id: userId,
        mobile: cleanMobile,
        password: password.trim(),
        invitationCode: personalReferral,
        balance: 0,
        totalDeposit: 0,
        totalBet: 0,
        vipExp: 0,
        vipLevel: 0,
        avatar: ASSETS.AVATARS[Math.floor(Math.random() * ASSETS.AVATARS.length)],
        isBanned: false,
        isAdmin: false,
        referrals: [],
        registeredAt: Date.now(),
        remainingWithdrawals: 2,
        claimedLevelRewards: [],
        claimedDepositBonuses: [],
        vipHistory: [],
        totalSpinsUsed: 0,
        spinHistory: [],
        giftHistory: [],
        commissions: []
      };

      // Handle Invite Logic
      if (inviteCode) {
        const invQ = query(collection(db, "users"), where("invitationCode", "==", inviteCode.trim()));
        const invSnap = await getDocs(invQ);
        if (!invSnap.empty) {
          const inviter = invSnap.docs[0].data() as User;
          inviter.referrals = [...(inviter.referrals || []), userId];
          await setDoc(doc(db, "users", inviter.id), inviter, { merge: true });
        }
      }

      // Save to Firebase
      await setDoc(doc(db, "users", userId), newUser);
      
      // Update state
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      localStorage.setItem('wingo_user_id', userId);

      setTimeout(() => {
        alert("Registration successful! Welcome to " + APP_NAME);
        setLoading(false);
        navigate('/', { replace: true });
      }, 500);
    } catch (err) {
      console.error("Registration error:", err);
      setError("Registration failed. Network error.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#000521] p-8 text-white relative pb-20">
      <div className="flex flex-col items-center mb-10 mt-8">
        <img src={ASSETS.LOGO_IMG} alt="Logo" className="w-20 h-20 mb-6 object-contain float-animation" />
        <h1 className="text-2xl font-black uppercase tracking-tighter text-[#00ffd5]">{APP_NAME} REGISTER</h1>
        <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-widest font-black">Join our community</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/40 rounded-2xl text-red-500 text-xs font-bold text-center animate-in slide-in-from-top duration-300 uppercase tracking-widest">
          {error}
        </div>
      )}

      <form onSubmit={handleRegister} className="space-y-6">
        <div className="border-b border-white/10 focus-within:border-[#00ffd5] pb-3 transition-all">
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Mobile Number</label>
          <input type="tel" value={mobile} onChange={(e) => setMobile(e.target.value)} className="w-full bg-transparent text-lg font-black outline-none placeholder:text-gray-800 text-white" placeholder="Enter mobile number" required />
        </div>
        <div className="border-b border-white/10 focus-within:border-[#00ffd5] pb-3 transition-all">
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Set Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-transparent text-lg font-black outline-none placeholder:text-gray-800 text-white" placeholder="At least 6 characters" required />
        </div>
        <div className="border-b border-white/10 focus-within:border-[#00ffd5] pb-3 transition-all">
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Confirm Password</label>
          <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-transparent text-lg font-black outline-none placeholder:text-gray-800 text-white" placeholder="Repeat password" required />
        </div>
        <div className="border-b border-white/10 focus-within:border-[#00ffd5] pb-3 transition-all">
          <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Invite Code (Optional)</label>
          <input type="text" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} className="w-full bg-transparent text-lg font-black outline-none placeholder:text-gray-800 text-white" placeholder="Numerical Code" />
        </div>
        <button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-[#00ffd5] to-[#4facfe] text-[#000521] py-5 rounded-[2rem] text-sm font-black uppercase tracking-widest shadow-xl shadow-[#00ffd5]/20 active:scale-95 transition-all mt-6">
          {loading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
      <div className="mt-8 text-center"><Link to="/login" className="text-[#00ffd5] text-xs font-black uppercase tracking-widest border border-[#00ffd5]/20 px-6 py-3 rounded-full bg-[#00ffd5]/5 inline-block">Already have an account? Login</Link></div>
    </div>
  );
};

export default RegisterPage;
