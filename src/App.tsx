import React, { useState } from 'react';
import { Dumbbell, Library, BarChart2, User, PlusCircle } from 'lucide-react';
import WorkoutLogger from './components/WorkoutLogger';
import ExerciseLibrary from './components/ExerciseLibrary';
import Analytics from './components/Analytics';
import Profile from './components/Profile';
import ErrorBoundary from './components/ErrorBoundary';
import { FirebaseProvider, useFirebase } from './context/FirebaseContext';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Tab = 'workout' | 'library' | 'analytics' | 'profile';

function AppContent() {
  const [activeTab, setActiveTab] = useState<Tab>('workout');
  const { user, loading } = useFirebase();

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Main Content Area */}
      <main className="pb-24 pt-4">
        {activeTab === 'workout' && <WorkoutLogger />}
        {activeTab === 'library' && <ExerciseLibrary />}
        {activeTab === 'analytics' && <Analytics />}
        {activeTab === 'profile' && <Profile />}
      </main>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-900 z-50 px-4 pb-safe">
        <div className="max-w-2xl mx-auto flex justify-around items-center h-20">
          <NavButton 
            active={activeTab === 'library'} 
            onClick={() => setActiveTab('library')}
            icon={<Library className="w-6 h-6" />}
            label="Library"
          />
          <NavButton 
            active={activeTab === 'workout'} 
            onClick={() => setActiveTab('workout')}
            icon={<Dumbbell className="w-6 h-6" />}
            label="Workout"
          />
          <NavButton 
            active={activeTab === 'analytics'} 
            onClick={() => setActiveTab('analytics')}
            icon={<BarChart2 className="w-6 h-6" />}
            label="Stats"
          />
          <NavButton 
            active={activeTab === 'profile'} 
            onClick={() => setActiveTab('profile')}
            icon={<User className="w-6 h-6" />}
            label="Profile"
          />
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FirebaseProvider>
        <AppContent />
      </FirebaseProvider>
    </ErrorBoundary>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center gap-1 transition-all duration-300 relative group",
        active ? "text-emerald-500" : "text-zinc-600 hover:text-zinc-400"
      )}
    >
      <div className={cn(
        "p-2 rounded-xl transition-all duration-300",
        active ? "bg-emerald-500/10" : "group-hover:bg-zinc-900"
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
      {active && (
        <div className="absolute -bottom-2 w-1 h-1 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
      )}
    </button>
  );
}
