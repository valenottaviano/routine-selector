"use client";

import { useState, useEffect } from "react";
import OnboardingForm from "./components/OnboardingForm";
import ResultsView from "./components/ResultsView";
import Sidebar from "./components/Sidebar";
import { UserProfile, ScoredRoutine, ScoringWeights } from "./types";
import { routines } from "./data/routines";
import { calculateBestRoutine } from "./utils/scoring";

export default function Home() {
  const [results, setResults] = useState<ScoredRoutine[] | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [weights, setWeights] = useState<ScoringWeights>({
    biometrics: 1,
    goals: 1,
    logistics: 1,
    health: 1,
  });

  const handleFormSubmit = (profile: UserProfile) => {
    setUserProfile(profile);
    const scored = calculateBestRoutine(profile, routines, weights);
    setResults(scored);
  };

  useEffect(() => {
    if (userProfile) {
      const scored = calculateBestRoutine(userProfile, routines, weights);
      setResults(scored);
    }
  }, [weights, userProfile]);

  const handleReset = () => {
    setResults(null);
    setUserProfile(null);
  };

  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-black">
      <Sidebar weights={weights} setWeights={setWeights} />

      <main className="flex-1 flex flex-col items-center justify-start p-4 md:p-24 overflow-y-auto h-screen">
        <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm lg:flex mb-12 shrink-0">
          <p className="fixed left-0 top-0 flex w-full justify-center border-b border-gray-300 bg-linear-to-b from-zinc-200 pb-6 pt-8 backdrop-blur-2xl dark:border-neutral-800 dark:bg-zinc-800/30 dark:from-inherit lg:static lg:w-auto  lg:rounded-xl lg:border lg:bg-gray-200 lg:p-4 lg:dark:bg-zinc-800/30">
            Gym Routine Selector&nbsp;
            <code className="font-mono font-bold">v0.2 (Weighted)</code>
          </p>
        </div>

        {!results ? (
          <div className="flex flex-col items-center w-full max-w-3xl">
            <div className="mb-8 text-center">
              <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-6xl mb-4">
                Find Your Perfect Routine
              </h1>
              <p className="text-lg leading-8 text-zinc-600 dark:text-zinc-400">
                Enter your biometrics and preferences below. Use the sidebar to
                adjust how much each factor matters to you.
              </p>
            </div>
            <OnboardingForm onSubmit={handleFormSubmit} />
          </div>
        ) : (
          <ResultsView results={results} onReset={handleReset} />
        )}
      </main>
    </div>
  );
}
