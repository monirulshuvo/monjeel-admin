export default function StatCard({ title, value, change, isPositive, icon: Icon }) {
  return (
    <div className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md hover:shadow-slate-100">
      <div className="flex items-center justify-between">
        <span className="text-xs sm:text-sm font-medium text-slate-500">{title}</span>
        <div className="rounded-xl bg-indigo-50/50 p-2.5 text-indigo-600 transition-colors group-hover:bg-indigo-600 group-hover:text-white">
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-4">
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
          <span className={`inline-flex items-center rounded-lg px-1.5 py-0.5 font-semibold ${
            isPositive ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
          }`}>
            {change}
          </span>
          <span className="text-slate-400">vs last month</span>
        </div>
      </div>
    </div>
  );
}