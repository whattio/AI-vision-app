import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, UserPlus, User, AlertCircle } from 'lucide-react';
import { register } from '../../lib/auth';
import splashBg from '../../assets/ai_vision_splash.png';

export default function RegisterView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await register(name, email, password);
      // Success means they need to verify their email
      navigate('/verify', { state: { email } });
    } catch (err: any) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black flex flex-col overflow-y-auto custom-scrollbar">
      {/* Background Image */}
      <div 
        className="fixed inset-0 opacity-40 mix-blend-luminosity"
        style={{
          backgroundImage: `url(${splashBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      />
      
      {/* Gradients */}
      <div className="fixed inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />

      {/* Content Container */}
      <div className="relative z-20 flex flex-col min-h-screen items-center justify-center p-6 py-12">
        
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <img 
            src="/logo-whatt.png" 
            alt="whatt.io" 
            className="h-6 object-contain opacity-90 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] mb-4" 
          />
          <h1 className="font-orbitron text-2xl font-black tracking-[0.2em] bg-gradient-to-r from-[#00f0ff] to-[#00ff9d] bg-clip-text text-transparent uppercase text-center">
            CREATE ACCOUNT
          </h1>
          <p className="font-rajdhani text-sm tracking-[0.1em] text-gray-400 uppercase mt-1">
            Join the whatt.io ecosystem
          </p>
        </div>

        {/* Register Card */}
        <div className="w-full max-w-sm bg-[#050505]/80 backdrop-blur-md border border-[#00f0ff]/20 rounded-xl shadow-[0_0_50px_rgba(0,240,255,0.05)] p-6 sm:p-8">
          
          {error && (
            <div className="mb-6 p-3 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
              <p className="text-sm text-red-200 font-rajdhani">{error}</p>
            </div>
          )}

          <form onSubmit={handleRegister} className="flex flex-col gap-5">
            
            <div className="flex flex-col gap-1.5">
              <label className="font-orbitron text-[10px] text-[#00f0ff] uppercase tracking-widest pl-1">Full Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-gray-500" />
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/50 border border-gray-800 text-white rounded px-4 py-2.5 pl-10 focus:outline-none focus:border-[#00f0ff]/50 focus:ring-1 focus:ring-[#00f0ff]/50 font-rajdhani transition-all"
                  placeholder="Jane Doe"
                  required
                />
              </div>
            </div>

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
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex items-center justify-center gap-2 w-full bg-[#00f0ff]/10 hover:bg-[#00f0ff]/20 border border-[#00f0ff]/50 text-[#00f0ff] font-orbitron tracking-widest uppercase py-3 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_15px_rgba(0,240,255,0.1)]"
            >
              {loading ? (
                <span className="animate-pulse">Creating Account...</span>
              ) : (
                <>
                  <UserPlus className="w-4 h-4" />
                  Register
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-gray-800 text-center font-rajdhani">
            <p className="text-gray-400 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-[#00f0ff] hover:text-white transition-colors">
                Sign In
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
