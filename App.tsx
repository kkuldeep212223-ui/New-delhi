
import React, { useState, useEffect, createContext, useContext } from 'react';
import * as ReactRouterDOM from 'react-router-dom';
const { HashRouter, Routes, Route, Navigate, useLocation } = ReactRouterDOM;
const Router = HashRouter;

import { db } from './firebase';
import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  query,
  limit,
  orderBy
} from 'firebase/firestore';

import { 
  User, 
  GameMode, 
  Bet, 
  GameResult, 
  DepositRequest, 
  WithdrawalRequest,
  GiftCode
} from './types';
import { ADMIN_CONFIG, ASSETS, APP_NAME } from './constants';
import LoginPage from './components/LoginPage';
import RegisterPage from './components/RegisterPage';
import Dashboard from './components/Dashboard';
import WingoGame from './components/WingoGame';
import Wallet from './components/Wallet';
import Profile from './components/Profile';
import ActivityPage from './components/ActivityPage';
import PromotionPage from './components/PromotionPage';
import VIPSection from './components/VIPSection';
import AdminPanel from './components/AdminPanel';
import Records from './components/Records';
import GiftCodePage from './components/GiftCodePage';
import NotificationPage from './components/NotificationPage';
import FeedbackPage from './components/FeedbackPage';
import WheelSpin from './components/WheelSpin';
import SettingsPage from './components/SettingsPage';
import FloatingService from './components/FloatingService';

interface GameContextType {
  currentUser: User | null;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  bets: Bet[];
  setBets: React.Dispatch<React.SetStateAction<Bet[]>>;
  deposits: DepositRequest[];
  setDeposits: React.Dispatch<React.SetStateAction<DepositRequest[]>>;
  withdrawals: WithdrawalRequest[];
  setWithdrawals: React.Dispatch<React.SetStateAction<WithdrawalRequest[]>>;
  giftCodes: GiftCode[];
  setGiftCodes: React.Dispatch<React.SetStateAction<GiftCode[]>>;
  gameHistory: Record<GameMode, GameResult[]>;
  setGameHistory: React.Dispatch<React.SetStateAction<Record<GameMode, GameResult[]>>>;
  isAdminAuthenticated: boolean;
  setIsAdminAuthenticated: React.Dispatch<React.SetStateAction<boolean>>;
  loading: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within a GameProvider");
  return context;
};

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  return (
    <div key={location.pathname} className="page-transition">
      {children}
    </div>
  );
};

