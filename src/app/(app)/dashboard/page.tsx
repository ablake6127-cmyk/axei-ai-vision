import { DashboardView } from '@/components/dashboard/dashboard-view';
import { getDashboardMetrics } from '@/features/dashboard/repository';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: memberships } = await supabase.from('organization_members').select('organization_id, organizations(name)').eq('user_id', user.id).limit(1);
  const organization = memberships?.[0]?.organizations as unknown as { name: string } | null;
  const organizationId = memberships?.[0]?.organization_id;
  const { data: business } = organizationId ? await supabase.from('businesses').select('id, name').eq('organization_id', organizationId).eq('status', 'active').limit(1).maybeSingle() : { data: null };
  const metrics = await getDashboardMetrics(supabase, business?.id);
  return <DashboardView metrics={metrics} businessName={business?.name ?? organization?.name} />;
}
