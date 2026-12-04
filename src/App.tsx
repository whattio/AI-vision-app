import { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, Bookmark, LogOut, Key, ShieldCheck, Camera, Sparkles, HelpCircle } from 'lucide-react';
import InfoModal from './components/InfoModal';
import ApiKeyModal from './components/ApiKeyModal';
import LicenseModal from './components/LicenseModal';
import { AuthProvider, useAuth } from './lib/AuthContext';
import { useMyDPPs } from './lib/useMyDPPs';

// Views
import CaptureWizardView from './views/CaptureWizardView';
import ModelDetailsView from './views/ModelDetailsView';
import UnitDPPView from './views/UnitDPPView';
import MyDPPsView from './views/MyDPPsView';
import SplashView from './views/SplashView';
import LoginView from './views/auth/LoginView';
import RegisterView from './views/auth/RegisterView';
import VerifyEmailView from './views/auth/VerifyEmailView';
import TeamSelectView from './views/auth/TeamSelectView';

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { items } = useMyDPPs();
  const [infoOpen, setInfoOpen] = useState(false);
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [licenseOpen, setLicenseOpen] = useState(false);
  
  // Show back button everywhere except home page
  const showBack = location.pathname !== '/';
  const handleBack = () => {
    if (confirm('Are you sure you want to abandon this scanned unit?')) {
      navigate('/scan');
    }
  };

  if (location.pathname === '/') return null;

  return (
    <header className="fixed top-0 inset-x-0 h-14 bg-[#05070d]/90 backdrop-blur-md z-50 border-b border-[#00f0ff]/20 flex items-center justify-between px-3 sm:px-4 shadow-[0_0_20px_rgba(0,240,255,0.08)]">
      {/* Brand Identity */}
      <div className="flex items-center gap-2 sm:gap-3 cursor-pointer" onClick={showBack ? handleBack : () => navigate('/')}>
        {showBack ? (
          <div className="p-1 rounded-md bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 text-[#00f0ff] transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </div>
        ) : (
          <div className="relative">
            <img src="/qr-dpp-icon.png" alt="App Icon" className="w-7 h-7 object-contain rounded-lg drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]" />
            <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-[#00ff9d] animate-ping" />
          </div>
        )}
        
        <div className="w-[1px] h-6 bg-gray-800 hidden sm:block"></div>
        
        <div className="flex flex-col items-start justify-center">
          <div className="flex items-center gap-1.5">
            <span className="font-orbitron font-black text-xs sm:text-sm tracking-wider bg-gradient-to-r from-[#00f0ff] via-[#d946ef] to-[#00ff9d] bg-clip-text text-transparent uppercase">
              MY DPP WALLET
            </span>
            <span className="font-mono text-[8px] bg-gradient-to-r from-[#d946ef]/20 to-[#8b5cf6]/20 border border-[#d946ef]/40 text-[#f472b6] px-1.5 py-0.2 rounded-full font-bold hidden xs:inline">
              PRO
            </span>
          </div>
          <span className="font-rajdhani text-[9px] text-[#00f0ff] tracking-widest font-bold flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-[#00ff9d]" /> my.product-passports.eu
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="ml-auto flex items-center gap-2 sm:gap-2.5">
        {/* Quick Camera Scan button if not in scanner */}
        {location.pathname !== '/scan' && (
          <button
            onClick={() => navigate('/scan')}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#00f0ff]/20 to-[#00ff9d]/20 border border-[#00f0ff]/40 text-[#00f0ff] hover:bg-[#00f0ff] hover:text-black transition-all shadow-[0_0_12px_rgba(0,240,255,0.2)] font-orbitron text-[9px] font-bold tracking-wider"
            title="Scan Physical Carrier"
          >
            <Camera className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">SCAN</span>
          </button>
        )}

        {/* My Wallet / Saved DPPs Button */}
        <button
          onClick={() => navigate('/mydpps')}
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border transition-all ${
            location.pathname === '/mydpps'
              ? 'bg-gradient-to-r from-[#d946ef]/20 to-[#8b5cf6]/20 border-[#d946ef] text-[#f472b6] shadow-[0_0_15px_rgba(217,70,239,0.3)]'
              : 'bg-[#0a0d14] border-gray-800 text-gray-300 hover:border-[#d946ef]/50 hover:text-[#d946ef]'
          }`}
          title="My Collected Digital Product Passports (Local Phone Wallet)"
        >
          <Bookmark className="w-3.5 h-3.5 text-[#d946ef]" />
          <span className="font-orbitron text-[9px] tracking-widest uppercase hidden md:inline">WALLET</span>
          {items.length > 0 && (
            <span className="bg-[#d946ef] text-black font-bold font-mono text-[9px] px-1.5 py-0.2 rounded-full leading-tight">
              {items.length}
            </span>
          )}
        </button>

        {/* Gemini API Key BYOK */}
        <button
          onClick={() => setKeyModalOpen(true)}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg border transition-colors border-amber-400/30 bg-amber-400/5 text-amber-400 hover:bg-amber-400/10 hover:border-amber-400"
          title="Configure Gemini Vision API Key (BYOK)"
        >
          <Key className="w-3.5 h-3.5" />
          <span className="font-orbitron text-[9px] tracking-widest uppercase hidden lg:inline">KEY</span>
        </button>

        {/* Working AGPLv3 + Dual Commercial License Button */}
        <button
          onClick={() => setLicenseOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full border border-[#00ff9d]/40 bg-[#00ff9d]/10 text-[#00ff9d] hover:bg-[#00ff9d]/20 hover:border-[#00ff9d] transition-all shadow-[0_0_10px_rgba(0,255,157,0.2)] cursor-pointer"
          title="GNU AGPLv3 + Commercial Dual License (Asgaard Technology / whatt.io)"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#00ff9d]" />
          <span className="font-chakra text-[10px] font-bold tracking-wider">AGPLv3</span>
        </button>

        {/* Help & Legal Mission Modal */}
        <button
          onClick={() => setInfoOpen(true)}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-all border-[#00f0ff]/40 bg-[#00f0ff]/10 text-[#00f0ff] hover:bg-[#00f0ff]/20 hover:border-[#00f0ff] shadow-[0_0_10px_rgba(0,240,255,0.15)] cursor-pointer"
          title="How Mapping Works, Help & Legal Mission (EU ESPR & EN Standards)"
        >
          <HelpCircle className="w-3.5 h-3.5 text-[#00f0ff]" />
          <span className="font-orbitron text-[9px] font-bold tracking-wider uppercase hidden sm:inline">HELP</span>
        </button>

        {user && (
          <button
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="flex items-center gap-1 px-2 py-1.5 rounded-lg border border-red-500/30 bg-red-500/5 text-red-400 hover:bg-red-500/20 hover:border-red-500 transition-colors"
            title={`Logout ${user.name}`}
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <InfoModal isOpen={infoOpen} onClose={() => setInfoOpen(false)} />
      <ApiKeyModal isOpen={keyModalOpen} onClose={() => setKeyModalOpen(false)} />
      <LicenseModal isOpen={licenseOpen} onClose={() => setLicenseOpen(false)} />
    </header>
  );
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const location = useLocation();
  const isSplash = location.pathname === '/';
  
  return (
    <div className="min-h-screen bg-[#030509] text-white bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#00f0ff]/10 via-[#030509] to-[#030509]">
      <Header />
      <main className={`${isSplash ? '' : 'pt-14 pb-8'} min-h-screen flex flex-col`}>
        {children}
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<SplashView />} />
            <Route path="/login" element={<LoginView />} />
            <Route path="/register" element={<RegisterView />} />
            <Route path="/verify" element={<VerifyEmailView />} />
            <Route path="/team-select" element={<TeamSelectView />} />
            <Route path="/scan" element={<CaptureWizardView />} />
            <Route path="/model" element={<ModelDetailsView />} />
            <Route path="/SN/:serialnumber" element={<UnitDPPView />} />
            <Route path="/mydpps" element={<MyDPPsView />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
