export type Goal =
  | "strength"
  | "hypertrophy"
  | "endurance"
  | "weight_loss"
  | "general_fitness";
export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type Gender = "male" | "female" | "other";
export type Equipment = "full_gym" | "dumbbells_only" | "bodyweight";

export interface UserProfile {
  age: number;
  gender: Gender;
  weight: number; // kg
  height: number; // cm
  goal: Goal;
  experienceLevel: ExperienceLevel;
  daysAvailable: number;
  equipment: Equipment;
  durationPreference: number; // minutes
  injuries: string[]; // 'knees', 'shoulders', 'back', 'none'
}

export interface Routine {
  id: string;
  name: string;
  description: string;
  targetGoal: Goal[];
  minExperience: ExperienceLevel;
  daysPerWeek: number;
  intensity: number; // 1-10
  equipmentRequired: Equipment[];
  avgDuration: number; // minutes
  // New biometric fields
  minAge?: number;
  maxAge?: number;
  targetGender?: Gender[];
  minWeight?: number; // kg
  maxWeight?: number; // kg
}

export interface ScoringLog {
  step: string;
  stage: string; // 'Biometrics' | 'Goals & Experience' | 'Logistics' | 'Health'
  details: string;
  scoreDelta?: number;
  totalScore?: number;
}

export interface ScoringWeights {
  biometrics: number;
  goals: number;
  logistics: number;
  health: number;
}

export interface ScoredRoutine extends Routine {
  score: number;
  logs: ScoringLog[];
  stageScores: Record<string, number>; // Score at the end of each stage
}
