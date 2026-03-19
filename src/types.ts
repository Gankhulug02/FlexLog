export type MuscleGroup = 'Chest' | 'Back' | 'Quads' | 'Hamstrings' | 'Shoulders' | 'Triceps' | 'Biceps' | 'Abs' | 'Calves' | 'Other';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  videoUrl?: string;
  description?: string;
}

export interface Workout {
  id: string;
  userId: string;
  date: string; // ISO string
  name: string;
  status: 'active' | 'completed';
}

export interface WorkoutSet {
  id: string;
  workoutId: string;
  exerciseId: string;
  reps: number;
  weight: number;
  rpe?: number;
  completed: boolean;
  timestamp: number;
}

export interface UserProfile {
  userId: string;
  bodyWeight?: number;
  photoUrl?: string;
  displayName?: string;
  level?: number;
  workoutsCompleted?: number;
}
