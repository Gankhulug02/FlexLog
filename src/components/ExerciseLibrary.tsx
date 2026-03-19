import React, { useState } from 'react';
import { Search, Info, PlayCircle } from 'lucide-react';
import { EXERCISES } from '../constants';
import { getYouTubeEmbedUrl } from '../utils';
import { Exercise } from '../types';

export default function ExerciseLibrary() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);

  const filteredExercises = EXERCISES.filter(ex =>
    ex.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    ex.muscleGroup.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
        <input
          type="text"
          placeholder="Search exercises or muscle groups..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filteredExercises.map(ex => (
          <div
            key={ex.id}
            onClick={() => setSelectedExercise(ex)}
            className="bg-zinc-900/50 border border-zinc-800/50 rounded-xl p-4 cursor-pointer hover:bg-zinc-800/50 transition-colors group"
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold text-zinc-100 group-hover:text-emerald-400 transition-colors">
                  {ex.name}
                </h3>
                <span className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
                  {ex.muscleGroup}
                </span>
              </div>
              {ex.videoUrl && (
                <PlayCircle className="w-5 h-5 text-zinc-600 group-hover:text-emerald-500 transition-colors" />
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Modal for Exercise Details */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-zinc-100">{selectedExercise.name}</h2>
                  <p className="text-emerald-500 font-medium uppercase text-xs tracking-widest mt-1">
                    {selectedExercise.muscleGroup}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedExercise(null)}
                  className="text-zinc-500 hover:text-zinc-100 transition-colors"
                >
                  Close
                </button>
              </div>

              {selectedExercise.videoUrl && (
                <div className="aspect-video rounded-xl overflow-hidden bg-zinc-800 mb-4 border border-zinc-800">
                  <iframe
                    width="100%"
                    height="100%"
                    src={getYouTubeEmbedUrl(selectedExercise.videoUrl)}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-start gap-3 text-zinc-400 text-sm leading-relaxed">
                  <Info className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <p>
                    {selectedExercise.description || "Proper form is crucial for safety and effectiveness. Watch the video above to learn the correct technique for this exercise."}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
