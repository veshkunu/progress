import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CalendarClock, Flame, LineChart } from 'lucide-react';
import Logo from '@/components/common/Logo';

// Minimal landing placeholder. Full hero / features / screenshots land in a later pass.
export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/login" className="btn-ghost">
            Sign in
          </Link>
          <Link to="/register" className="btn-primary">
            Get started
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-20 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl"
        >
          Study once. <span className="text-primary">Remember forever.</span>
        </motion.h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-500 dark:text-slate-400">
          Revision 147 uses the proven 1-4-7 spaced-repetition rule to schedule your revisions
          automatically. Just study — we handle the “when to revise”.
        </p>
        <div className="mt-10 flex justify-center gap-3">
          <Link to="/register" className="btn-primary">
            Start free <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-ghost">
            I have an account
          </Link>
        </div>

        <div className="mt-20 grid gap-4 sm:grid-cols-3">
          {[
            { icon: CalendarClock, title: 'Auto-scheduling', text: '1-4-7 revisions created for you.' },
            { icon: Flame, title: 'Streaks', text: 'Stay consistent, build momentum.' },
            { icon: LineChart, title: 'Insights', text: 'Track progress and success rate.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="card p-6 text-left">
              <Icon className="mb-3 text-primary" size={24} />
              <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
              <p className="mt-1 text-sm text-slate-500">{text}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-10 text-center text-sm text-slate-400">
        © {new Date().getFullYear()} Revision 147. Spaced repetition, done right.
      </footer>
    </div>
  );
}
