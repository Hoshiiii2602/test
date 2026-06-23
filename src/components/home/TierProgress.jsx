import React from 'react';
import { getTierProgress, TIERS } from '@/lib/tierUtils';

export default function TierProgress({ user }) {
  const totalEarned = user?.total_points_earned || 0;
  const currentTier = user?.tier || 'dong';
  const { progress, pointsNeeded, nextTierName } = getTierProgress(totalEarned, currentTier);
  const tierInfo = TIERS[currentTier];

  return (
    <div className="bg-card rounded-2xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg">{tierInfo.icon}</span>
          <span className="font-semibold text-sm">{tierInfo.name}</span>
          <span className="text-xs text-muted-foreground">· x{tierInfo.multiplier} điểm</span>
        </div>
        {nextTierName && (
          <span className="text-xs text-muted-foreground">
            Còn <span className="font-semibold text-secondary">{pointsNeeded}</span> → {nextTierName}
          </span>
        )}
      </div>
      <div className="h-2.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, backgroundColor: tierInfo.hex }}
        />
      </div>
      {!nextTierName && (
        <p className="text-xs text-muted-foreground mt-2 text-center">
          🎉 Bạn đã đạt hạng cao nhất!
        </p>
      )}
    </div>
  );
}