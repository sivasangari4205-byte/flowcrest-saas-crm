import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)] text-center p-6">
      <div className="p-4 rounded-2xl bg-violet/10 text-violet mb-4">
        <Compass size={32} />
      </div>
      <h1 className="font-display text-3xl font-bold text-[var(--text-primary)] mb-2">404</h1>
      <p className="text-[var(--text-muted)] mb-6">This page doesn't exist in Flowcrest.</p>
      <Link to="/dashboard">
        <Button>Back to Dashboard</Button>
      </Link>
    </div>
  );
}
