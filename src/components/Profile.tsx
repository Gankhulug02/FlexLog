import React, { useState } from 'react';
import { User, Camera, Weight, Settings, LogOut, ChevronRight, LogIn } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { doc, updateDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';

export default function Profile() {
  const { user, userProfile, signIn, logout } = useFirebase();
  const [isEditingWeight, setIsEditingWeight] = useState(false);
  const [weightInput, setWeightInput] = useState(userProfile?.bodyWeight?.toString() || '185');

  const handleWeightUpdate = async () => {
    if (!user) return;
    const newWeight = Number(weightInput);
    if (isNaN(newWeight)) return;

    try {
      const userDocRef = doc(db, 'users', user.uid);
      await updateDoc(userDocRef, { bodyWeight: newWeight });
      setIsEditingWeight(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  if (!user) {
    return (
      <div className="p-4 max-w-2xl mx-auto text-center py-20">
        <div className="w-24 h-24 bg-zinc-900 border border-zinc-800 rounded-full mx-auto mb-6 flex items-center justify-center">
          <User className="w-12 h-12 text-zinc-700" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-100 mb-2">Guest Athlete</h1>
        <p className="text-zinc-500 mb-8">Sign in to sync your progress across devices.</p>
        <button 
          onClick={signIn}
          className="w-full bg-zinc-100 text-black py-4 rounded-2xl font-bold hover:bg-zinc-200 transition-all uppercase tracking-widest text-sm flex items-center justify-center gap-2"
        >
          <LogIn className="w-5 h-5" />
          Sign In with Google
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-8 pb-24">
      <div className="flex flex-col items-center py-8">
        <div className="relative group">
          <div className="w-24 h-24 bg-zinc-900 border border-zinc-800 rounded-full flex items-center justify-center overflow-hidden shadow-2xl">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            ) : (
              <User className="w-12 h-12 text-zinc-700" />
            )}
          </div>
          <button className="absolute bottom-0 right-0 bg-emerald-600 p-2 rounded-full border-2 border-black shadow-lg hover:bg-emerald-500 transition-colors">
            <Camera className="w-4 h-4 text-white" />
          </button>
        </div>
        <h2 className="mt-4 text-2xl font-bold text-zinc-100">{user.displayName || 'Athlete'}</h2>
        <p className="text-zinc-500 text-sm">Level {userProfile?.level || 1} • {userProfile?.workoutsCompleted || 0} Workouts Completed</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Body Weight Card */}
        <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <Weight className="w-6 h-6 text-blue-500" />
            </div>
            <div>
              <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Current Weight</div>
              {isEditingWeight ? (
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="number"
                    autoFocus
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    onBlur={handleWeightUpdate}
                    onKeyDown={(e) => e.key === 'Enter' && handleWeightUpdate()}
                    className="bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1 w-20 text-xl font-bold text-zinc-100 outline-none focus:ring-1 focus:ring-blue-500"
                  />
                  <span className="text-zinc-500 font-bold">lbs</span>
                </div>
              ) : (
                <div 
                  onClick={() => setIsEditingWeight(true)}
                  className="text-2xl font-black text-zinc-100 cursor-pointer hover:text-blue-400 transition-colors"
                >
                  {userProfile?.bodyWeight || '--'} <span className="text-sm font-normal text-zinc-500">lbs</span>
                </div>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">-2.4 lbs</div>
            <div className="text-[10px] text-zinc-600 uppercase tracking-widest">vs last week</div>
          </div>
        </div>

        {/* Action List */}
        <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl overflow-hidden">
          <ProfileAction icon={<Settings className="w-5 h-5" />} label="App Settings" />
          <ProfileAction icon={<Camera className="w-5 h-5" />} label="Progress Photos" />
          <ProfileAction 
            icon={<LogOut className="w-5 h-5 text-red-500" />} 
            label="Sign Out" 
            danger 
            onClick={logout}
          />
        </div>
      </div>

      <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl p-6 text-center">
        <h3 className="font-bold text-emerald-400 mb-2">FlexLog Pro</h3>
        <p className="text-sm text-emerald-400/70 mb-4">Unlock advanced analytics and unlimited exercise history.</p>
        <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2 rounded-xl font-bold text-sm transition-all">
          Upgrade Now
        </button>
      </div>
    </div>
  );
}

function ProfileAction({ icon, label, danger, onClick }: { icon: React.ReactNode; label: string; danger?: boolean; onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-zinc-800/50 transition-colors border-b border-zinc-800/50 last:border-0"
    >
      <div className="flex items-center gap-4">
        <div className="text-zinc-500">{icon}</div>
        <span className={danger ? "text-red-500 font-medium" : "text-zinc-300 font-medium"}>{label}</span>
      </div>
      <ChevronRight className="w-4 h-4 text-zinc-700" />
    </button>
  );
}
