import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
      <h1 className="text-xl font-bold text-slate-900">
        Hello, {user?.name}
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Dashboard readings tracker will be built here in Phase 7.
      </p>
    </div>
  );
}