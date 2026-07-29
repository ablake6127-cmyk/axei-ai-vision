export type DashboardMetrics = {
  visibilityScore: number | null;
  mentionRate: number | null;
  citationRate: number | null;
  averagePosition: number | null;
  promptsTracked: number;
  lastUpdated: string | null;
};

export const emptyDashboardMetrics: DashboardMetrics = {
  visibilityScore: null, mentionRate: null, citationRate: null, averagePosition: null, promptsTracked: 0, lastUpdated: null,
};
