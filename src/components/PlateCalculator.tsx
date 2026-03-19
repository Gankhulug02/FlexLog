import React, { useState } from 'react';
import { Calculator, X } from 'lucide-react';
import { calculatePlates } from '../utils';

export default function PlateCalculator() {
  const [targetWeight, setTargetWeight] = useState<number>(135);
  const [isOpen, setIsOpen] = useState(false);

  const plates = calculatePlates(targetWeight);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-24 right-6 bg-emerald-600 hover:bg-emerald-500 text-white p-4 rounded-full shadow-lg shadow-emerald-900/20 transition-all z-40"
      >
        <Calculator className="w-6 h-6" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-zinc-100">Plate Calculator</h2>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-zinc-500 hover:text-zinc-100 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-medium text-zinc-500 uppercase tracking-widest mb-2">
                    Target Weight (lbs)
                  </label>
                  <input
                    type="number"
                    value={targetWeight}
                    onChange={(e) => setTargetWeight(Number(e.target.value))}
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 px-4 text-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-center text-2xl font-bold"
                  />
                  <p className="text-center text-zinc-500 text-xs mt-2 italic">
                    Includes 45lb barbell
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {Object.entries(plates).map(([weight, count]) => (
                    <div
                      key={weight}
                      className="bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-center"
                    >
                      <div className="text-2xl font-bold text-emerald-400">{count}x</div>
                      <div className="text-xs font-medium text-zinc-500 uppercase tracking-widest">
                        {weight} lb Plate
                      </div>
                    </div>
                  ))}
                  {Object.keys(plates).length === 0 && (
                    <div className="col-span-2 py-8 text-center text-zinc-500 italic">
                      No plates needed for this weight.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
