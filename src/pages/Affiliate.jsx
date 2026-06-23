import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Navigate } from 'react-router-dom';
import AffiliateApply from '@/components/affiliate/AffiliateApply';
import AffiliateDashboard from '@/components/affiliate/AffiliateDashboard';

export default function Affiliate() {
  const { data: me, isLoading: loadingMe } = useQuery({
    queryKey: ['me'],
    queryFn: () => base44.auth.me(),
  });

  const { data: affiliates = [], refetch, isLoading: loadingAff } = useQuery({
    queryKey: ['my-affiliate', me?.id],
    queryFn: () => base44.entities.Affiliate.filter({ user_id: me?.id }),
    enabled: !!me?.id,
  });

  if (loadingMe || loadingAff) return null;
  if (!me) return null;

  const myAffiliate = affiliates[0] || null;

  // Anyone with an approved affiliate record → Dashboard
  if (myAffiliate && myAffiliate.status === 'approved') {
    return <AffiliateDashboard me={me} affiliate={myAffiliate} onRefresh={refetch} />;
  }

  // Show apply form (handles pending/rejected/no record states internally)
  return <AffiliateApply me={me} affiliate={myAffiliate} onRefresh={refetch} />;
}