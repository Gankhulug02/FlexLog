import { Exercise } from './types';

export const EXERCISES: Exercise[] = [
  { id: '1', name: 'Barbell Bench Press', muscleGroup: 'Chest', videoUrl: 'https://www.youtube.com/watch?v=rT7DgCr-3pg' },
  { id: '2', name: 'Squat (High Bar)', muscleGroup: 'Quads', videoUrl: 'https://www.youtube.com/watch?v=bEv6Bnq6220' },
  { id: '3', name: 'Deadlift (Conventional)', muscleGroup: 'Back', videoUrl: 'https://www.youtube.com/watch?v=op9kVnSso6Q' },
  { id: '4', name: 'Overhead Press', muscleGroup: 'Shoulders', videoUrl: 'https://www.youtube.com/watch?v=2yjwxt_4GzM' },
  { id: '5', name: 'Pull-Ups', muscleGroup: 'Back', videoUrl: 'https://www.youtube.com/watch?v=eGo4IYlbE5g' },
  { id: '6', name: 'Barbell Row', muscleGroup: 'Back', videoUrl: 'https://www.youtube.com/watch?v=axoeDmW0oAY' },
  { id: '7', name: 'Dumbbell Lateral Raise', muscleGroup: 'Shoulders', videoUrl: 'https://www.youtube.com/watch?v=3VcKaXpzqRo' },
  { id: '8', name: 'Leg Press', muscleGroup: 'Quads', videoUrl: 'https://www.youtube.com/watch?v=IZxyjW7MPJQ' },
  { id: '9', name: 'Romanian Deadlift', muscleGroup: 'Hamstrings', videoUrl: 'https://www.youtube.com/watch?v=JCXUYuzwvgM' },
  { id: '10', name: 'Bicep Curls', muscleGroup: 'Biceps', videoUrl: 'https://www.youtube.com/watch?v=ykJmrZ5v0Oo' },
];

export const MUSCLE_GROUPS = [
  'Chest', 'Back', 'Quads', 'Hamstrings', 'Shoulders', 'Triceps', 'Biceps', 'Abs', 'Calves', 'Other'
] as const;
