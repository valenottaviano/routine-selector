"use client";

import { useState } from "react";
import { UserProfile, Goal, ExperienceLevel, Gender } from "../types";

interface Props {
  onSubmit: (profile: UserProfile) => void;
}

const STEPS = [
  { id: 0, title: "Biometrics" },
  { id: 1, title: "Goals & Experience" },
  { id: 2, title: "Logistics" },
  { id: 3, title: "Health" },
];

export default function OnboardingForm({ onSubmit }: Props) {
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState<UserProfile>({
    age: 25,
    gender: "male",
    weight: 70,
    height: 175,
    goal: "general_fitness",
    experienceLevel: "beginner",
    daysAvailable: 3,
    equipment: "full_gym",
    durationPreference: 60,
    injuries: [],
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "age" ||
        name === "weight" ||
        name === "height" ||
        name === "daysAvailable" ||
        name === "durationPreference"
          ? Number(value)
          : value,
    }));
  };

  const handleInjuryChange = (injury: string) => {
    setFormData((prev) => {
      const injuries = prev.injuries.includes(injury)
        ? prev.injuries.filter((i) => i !== injury)
        : [...prev.injuries, injury];
      return { ...prev, injuries };
    });
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      onSubmit(formData);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const progress = ((currentStep + 1) / STEPS.length) * 100;

  return (
    <div className="w-full max-w-md p-6 bg-white dark:bg-zinc-900 rounded-xl shadow-lg border border-zinc-200 dark:border-zinc-800">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between text-xs font-medium text-zinc-500 mb-2 uppercase tracking-wider">
          <span>
            Step {currentStep + 1} of {STEPS.length}
          </span>
          <span>{STEPS[currentStep].title}</span>
        </div>
        <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-2.5">
          <div
            className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-in-out"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleNext();
        }}
        className="space-y-6"
      >
        {currentStep === 0 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Tell us about yourself
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Gender
                </label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height}
                  onChange={handleChange}
                  className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
                  required
                />
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Goals & Experience
            </h2>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Primary Goal
              </label>
              <select
                name="goal"
                value={formData.goal}
                onChange={handleChange}
                className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
              >
                <option value="general_fitness">General Fitness</option>
                <option value="strength">Strength</option>
                <option value="hypertrophy">Muscle Growth (Hypertrophy)</option>
                <option value="endurance">Endurance</option>
                <option value="weight_loss">Weight Loss</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Experience Level
              </label>
              <select
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
                className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Logistics
            </h2>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Equipment Available
              </label>
              <select
                name="equipment"
                value={formData.equipment}
                onChange={handleChange}
                className="w-full p-2 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent dark:text-white"
              >
                <option value="full_gym">Full Gym Access</option>
                <option value="dumbbells_only">Dumbbells Only</option>
                <option value="bodyweight">Bodyweight Only</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Preferred Duration (minutes)
              </label>
              <input
                type="range"
                name="durationPreference"
                min="15"
                max="120"
                step="15"
                value={formData.durationPreference}
                onChange={handleChange}
                className="w-full"
              />
              <div className="text-center text-sm text-zinc-500">
                {formData.durationPreference} minutes
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                Days Available Per Week
              </label>
              <input
                type="range"
                name="daysAvailable"
                min="1"
                max="7"
                value={formData.daysAvailable}
                onChange={handleChange}
                className="w-full"
              />
              <div className="text-center text-sm text-zinc-500">
                {formData.daysAvailable} days
              </div>
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">
              Health & Safety
            </h2>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Injuries / Limitations
              </label>
              <div className="flex flex-wrap gap-2">
                {["knees", "shoulders", "back"].map((injury) => (
                  <button
                    key={injury}
                    type="button"
                    onClick={() => handleInjuryChange(injury)}
                    className={`px-3 py-1 rounded-full text-sm border ${
                      formData.injuries.includes(injury)
                        ? "bg-red-100 border-red-500 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                        : "bg-zinc-50 border-zinc-200 text-zinc-600 dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-400"
                    }`}
                  >
                    {injury.charAt(0).toUpperCase() + injury.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="flex gap-4 pt-4">
          {currentStep > 0 && (
            <button
              type="button"
              onClick={handleBack}
              className="w-full py-3 px-4 border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold rounded-md transition-colors"
            >
              Back
            </button>
          )}
          <button
            type="submit"
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-md transition-colors"
          >
            {currentStep === STEPS.length - 1 ? "Find My Routine" : "Next"}
          </button>
        </div>
      </form>
    </div>
  );
}
