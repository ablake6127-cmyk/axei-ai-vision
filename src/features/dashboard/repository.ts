import type { SupabaseClient } from '@supabase/supabase-js';
import { emptyDashboardMetrics, type DashboardMetrics } from './types';

/** Reads only derived values. Provider runners own writing immutable response records. */
export async function getDashboardMetrics(supabase: SupabaseClient, businessId?: string): Promise<DashboardMetrics> {
  if (!businessId) return emptyDashboardMetrics;
  const [{ data: latest }, { count }] = await Promise.all([
    supabase.from('visibility_snapshots').select('*').eq('business_id', businessId).order('snapshot_date', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('prompts').select('*', { count: 'exact', head: true }).eq('business_id', businessId).eq('status', 'active'),
  ]);
  if (!latest) return { ...emptyDashboardMetrics, promptsTracked: count ?? 0 };
  return {
    visibilityScore: Number(latest.visibility_score), mentionRate: Number(latest.mention_rate), citationRate: Number(latest.citation_rate),
    averagePosition: latest.avg_position ? Number(latest.avg_position) : null, promptsTracked: count ?? 0, lastUpdated: latest.snapshot_date,
  };
}
