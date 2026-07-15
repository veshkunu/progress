export default function SettingsSection({ title, description, children }) {
  return (
    <section className="card p-6">
      <div className="mb-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      {children}
    </section>
  );
}
