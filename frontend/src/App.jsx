import { Activity } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-8 max-w-md w-full text-center">
        <div className="mx-auto mb-4 h-12 w-12 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center">
          <Activity className="h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Sweety</h1>
        <p className="mt-2 text-sm text-slate-600">
          Blood Glucose Tracker — Frontend scaffold is ready.
        </p>
      </div>
    </div>
  );
}

export default App;