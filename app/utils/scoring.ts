import {
  Routine,
  UserProfile,
  ScoredRoutine,
  ScoringLog,
  ExperienceLevel,
  ScoringWeights,
} from "../types";

const EXPERIENCE_LEVELS: Record<ExperienceLevel, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

export function calculateBestRoutine(
  user: UserProfile,
  routines: Routine[],
  weights: ScoringWeights = { biometrics: 1, goals: 1, logistics: 1, health: 1 }
): ScoredRoutine[] {
  return routines
    .map((routine) => {
      let score = 0;
      const logs: ScoringLog[] = [];
      const stageScores: Record<string, number> = {};

      // --- STAGE 1: BIOMETRICS ---
      const heightM = user.height / 100;
      const bmi = user.weight / (heightM * heightM);

      if (bmi > 30 && routine.intensity > 8) {
        const delta = -10 * weights.biometrics;
        score += delta;
        logs.push({
          step: "BMI Safety",
          stage: "Biometrics",
          details: `High BMI (${bmi.toFixed(
            1
          )}) with high intensity routine. Safety penalty.`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else if (bmi > 25 && routine.targetGoal.includes("weight_loss")) {
        const delta = 10 * weights.biometrics;
        score += delta;
        logs.push({
          step: "BMI Optimization",
          stage: "Biometrics",
          details: `Overweight BMI (${bmi.toFixed(
            1
          )}) matches weight loss routine.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      if (user.age > 50 && routine.intensity > 8) {
        const delta = -20 * weights.biometrics;
        score += delta;
        logs.push({
          step: "Age Safety",
          stage: "Biometrics",
          details: `Age > 50 with high intensity. Safety penalty.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      // New Biometric Checks
      if (routine.minAge && user.age < routine.minAge) {
        const delta = -50 * weights.biometrics;
        score += delta;
        logs.push({
          step: "Age Requirement",
          stage: "Biometrics",
          details: `User age ${user.age} is below minimum ${routine.minAge}.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }
      if (routine.maxAge && user.age > routine.maxAge) {
        const delta = -50 * weights.biometrics;
        score += delta;
        logs.push({
          step: "Age Requirement",
          stage: "Biometrics",
          details: `User age ${user.age} is above maximum ${routine.maxAge}.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      if (routine.targetGender && !routine.targetGender.includes(user.gender)) {
        const delta = -30 * weights.biometrics;
        score += delta;
        logs.push({
          step: "Gender Target",
          stage: "Biometrics",
          details: `Routine targets ${routine.targetGender.join(
            "/"
          )}, user is ${user.gender}.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      if (routine.minWeight && user.weight < routine.minWeight) {
        const delta = -20 * weights.biometrics;
        score += delta;
        logs.push({
          step: "Weight Requirement",
          stage: "Biometrics",
          details: `User weight ${user.weight}kg is below minimum ${routine.minWeight}kg.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }
      if (routine.maxWeight && user.weight > routine.maxWeight) {
        const delta = -20 * weights.biometrics;
        score += delta;
        logs.push({
          step: "Weight Requirement",
          stage: "Biometrics",
          details: `User weight ${user.weight}kg is above maximum ${routine.maxWeight}kg.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      stageScores["Biometrics"] = score;

      // --- STAGE 2: GOALS & EXPERIENCE ---
      if (routine.targetGoal.includes(user.goal)) {
        const delta = 50 * weights.goals;
        score += delta;
        logs.push({
          step: "Goal Match",
          stage: "Goals & Experience",
          details: `Routine matches user goal: ${user.goal}.`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else {
        logs.push({
          step: "Goal Match",
          stage: "Goals & Experience",
          details: `Routine does not match user goal.`,
          scoreDelta: 0,
          totalScore: score,
        });
      }

      const userExpVal = EXPERIENCE_LEVELS[user.experienceLevel];
      const routineExpVal = EXPERIENCE_LEVELS[routine.minExperience];

      if (userExpVal === routineExpVal) {
        const delta = 30 * weights.goals;
        score += delta;
        logs.push({
          step: "Experience Match",
          stage: "Goals & Experience",
          details: `Perfect experience match.`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else if (userExpVal > routineExpVal) {
        const delta = 10 * weights.goals;
        score += delta;
        logs.push({
          step: "Experience Match",
          stage: "Goals & Experience",
          details: `User is over-qualified (User: ${user.experienceLevel}, Routine: ${routine.minExperience}).`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else {
        const delta = -50 * weights.goals;
        score += delta;
        logs.push({
          step: "Experience Match",
          stage: "Goals & Experience",
          details: `User is under-qualified (User: ${user.experienceLevel}, Routine: ${routine.minExperience}). Penalty.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }
      stageScores["Goals & Experience"] = score;

      // --- STAGE 3: LOGISTICS ---
      if (routine.daysPerWeek > user.daysAvailable) {
        const delta = -100 * weights.logistics;
        score += delta;
        logs.push({
          step: "Days Check",
          stage: "Logistics",
          details: `Routine requires ${routine.daysPerWeek} days, user has ${user.daysAvailable}. Penalty applied.`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else {
        const delta = 20 * weights.logistics;
        score += delta;
        logs.push({
          step: "Days Check",
          stage: "Logistics",
          details: `Routine fits within schedule.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      const equipmentHierarchy = {
        bodyweight: 1,
        dumbbells_only: 2,
        full_gym: 3,
      };
      const userEquipVal = equipmentHierarchy[user.equipment];
      const canDoRoutine = routine.equipmentRequired.some(
        (req) => equipmentHierarchy[req] <= userEquipVal
      );

      if (canDoRoutine) {
        const delta = 20 * weights.logistics;
        score += delta;
        logs.push({
          step: "Equipment Match",
          stage: "Logistics",
          details: `User has necessary equipment (${user.equipment}).`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else {
        const delta = -200 * weights.logistics;
        score += delta;
        logs.push({
          step: "Equipment Match",
          stage: "Logistics",
          details: `User lacks equipment. Routine needs one of: ${routine.equipmentRequired.join(
            ", "
          )}.`,
          scoreDelta: delta,
          totalScore: score,
        });
      }

      const durationDiff = Math.abs(
        routine.avgDuration - user.durationPreference
      );
      if (durationDiff <= 15) {
        const delta = 15 * weights.logistics;
        score += delta;
        logs.push({
          step: "Duration Match",
          stage: "Logistics",
          details: `Perfect duration match (+/- 15m).`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else if (durationDiff <= 30) {
        const delta = 5 * weights.logistics;
        score += delta;
        logs.push({
          step: "Duration Match",
          stage: "Logistics",
          details: `Acceptable duration match (+/- 30m).`,
          scoreDelta: delta,
          totalScore: score,
        });
      } else {
        const delta = -10 * weights.logistics;
        score += delta;
        logs.push({
          step: "Duration Match",
          stage: "Logistics",
          details: `Duration mismatch (>30m diff).`,
          scoreDelta: delta,
          totalScore: score,
        });
      }
      stageScores["Logistics"] = score;

      // --- STAGE 4: HEALTH ---
      if (user.injuries.length > 0) {
        if (routine.intensity >= 8) {
          const delta = -30 * weights.health;
          score += delta;
          logs.push({
            step: "Injury Safety",
            stage: "Health",
            details: `High intensity routine with reported injuries. Risk penalty.`,
            scoreDelta: delta,
            totalScore: score,
          });
        }

        if (
          user.injuries.includes("knees") &&
          (routine.name.includes("Legs") ||
            routine.name.includes("Squat") ||
            routine.name.includes("Lower"))
        ) {
          const delta = -20 * weights.health;
          score += delta;
          logs.push({
            step: "Injury Specific",
            stage: "Health",
            details: `Knee injury conflict with leg-focused routine.`,
            scoreDelta: delta,
            totalScore: score,
          });
        }
        if (
          user.injuries.includes("shoulders") &&
          (routine.name.includes("Push") ||
            routine.name.includes("Upper") ||
            routine.name.includes("Arnold"))
        ) {
          const delta = -20 * weights.health;
          score += delta;
          logs.push({
            step: "Injury Specific",
            stage: "Health",
            details: `Shoulder injury conflict with upper-body routine.`,
            scoreDelta: delta,
            totalScore: score,
          });
        }
        if (
          user.injuries.includes("back") &&
          (routine.name.includes("Deadlift") ||
            routine.name.includes("Powerbuilding") ||
            routine.name.includes("Strength"))
        ) {
          const delta = -20 * weights.health;
          score += delta;
          logs.push({
            step: "Injury Specific",
            stage: "Health",
            details: `Back injury conflict with heavy compound routine.`,
            scoreDelta: delta,
            totalScore: score,
          });
        }
      }
      stageScores["Health"] = score;

      return {
        ...routine,
        score,
        logs,
        stageScores,
      };
    })
    .sort((a, b) => b.score - a.score);
}