const App: React.FC = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [loading, setLoading] = useState(true);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);

  const [users, setUsers] = useState<User[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [bets, setBets] = useState<Bet[]>([]);
  const [deposits, setDeposits] = useState<DepositRequest[]>([]);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [giftCodes, setGiftCodes] = useState<GiftCode[]>([]);
  const [gameHistory, setGameHistory] = useState<Record<GameMode, GameResult[]>>({
    [GameMode.WINGO_30S]: [],
    [GameMode.WINGO_1]: [],
    [GameMode.WINGO_3]: [],
    [GameMode.WINGO_5]: [],
    [GameMode.WINGO_10]: []
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const userSnap = await getDocs(collection(db, "users"));
        const userList = userSnap.docs.map(d => d.data() as User);
        setUsers(userList);

        const savedId = localStorage.getItem('wingo_user_id');
        if (savedId) {
          const loggedInUser = userList.find(u => u.id === savedId);
          if (loggedInUser) setCurrentUser(loggedInUser);
        }

        const betsSnap = await getDocs(query(collection(db, "bets"), orderBy("timestamp", "desc"), limit(50)));
        setBets(betsSnap.docs.map(d => d.data() as Bet));

        const depSnap = await getDocs(collection(db, "deposits"));
        setDeposits(depSnap.docs.map(d => d.data() as DepositRequest));

        const witSnap = await getDocs(collection(db, "withdrawals"));
        setWithdrawals(witSnap.docs.map(d => d.data() as WithdrawalRequest));

        const giftSnap = await getDocs(collection(db, "giftCodes"));
        setGiftCodes(giftSnap.docs.map(d => d.data() as GiftCode));

        setLoading(false);
      } catch (err) {
        console.error("Error fetching Firebase data:", err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('wingo_user_id', currentUser.id);
      const userRef = doc(db, "users", currentUser.id);
      setDoc(userRef, currentUser, { merge: true });
    }
  }, [currentUser]);

  const syncToFirebase = async (collectionName: string, data: any[]) => {
    data.forEach(item => {
      if (item.id || item.code) {
        const id = item.id || item.code;
        setDoc(doc(db, collectionName, id), item, { merge: true });
      }
    });
  };

  useEffect(() => { if (!loading) syncToFirebase("bets", bets); }, [bets, loading]);
  useEffect(() => { if (!loading) syncToFirebase("deposits", deposits); }, [deposits, loading]);
  useEffect(() => { if (!loading) syncToFirebase("withdrawals", withdrawals); }, [withdrawals, loading]);
  useEffect(() => { if (!loading) syncToFirebase("giftCodes", giftCodes); }, [giftCodes, loading]);

  useEffect(() => {
    const splashTimer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(splashTimer);
  }, []);

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-[#000521] flex items-center justify-center z-[1000] overflow-hidden">
        <img 
          src="https://iili.io/fg0wD12.png" 
          alt="Splash" 
          className="w-full h-full object-cover" 
          onError={(e) => { (e.target as HTMLImageElement).src = ASSETS.LOGO_IMG; }} 
        />
      </div>
    );
  }

  return (
    <GameContext.Provider value={{
      currentUser, setCurrentUser,
      users, setUsers,
      bets, setBets,
      deposits, setDeposits,
      withdrawals, setWithdrawals,
      giftCodes, setGiftCodes,
      gameHistory, setGameHistory,
      isAdminAuthenticated, setIsAdminAuthenticated,
      loading
    }}>
      <Router>
        <div className="min-h-screen bg-[#000521] max-w-md mx-auto relative shadow-2xl border-x border-white/5">
          <FloatingService />
          {loading ? (
             <div className="flex flex-col items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-[#00ffd5] border-t-transparent rounded-full animate-spin mb-4"></div>
                <p className="text-[10px] font-black uppercase tracking-widest text-teal-400">Connecting to Server...</p>
             </div>
          ) : (
            <Routes>
              <Route path="/login" element={<PageWrapper><LoginPage /></PageWrapper>} />
              <Route path="/register" element={<PageWrapper><RegisterPage /></PageWrapper>} />
              <Route path="/" element={currentUser ? <PageWrapper><Dashboard /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/game/:mode" element={currentUser ? <PageWrapper><WingoGame /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/wallet" element={currentUser ? <PageWrapper><Wallet /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/profile" element={currentUser ? <PageWrapper><Profile /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/activity" element={currentUser ? <PageWrapper><ActivityPage /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/promotion" element={currentUser ? <PageWrapper><PromotionPage /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/vip" element={currentUser ? <PageWrapper><VIPSection /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/records" element={currentUser ? <PageWrapper><Records /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/gift-code" element={currentUser ? <PageWrapper><GiftCodePage /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/notifications" element={currentUser ? <PageWrapper><NotificationPage /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/feedback" element={currentUser ? <PageWrapper><FeedbackPage /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/wheel-spin" element={currentUser ? <PageWrapper><WheelSpin /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/settings" element={currentUser ? <PageWrapper><SettingsPage /></PageWrapper> : <Navigate to="/login" />} />
              <Route path="/admin" element={isAdminAuthenticated ? <PageWrapper><AdminPanel /></PageWrapper> : <Navigate to="/" />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          )}
        </div>
      </Router>
    </GameContext.Provider>
  );
};

export default App;
