import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import { login } from '../../lib/auth';
import { useAuth } from '../../lib/AuthContext';
import splashBg from '../../assets/ai_vision_splash.png';

export default function LoginView() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      const user = await refreshUser();
      if (user) {
        if (!user.current_team_id && user.teams.length > 0) {
          navigate('/team-select');
        } else {
          navigate('/scan');
        }
      }
    } catch (err: any) {
      if (err.message?.toLowerCase().includes('not verified')) {
        // Pass email in state to the verify screen so they can resend
        navigate('/verify', { state: { email } });
      } else {
        setError(err.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 opacity-40 mix-blend-luminosity"
        style={{
          backgroundImage: `url(${splashBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />

      {/* Content Container */}
      <div className="relative z-20 flex flex-col h-full items-center justify-center p-6 sm:p-10">
        
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 border border-[#00f0ff]/30 backdrop-blur-md mb-3">
            <span className="w-2 h-2 rounded-full bg-[#00ff9d] animate-pulse"></span>
            <span className="font-orbitron text-[10px] text-[#00f0ff] tracking-widest uppercase">
              my.product-passports.eu
            </span>
          </div>
          <h1 className="font-orbitron text-2xl font-black tracking-[0.2em] bg-gradient-to-r from-[#00f0ff] via-[#d946ef] to-[#00ff9d] bg-clip-text text-transparent uppercase text-center">
            MY PRODUCT PASSPORTS
          </h1>
          <p className="font-rajdhani text-xs tracking-[0.1em] text-gray-400 uppercase mt-1">
            Optional Team Account Sign In
          </p>
        </div>

        {/* Login Card */}
        <div className="w-full max-w-sm bg-[#050505]/80 backdrop-blur-md border border-[#00f0ff]/20 rounded-xl shadow-[0_0_50px_rgba(0,240,255,0.05)] p-6 sm:p-8">
          
          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-200 font-rajdhani">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            
            <div className="flex flex-col gap-1.5">
              <label className="font-orbitron text-[10px] text-[#00f0ff] uppercase tracking-widest pl-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/50 border border-gray-800 text-white rounded px-4 py-2.5 pl-10 focus:outline-none focus:border-[#00f0ff]/50 focus:ring-1 focus:ring-[#00f0ff]/50 font-rajdhani transition-all"
                  placeholder="name@company.com"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-orbitron text-[10px] text-[#00f0ff] uppercase tracking-widest pl-1">Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/50 border border-gray-800 text-white rounded px-4 py-2.5 pl-10 focus:outline-none focus:border-[#00f0ff]/50 focus:ring-1 focus:ring-[#00f0ff]/50 font-rajdhani transition-all"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex items-center justify-center gap-2 w-full bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 border border-[#00f0ff]/50 text-[#00f0ff] font-orbitron tracking-widest uppercase py-3 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,240,255,0.1)]"
            >
              {loading ? (
                <span className="animate-pulse">Authenticating...</span>
              ) : (
                <>
                  <LogIn className="w-4 h-4" />
                  Sign In
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate('/scan')}
              className="flex items-center justify-center gap-2 w-full bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-orbitron tracking-widest uppercase py-3 rounded text-xs transition-all"
            >
              Continue as Guest (No Login Required)
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-800 text-center font-rajdhani">
            <p className="text-gray-400 text-sm">
              Don't have a team account?{' '}
              <Link to="/register" className="text-[#00f0ff] hover:text-white transition-colors">
                Create Account
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
