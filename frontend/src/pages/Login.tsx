import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ChevronRight, Sparkles, Users, GitBranch, Ticket, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Role } from '../types';

const DEMO_ACCOUNTS = [
  { role: 'super_admin' as Role, label: 'Super Admin', email: 'superadmin@flowcrest.com', password: 'SuperAdmin@123' },
  { role: 'admin' as Role, label: 'Admin', email: 'admin@flowcrest.com', password: 'Admin@123' },
  { role: 'sales' as Role, label: 'Sales Executive', email: 'sales@flowcrest.com', password: 'Sales@123' },
  { role: 'support' as Role, label: 'Support Executive', email: 'support@flowcrest.com', password: 'Support@123' },
];

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('admin');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showDemo, setShowDemo] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login({ email, password, role });
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const fillDemo = (acc: typeof DEMO_ACCOUNTS[number]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setRole(acc.role);
  };

  return (
    <div className="min-h-screen flex bg-[var(--bg)]">
      {/* Left: brand / illustration panel */}
      <div className="hidden lg:flex lg:w-[52%] relative overflow-hidden bg-ink-950">
        {/* ambient drifting glow blobs - signature element */}
        <div className="absolute -top-24 -left-20 w-[420px] h-[420px] rounded-full bg-violet/30 blur-[100px] animate-drift" />
        <div className="absolute bottom-0 right-0 w-[380px] h-[380px] rounded-full bg-pink/25 blur-[100px] animate-drift-slow" />
        <div className="absolute top-1/3 right-10 w-[260px] h-[260px] rounded-full bg-cyan/20 blur-[90px] animate-drift" />

        {/* decorative dot grid */}
        <div
          className="absolute top-10 right-10 w-32 h-32 opacity-30"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1.5px)',
            backgroundSize: '12px 12px',
          }}
        />

        <div className="relative z-10 flex flex-col justify-between p-12 w-full">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-neon-gradient flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-white text-lg">Flowcrest</span>
          </div>

          <div>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.5 }}
              className="text-xs uppercase tracking-[0.2em] text-mist-400 mb-4"
            >
              What it does
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="font-display font-extrabold text-5xl leading-[1.05] text-white"
            >
              SALES &amp;
              <br />
              <span className="text-gradient">SUPPORT, UNIFIED</span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="text-mist-400 mt-5 max-w-md leading-relaxed"
            >
              Track every customer, move deals through your pipeline, and resolve
              tickets — one workspace for Admins, Sales and Support teams.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex flex-wrap gap-3 mt-8"
            >
              {[
                { icon: Users, label: 'Customer Management' },
                { icon: GitBranch, label: 'Deal Pipeline' },
                { icon: Ticket, label: 'Support Tickets' },
              ].map((f) => (
                <div
                  key={f.label}
                  className="flex items-center gap-2 px-3.5 py-2 rounded-full border border-white/10 bg-white/5 text-sm text-mist-300"
                >
                  <f.icon size={14} className="text-violet" />
                  {f.label}
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="rim-glow is-active flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4 max-w-sm"
          >
            <div className="w-12 h-12 rounded-xl bg-neon-gradient-soft flex items-center justify-center text-2xl">
              📈
            </div>
            <div>
              <p className="text-white font-medium text-sm">Revenue this month</p>
              <p className="text-mist-400 text-xs mt-0.5">Live from your pipeline's won deals</p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Right: login form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-9 h-9 rounded-xl bg-neon-gradient flex items-center justify-center">
              <Sparkles size={18} className="text-white" />
            </div>
            <span className="font-display font-bold text-[var(--text-primary)] text-lg">
              Flowcrest
            </span>
          </div>

          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            Welcome back
          </h2>
          <p className="text-[var(--text-muted)] text-sm mt-1.5 mb-7">
            Sign in to your Flowcrest workspace
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              placeholder="you@flowcrest.com"
              icon={<Mail size={16} />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              icon={<Lock size={16} />}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <Select label="Role" value={role} onChange={(e) => setRole(e.target.value as Role)}>
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="sales">Sales Executive</option>
              <option value="support">Support Executive</option>
            </Select>

            {error && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-sm text-danger bg-danger/10 border border-danger/30 rounded-xl px-3.5 py-2.5"
              >
                {error}
              </motion.p>
            )}

            <Button type="submit" className="w-full" size="lg" isLoading={isLoading} icon={<ChevronRight size={16} />}>
              Login
            </Button>
          </form>

          <div className="mt-6">
            <button
              type="button"
              onClick={() => setShowDemo((s) => !s)}
              className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-violet transition-colors"
            >
              <Info size={13} />
              {showDemo ? 'Hide demo credentials' : 'Show demo credentials'}
            </button>
            {showDemo && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 space-y-2"
              >
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.role}
                    type="button"
                    onClick={() => fillDemo(acc)}
                    className="w-full flex items-center justify-between text-left px-3.5 py-2.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] hover:border-violet/40 transition-colors"
                  >
                    <div>
                      <p className="text-xs font-medium text-[var(--text-primary)]">{acc.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)] font-mono">{acc.email}</p>
                    </div>
                    <ChevronRight size={14} className="text-[var(--text-muted)]" />
                  </button>
                ))}
                <p className="text-[11px] text-[var(--text-muted)] pt-1">
                  Run <code className="font-mono">npm run seed</code> in the backend folder first to create these accounts.
                </p>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
