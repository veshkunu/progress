import { CheckCircle2 } from 'lucide-react';

export default function Logo({ size = 'md', withText = true }) {
  const box = size === 'sm' ? 'h-8 w-8' : size === 'lg' ? 'h-12 w-12' : 'h-10 w-10';
  const icon = size === 'sm' ? 18 : size === 'lg' ? 26 : 22;
  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex ${box} items-center justify-center rounded-xl bg-primary text-white shadow-soft`}
      >
        <CheckCircle2 size={icon} />
      </div>
      {withText && (
        <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white">
          Revision<span className="text-primary"> 147</span>
        </span>
      )}
    </div>
  );
}
