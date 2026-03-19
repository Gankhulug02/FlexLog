import React, { useState, useEffect } from 'react';
import { Plus, Check, Trash2, Timer, Calculator, ChevronRight, History, Sparkles, X, LogIn, Dumbbell } from 'lucide-react';
import { EXERCISES } from '../constants';
import { Exercise, WorkoutSet, Workout } from '../types';
import RestTimer from './RestTimer';
import PlateCalculator from './PlateCalculator';
import { getProgressiveOverloadInsight } from '../services/aiService';
import { useFirebase } from '../context/FirebaseContext';
import { collection, doc, setDoc, updateDoc, increment, serverTimestamp, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ActiveExercise {
  exercise: Exercise;
  sets: WorkoutSet[];
  insight?: string;
}

export default function WorkoutLogger() {
  const { user, signIn } = useFirebase();
  const [activeExercises, setActiveExercises] = useState<ActiveExercise[]>([]);
  const [currentWorkoutId, setCurrentWorkoutId] = useState<string | null>(null);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showRestTimer, setShowRestTimer] = useState(false);
  const [restDuration, setRestDuration] = useState(90);
  const [isFinishing, setIsFinishing] = useState(false);

  // Initialize a workout session if not exists
  const ensureWorkout = async () => {
    if (!user || currentWorkoutId) return currentWorkoutId;
    
    try {
      const workoutRef = doc(collection(db, 'workouts'));
      const newWorkout: Workout = {
        id: workoutRef.id,
        userId: user.uid,
        date: new Date().toISOString(),
        name: `Workout ${new Date().toLocaleDateString()}`,
        status: 'active'
      };
      await setDoc(workoutRef, {
        ...newWorkout,
        date: serverTimestamp()
      });
      setCurrentWorkoutId(workoutRef.id);
      return workoutRef.id;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'workouts');
      return null;
    }
  };

  const addExercise = async (exercise: Exercise) => {
    if (!user) {
      signIn();
      return;
    }

    const workoutId = await ensureWorkout();
    if (!workoutId) return;

    // Mock previous sets for AI insight (in a real app, fetch from Firestore)
    const mockPreviousSets: WorkoutSet[] = [
      { id: '1', workoutId: 'prev', exerciseId: exercise.id, reps: 8, weight: 100, completed: true, timestamp: Date.now() - 86400000 * 7 }
    ];

    const insight = await getProgressiveOverloadInsight(exercise, mockPreviousSets);

    const newSet: WorkoutSet = {
      id: Math.random().toString(36).substr(2, 9),
      workoutId: workoutId,
      exerciseId: exercise.id,
      reps: 0,
      weight: 0,
      completed: false,
      timestamp: Date.now()
    };

    setActiveExercises([...activeExercises, {
      exercise,
      insight,
      sets: [newSet]
    }]);
    setShowExercisePicker(false);
  };

  const addSet = (exerciseIndex: number) => {
    if (!currentWorkoutId) return;
    const lastSet = activeExercises[exerciseIndex].sets[activeExercises[exerciseIndex].sets.length - 1];
    const newSet: WorkoutSet = {
      id: Math.random().toString(36).substr(2, 9),
      workoutId: currentWorkoutId,
      exerciseId: activeExercises[exerciseIndex].exercise.id,
      reps: lastSet.reps,
      weight: lastSet.weight,
      completed: false,
      timestamp: Date.now()
    };

    const newExercises = [...activeExercises];
    newExercises[exerciseIndex].sets.push(newSet);
    setActiveExercises(newExercises);
  };

  const updateSet = async (exerciseIndex: number, setIndex: number, updates: Partial<WorkoutSet>) => {
    if (!currentWorkoutId) return;
    
    const newExercises = [...activeExercises];
    const set = {
      ...newExercises[exerciseIndex].sets[setIndex],
      ...updates
    };
    newExercises[exerciseIndex].sets[setIndex] = set;
    setActiveExercises(newExercises);

    // Persist to Firestore if completed or significant change
    try {
      const setRef = doc(db, 'workouts', currentWorkoutId, 'sets', set.id);
      await setDoc(setRef, set);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `workouts/${currentWorkoutId}/sets/${set.id}`);
    }

    if (updates.completed) {
      setShowRestTimer(true);
    }
  };

  const finishWorkout = async () => {
    if (!user || !currentWorkoutId) return;
    setIsFinishing(true);
    try {
      const workoutRef = doc(db, 'workouts', currentWorkoutId);
      await updateDoc(workoutRef, { status: 'completed' });
      
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { workoutsCompleted: increment(1) });
      
      setActiveExercises([]);
      setCurrentWorkoutId(null);
      alert("Workout saved! Great job.");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `workouts/${currentWorkoutId}`);
    } finally {
      setIsFinishing(false);
    }
  };

  if (!user) {
    return (
      <div className="p-4 max-w-2xl mx-auto text-center py-20">
        <div className="w-24 h-24 bg-zinc-900 border border-zinc-800 rounded-full mx-auto mb-6 flex items-center justify-center">
          <Dumbbell className="w-12 h-12 text-zinc-700" />
        </div>
        <h1 className="text-2xl font-bold text-zinc-100 mb-2">Ready to Train?</h1>
        <p className="text-zinc-500 mb-8">Sign in to start logging your workouts and track your progress.</p>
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
    <div className="p-4 max-w-2xl mx-auto pb-32">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-zinc-100">Live Workout</h1>
          <p className="text-zinc-500 text-sm mt-1">Keep pushing your limits.</p>
        </div>
        <button className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-4 py-2 rounded-xl text-sm font-medium hover:text-zinc-100 transition-colors flex items-center gap-2">
          <History className="w-4 h-4" />
          History
        </button>
      </div>

      <div className="space-y-8">
        {activeExercises.map((active, exIdx) => (
          <div key={active.exercise.id} className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl overflow-hidden shadow-xl">
            <div className="p-4 bg-zinc-900/60 border-b border-zinc-800/50 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-zinc-100 text-lg">{active.exercise.name}</h3>
                <span className="text-xs font-medium text-emerald-500 uppercase tracking-widest">
                  {active.exercise.muscleGroup}
                </span>
              </div>
              <button
                onClick={() => addSet(exIdx)}
                className="text-emerald-500 hover:text-emerald-400 p-2 transition-colors"
                title="Add Set"
              >
                <Plus className="w-6 h-6" />
              </button>
            </div>

            {active.insight && (
              <div className="px-4 py-3 bg-emerald-500/5 border-b border-zinc-800/50 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-400/80 italic leading-relaxed">
                  {active.insight}
                </p>
              </div>
            )}

            <div className="p-4">
              <div className="grid grid-cols-12 gap-2 mb-4 text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-2">
                <div className="col-span-1 text-center">Set</div>
                <div className="col-span-4 text-center">Weight (lbs)</div>
                <div className="col-span-3 text-center">Reps</div>
                <div className="col-span-2 text-center">RPE</div>
                <div className="col-span-2 text-center">Done</div>
              </div>

              <div className="space-y-3">
                {active.sets.map((set, setIdx) => (
                  <div
                    key={set.id}
                    className={cn(
                      "grid grid-cols-12 gap-2 items-center p-2 rounded-xl transition-all duration-300",
                      set.completed ? "bg-emerald-500/5 border border-emerald-500/20" : "bg-zinc-950/50 border border-zinc-800/50"
                    )}
                  >
                    <div className="col-span-1 text-center font-bold text-zinc-500 text-sm">
                      {setIdx + 1}
                    </div>
                    <div className="col-span-4">
                      <input
                        type="number"
                        value={set.weight || ''}
                        placeholder="0"
                        onChange={(e) => updateSet(exIdx, setIdx, { weight: Number(e.target.value) })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-2 text-center text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      />
                    </div>
                    <div className="col-span-3">
                      <input
                        type="number"
                        value={set.reps || ''}
                        placeholder="0"
                        onChange={(e) => updateSet(exIdx, setIdx, { reps: Number(e.target.value) })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-2 text-center text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      />
                    </div>
                    <div className="col-span-2">
                      <input
                        type="number"
                        value={set.rpe || ''}
                        placeholder="-"
                        min="1"
                        max="10"
                        onChange={(e) => updateSet(exIdx, setIdx, { rpe: Number(e.target.value) })}
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg py-2 px-2 text-center text-zinc-100 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                      />
                    </div>
                    <div className="col-span-2 flex justify-center">
                      <button
                        onClick={() => updateSet(exIdx, setIdx, { completed: !set.completed })}
                        className={cn(
                          "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                          set.completed ? "bg-emerald-500 text-white" : "bg-zinc-800 text-zinc-600 hover:text-zinc-400"
                        )}
                      >
                        <Check className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}

        <button
          onClick={() => setShowExercisePicker(true)}
          className="w-full py-6 border-2 border-dashed border-zinc-800 rounded-2xl text-zinc-500 hover:text-emerald-500 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all flex flex-col items-center gap-2"
        >
          <Plus className="w-8 h-8" />
          <span className="font-bold uppercase text-xs tracking-widest">Add Exercise</span>
        </button>
      </div>

      {/* Exercise Picker Modal */}
      {showExercisePicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl max-h-[80vh] flex flex-col">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-zinc-100">Select Exercise</h2>
              <button onClick={() => setShowExercisePicker(false)} className="text-zinc-500 hover:text-zinc-100">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 space-y-2">
              {EXERCISES.map(ex => (
                <button
                  key={ex.id}
                  onClick={() => addExercise(ex)}
                  className="w-full text-left p-4 rounded-xl hover:bg-zinc-800/50 transition-colors group flex justify-between items-center"
                >
                  <div>
                    <div className="font-bold text-zinc-100 group-hover:text-emerald-400 transition-colors">{ex.name}</div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{ex.muscleGroup}</div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-zinc-700 group-hover:text-emerald-500" />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {showRestTimer && (
        <RestTimer
          duration={restDuration}
          onComplete={() => setShowRestTimer(false)}
          onClose={() => setShowRestTimer(false)}
        />
      )}

      <PlateCalculator />

      <div className="fixed bottom-0 left-0 right-0 p-4 bg-zinc-950/80 backdrop-blur-md border-t border-zinc-800 z-30">
        <div className="max-w-2xl mx-auto flex gap-4">
          <button 
            onClick={finishWorkout}
            disabled={isFinishing || activeExercises.length === 0}
            className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white py-4 rounded-2xl font-bold shadow-lg shadow-emerald-900/20 transition-all uppercase tracking-widest text-sm"
          >
            {isFinishing ? 'Saving...' : 'Finish Workout'}
          </button>
        </div>
      </div>
    </div>
  );
}
