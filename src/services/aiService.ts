import { GoogleGenAI } from "@google/genai";
import { WorkoutSet, Exercise } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function getProgressiveOverloadInsight(
  exercise: Exercise,
  previousSets: WorkoutSet[]
): Promise<string> {
  if (previousSets.length === 0) return "First time doing this! Focus on form and find a comfortable starting weight.";

  const lastSet = previousSets[previousSets.length - 1];
  const avgWeight = previousSets.reduce((acc, s) => acc + s.weight, 0) / previousSets.length;
  const avgReps = previousSets.reduce((acc, s) => acc + s.reps, 0) / previousSets.length;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `
        As a strength coach, suggest a progressive overload for the next session.
        Exercise: ${exercise.name}
        Last session stats:
        - Average Weight: ${avgWeight} lbs
        - Average Reps: ${avgReps}
        - Last Set: ${lastSet.weight} lbs for ${lastSet.reps} reps
        
        Provide a one-sentence, motivating suggestion for today's session. 
        Example: "Last week you did 100lbs for 8. Try 105lbs today!"
      `,
    });

    return response.text || "Keep pushing! Try to beat your last session by 2.5-5 lbs or 1 extra rep.";
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return `Last session: ${lastSet.weight}lbs x ${lastSet.reps}. Aim for a slight increase today!`;
  }
}
