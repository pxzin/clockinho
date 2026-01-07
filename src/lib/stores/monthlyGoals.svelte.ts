import { type MonthlyGoal, type MonthlyGoalProgress } from '$lib/types';
import { getWorkdaysInMonth } from '$lib/services/timeCalculations';

const GOALS_KEY = 'clockinho_monthly_goals';

function isExtensionContext(): boolean {
  return typeof chrome !== 'undefined' && !!chrome.storage?.local && !!chrome.runtime?.id;
}

function isValidMonthKey(monthKey: string): boolean {
  const regex = /^\d{4}-(0[1-9]|1[0-2])$/;
  return regex.test(monthKey);
}

function createMonthlyGoalsStore() {
  let goals = $state<MonthlyGoal[]>([]);
  let loading = $state(true);

  async function load(): Promise<void> {
    loading = true;
    try {
      let loaded: unknown = null;
      if (isExtensionContext()) {
        const result = await chrome.storage.local.get(GOALS_KEY);
        loaded = result[GOALS_KEY];
      } else {
        const data = localStorage.getItem(GOALS_KEY);
        loaded = data ? JSON.parse(data) : null;
      }
      // Ensure loaded data is an array
      goals = Array.isArray(loaded) ? loaded : [];
    } catch {
      goals = [];
    }
    loading = false;
  }

  async function save(): Promise<void> {
    if (isExtensionContext()) {
      await chrome.storage.local.set({ [GOALS_KEY]: goals });
    } else {
      localStorage.setItem(GOALS_KEY, JSON.stringify(goals));
    }
  }

  function getGoal(monthKey: string): MonthlyGoal | null {
    return goals.find(g => g.monthKey === monthKey) || null;
  }

  function hasGoal(monthKey: string): boolean {
    return goals.some(g => g.monthKey === monthKey);
  }

  async function setGoal(monthKey: string, targetHours: number): Promise<void> {
    if (!isValidMonthKey(monthKey)) {
      throw new Error(`Invalid month key format: ${monthKey}. Expected YYYY-MM.`);
    }
    if (targetHours < 0) {
      throw new Error(`Target hours must be >= 0. Got: ${targetHours}`);
    }

    const now = new Date().toISOString();
    const existingIndex = goals.findIndex(g => g.monthKey === monthKey);

    if (existingIndex >= 0) {
      goals[existingIndex] = {
        ...goals[existingIndex],
        targetHours,
        updatedAt: now
      };
    } else {
      goals = [...goals, {
        monthKey,
        targetHours,
        createdAt: now,
        updatedAt: now
      }];
    }

    await save();
  }

  async function removeGoal(monthKey: string): Promise<void> {
    goals = goals.filter(g => g.monthKey !== monthKey);
    await save();
  }

  function calculateSuggestedGoal(monthKey: string, dailyHours: number): number {
    if (!isValidMonthKey(monthKey)) {
      throw new Error(`Invalid month key format: ${monthKey}. Expected YYYY-MM.`);
    }

    const [year, month] = monthKey.split('-').map(Number);
    const workdays = getWorkdaysInMonth(year, month);
    return workdays * dailyHours;
  }

  function calculateProgress(monthKey: string, workedMinutes: number): MonthlyGoalProgress {
    const goal = getGoal(monthKey);
    const workedHours = workedMinutes / 60;

    if (!goal) {
      return {
        monthKey,
        goal: null,
        workedHours,
        differenceHours: 0,
        status: 'no_goal',
        percentComplete: 0
      };
    }

    const differenceHours = workedHours - goal.targetHours;
    const percentComplete = goal.targetHours > 0
      ? Math.round((workedHours / goal.targetHours) * 100)
      : 100;

    let status: MonthlyGoalProgress['status'];
    if (differenceHours >= 0) {
      status = differenceHours > 0 ? 'exceeded' : 'achieved';
    } else {
      status = 'pending';
    }

    return {
      monthKey,
      goal,
      workedHours,
      differenceHours,
      status,
      percentComplete
    };
  }

  return {
    get goals() { return goals; },
    get loading() { return loading; },
    load,
    getGoal,
    hasGoal,
    setGoal,
    removeGoal,
    calculateSuggestedGoal,
    calculateProgress
  };
}

export const monthlyGoalsStore = createMonthlyGoalsStore();
