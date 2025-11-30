"use client";

import { useState } from "react";
import { ScoredRoutine } from "../types";

const STAGES = ["Biometrics", "Goals & Experience", "Logistics", "Health"];

interface Props {
  results: ScoredRoutine[];
  onReset: () => void;
}

export default function ResultsView({ results, onReset }: Props) {
  const [showLogs, setShowLogs] = useState(true);
  const topResult = results[0];

  if (!topResult) return <div>No suitable routine found.</div>;

  // Calculate viable candidates per stage
  // We'll assume a routine is "viable" at a stage if its score for that stage is not terrible (e.g. > -50)
  // or simply track how the top result compares.
  // For the funnel visualization, let's count how many routines have a positive cumulative score up to that stage?
  // Or simpler: just show the count of routines that haven't been "hard filtered" (score > -1000).
  const viableCounts = STAGES.map((stage) => {
    return results.filter((r) => (r.stageScores[stage] || 0) > -50).length;
  });

  return (
    <div className="w-full max-w-3xl space-y-8">
      <div className="bg-white dark:bg-zinc-900 p-8 rounded-xl shadow-xl border-2 border-blue-500">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2 className="text-3xl font-bold text-zinc-900 dark:text-white">
              {topResult.name}
            </h2>
            <p className="text-blue-600 dark:text-blue-400 font-medium">
              Match Score: {topResult.score}
            </p>
          </div>
          <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 rounded-full text-sm font-medium">
            {topResult.daysPerWeek} Days/Week
          </span>
        </div>

        <p className="text-lg text-zinc-600 dark:text-zinc-300 mb-6">
          {topResult.description}
        </p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <span className="block text-xs text-zinc-500 uppercase tracking-wider">
              Intensity
            </span>
            <span className="text-lg font-semibold">
              {topResult.intensity}/10
            </span>
          </div>
          <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <span className="block text-xs text-zinc-500 uppercase tracking-wider">
              Level
            </span>
            <span className="text-lg font-semibold capitalize">
              {topResult.minExperience}
            </span>
          </div>
        </div>

        <button
          onClick={onReset}
          className="w-full py-2 px-4 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-md transition-colors"
        >
          Start Over
        </button>
      </div>

      <div className="bg-zinc-50 dark:bg-zinc-900/50 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800">
        <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-6">
          Decision Analysis
        </h3>

        <div className="space-y-8">
          {STAGES.map((stage, idx) => {
            const stageLogs = topResult.logs.filter((l) => l.stage === stage);
            const viableCount = viableCounts[idx];
            const prevCount =
              idx === 0 ? results.length : viableCounts[idx - 1];
            const dropped = prevCount - viableCount;

            return (
              <div
                key={stage}
                className="relative pl-8 border-l-2 border-zinc-200 dark:border-zinc-700 last:border-0 pb-8 last:pb-0"
              >
                <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-blue-500 border-4 border-white dark:border-zinc-900"></div>

                <div className="flex justify-between items-baseline mb-2">
                  <h4 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200">
                    {stage}
                  </h4>
                  <span className="text-xs font-mono text-zinc-500">
                    {viableCount} candidates remaining{" "}
                    {dropped > 0 && (
                      <span className="text-red-500">(-{dropped})</span>
                    )}
                  </span>
                </div>

                {stageLogs.length > 0 ? (
                  <div className="space-y-2">
                    {stageLogs.map((log, logIdx) => (
                      <div
                        key={logIdx}
                        className="flex justify-between items-start text-sm p-3 bg-white dark:bg-zinc-900 rounded-lg border border-zinc-100 dark:border-zinc-800 shadow-sm"
                      >
                        <div>
                          <span className="font-medium text-zinc-700 dark:text-zinc-300">
                            {log.step}
                          </span>
                          <p className="text-zinc-600 dark:text-zinc-400 mt-1">
                            {log.details}
                          </p>
                        </div>
                        <span
                          className={`font-mono font-bold ml-4 ${
                            log.scoreDelta && log.scoreDelta > 0
                              ? "text-green-600"
                              : log.scoreDelta && log.scoreDelta < 0
                              ? "text-red-600"
                              : "text-zinc-400"
                          }`}
                        >
                          {log.scoreDelta && log.scoreDelta > 0 ? "+" : ""}
                          {log.scoreDelta}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-zinc-400 italic">
                    No impact on top result.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
