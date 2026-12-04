import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Mail, ArrowRight, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { resendVerification } from '../../lib/auth';
import splashBg from '../../assets/ai_vision_splash.png';

export default function VerifyEmailView() {
  const location = useLocation();
  const navigate = useNavigate();
  const email = location.state?.email || '';

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleResend = async () => {
    if (!email) return;
    setLoading(true);
    setMessage(null);
    try {
      await resendVerification(email);
      setMessage({ text: 'Verification link resent. Please check your inbox.', type: 'success' });
    } catch (err: any) {
      setMessage({ text: err.message || 'Failed to resend link.', type: 'error' });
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
      <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/60 to-black z-10" />

      {/* Content Container */}
      <div className="relative z-20 flex flex-col h-full items-center justify-center p-6">
        
        {/* Verification Card */}
        <div className="w-full max-w-sm bg-[#050505]/80 backdrop-blur-md border border-[#00f0ff]/20 rounded-xl shadow-[0_0_50px_rgba(0,240,255,0.05)] p-6 sm:p-8 flex flex-col items-center text-center">
          
          <div className="w-16 h-16 bg-[#00f0ff]/10 rounded-full flex items-center justify-center mb-6 border border-[#00f0ff]/30 shadow-[0_0_20px_rgba(0,240,255,0.2)]">
            <Mail className="w-8 h-8 text-[#00f0ff]" />
          </div>

          <h2 className="font-orbitron text-xl text-white tracking-widest uppercase mb-2">
            Check your email
          </h2>
          
          <p className="font-rajdhani text-gray-400 mb-8 leading-relaxed">
            We've sent a verification link to<br/>
            <strong className="text-white font-mono mt-1 block">{email || 'your email address'}</strong>
            <br/>
            Please click the link to verify your account before logging in.
          </p>

          {message && (
            <div className={`mb-6 p-3 rounded flex items-start gap-2 text-left w-full border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/50 text-green-200' : 'bg-red-500/10 border-red-500/50 text-red-200'}`}>
              {message.type === 'success' ? <CheckCircle className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
              <p className="text-xs font-rajdhani">{message.text}</p>
            </div>
          )}

          <div className="flex flex-col gap-3 w-full">
            <button
              onClick={() => navigate('/login')}
              className="flex items-center justify-center gap-2 w-full bg-[#00f0ff] hover:bg-white text-black font-orbitron tracking-widest uppercase py-3 rounded transition-all shadow-[0_0_15px_rgba(0,240,255,0.3)]"
            >
              I've verified, retry Login
              <ArrowRight className="w-4 h-4" />
            </button>
            
            {email && (
              <button
                onClick={handleResend}
                disabled={loading}
                className="flex items-center justify-center gap-2 w-full bg-transparent hover:bg-white/5 border border-white/10 text-gray-300 font-orbitron text-xs tracking-widest uppercase py-3 rounded transition-all disabled:opacity-50"
              >
                {loading ? 'Sending...' : 'Resend Link'}
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              </button>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
