import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, ArrowRight, ShieldAlert } from 'lucide-react';
import { switchTeam } from '../../lib/auth';
import { useAuth } from '../../lib/AuthContext';
import splashBg from '../../assets/ai_vision_splash.png';

export default function TeamSelectView() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If no user, send to login
  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  const handleSelectTeam = async (teamId: number) => {
    setLoading(true);
    setError(null);
    try {
      await switchTeam(teamId);
      await refreshUser();
      navigate('/scan');
    } catch (err: any) {
      setError(err.message || 'Failed to switch team.');
      setLoading(false);
    }
  };

  if (!user) return null;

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
      <div className="fixed inset-0 bg-gradient-to-b from-black/90 via-black/80 to-black z-10" />

      {/* Content Container */}
      <div className="relative z-20 flex flex-col min-h-screen items-center py-16 px-6">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-10 text-center">
          <div className="w-16 h-16 bg-[#00f0ff]/10 rounded-full flex items-center justify-center mb-4 border border-[#00f0ff]/30 shadow-[0_0_20px_rgba(0,240,255,0.2)]">
            <Users className="w-8 h-8 text-[#00f0ff]" />
          </div>
          <h1 className="font-orbitron text-2xl font-black tracking-[0.2em] bg-gradient-to-r from-[#00f0ff] to-[#00ff9d] bg-clip-text text-transparent uppercase text-center">
            SELECT TEAM
          </h1>
          <p className="font-rajdhani text-sm tracking-[0.1em] text-gray-400 mt-2 max-w-sm">
            Choose a workspace to continue. Your DPP scans and analytics will be linked to this team.
          </p>
        </div>

        {error && (
          <div className="mb-6 w-full max-w-md p-3 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-200 font-rajdhani">{error}</p>
          </div>
        )}

        {/* Team List */}
        <div className="w-full max-w-md flex flex-col gap-3">
          {user.teams.map((team) => (
            <button
              key={team.id}
              onClick={() => handleSelectTeam(team.id)}
              disabled={loading}
              className="group flex items-center justify-between p-4 bg-[#050505]/80 backdrop-blur border border-white/10 rounded-lg hover:border-[#00f0ff]/50 hover:bg-[#00f0ff]/5 transition-all text-left disabled:opacity-50"
            >
              <div className="flex flex-col">
                <span className="font-orbitron text-white tracking-wider group-hover:text-[#00f0ff] transition-colors">
                  {team.name}
                </span>
                <div className="flex gap-2 mt-1">
                  <span className="font-mono text-[10px] text-gray-500">ID: {team.id}</span>
                  {team.personal_team && (
                    <span className="font-mono text-[10px] text-[#00ff9d] bg-[#00ff9d]/10 px-1.5 rounded">PERSONAL</span>
                  )}
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-600 group-hover:text-[#00f0ff] transition-colors group-hover:translate-x-1" />
            </button>
          ))}

          {user.teams.length === 0 && (
            <div className="text-center p-8 bg-white/5 rounded-lg border border-white/10">
              <p className="text-gray-400 font-rajdhani">You don't belong to any teams yet.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
