"use client";

import { ScoringWeights } from "../types";

interface Props {
  weights: ScoringWeights;
  setWeights: (weights: ScoringWeights) => void;
}

export default function Sidebar({ weights, setWeights }: Props) {
  const handleChange = (key: keyof ScoringWeights, value: number) => {
    setWeights({ ...weights, [key]: value });
  };

  return (
    <div className="w-80 bg-white dark:bg-zinc-900 border-r border-zinc-200 dark:border-zinc-800 p-6 hidden xl:block h-screen sticky top-0 overflow-y-auto shrink-0">
      <h2 className="text-lg font-bold mb-6 text-zinc-900 dark:text-white">
        Algorithm Weights
      </h2>
      <div className="space-y-8">
        {Object.entries(weights).map(([key, value]) => (
          <div key={key}>
            <div className="flex justify-between mb-2 items-center">
              <label className="text-sm font-medium text-zinc-700 dark:text-zinc-300 capitalize">
                {key}
              </label>
              <span className="text-xs font-mono bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded text-zinc-600 dark:text-zinc-400">
                {value.toFixed(1)}x
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="3"
              step="0.1"
              value={value}
              onChange={(e) =>
                handleChange(
                  key as keyof ScoringWeights,
                  parseFloat(e.target.value)
                )
              }
              className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer dark:bg-zinc-700 accent-blue-600"
            />
            <p className="text-xs text-zinc-500 mt-1">
              {value === 0
                ? "Ignored"
                : value < 1
                ? "Reduced impact"
                : value === 1
                ? "Standard impact"
                : "Increased impact"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <button
          onClick={() =>
            setWeights({ biometrics: 1, goals: 1, logistics: 1, health: 1 })
          }
          className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-300 underline"
        >
          Reset to Defaults
        </button>
      </div>

      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-xs text-blue-800 dark:text-blue-200 leading-relaxed">
        <strong>Tip:</strong> Adjust these sliders to change how much each
        factor influences the final recommendation. Set to 0 to ignore a
        category completely.
      </div>
    </div>
  );
}
