export const TIER_ORDER = ['dong', 'bac', 'vang', 'kim_cuong'];

export const TIERS = {
  dong: {
    name: 'Đồng',
    min: 0,
    max: 499,
    hex: '#CD7F32',
    icon: '🥉',
    multiplier: 1,
    benefits: [
      'Tích 1 điểm / 10.000đ chi tiêu',
      'Quà sinh nhật: Voucher 30.000đ',
      'Tham gia chương trình tích điểm tiêu chuẩn',
    ],
  },
  bac: {
    name: 'Bạc',
    min: 500,
    max: 1499,
    hex: '#C0C0C0',
    icon: '🥈',
    multiplier: 1.2,
    benefits: [
      'Tích 1,2 điểm / 10.000đ chi tiêu',
      'Quà sinh nhật: Voucher 50.000đ + 1 thanh chocolate mini',
      'Miễn phí vận chuyển cho đơn từ 200.000đ',
      'Truy cập sớm sản phẩm giới hạn (24h trước công chúng)',
    ],
  },
  vang: {
    name: 'Vàng',
    min: 1500,
    max: 2999,
    hex: '#FFD700',
    icon: '🥇',
    multiplier: 1.5,
    benefits: [
      'Tích 1,5 điểm / 10.000đ chi tiêu',
      'Quà sinh nhật: Hộp chocolate 200g + Voucher 100.000đ',
      'Miễn phí vận chuyển TẤT CẢ đơn hàng',
      'Lời mời độc quyền sự kiện thử sản phẩm mới',
      'Hoàn 5% điểm cho mỗi lần đổi thưởng',
    ],
  },
  kim_cuong: {
    name: 'Kim Cương',
    min: 3000,
    max: Infinity,
    hex: '#B9F2FF',
    icon: '💎',
    multiplier: 2,
    benefits: [
      'Tích 2 điểm / 10.000đ chi tiêu',
      'Quà sinh nhật: Hộp chocolate 500g + Voucher 200.000đ + Cuộc gọi sinh nhật từ thương hiệu',
      'Miễn phí vận chuyển hoả tốc toàn quốc (ưu tiên giao 2 giờ)',
      'Khắc tên cá nhân hoá miễn phí trên hộp quà',
      'Lời mời sự kiện ra mắt sản phẩm độc quyền hàng quý',
      'Đường dây hỗ trợ khách hàng ưu tiên',
    ],
  },
};

export function calculateTier(totalPointsEarned) {
  if (totalPointsEarned >= 3000) return 'kim_cuong';
  if (totalPointsEarned >= 1500) return 'vang';
  if (totalPointsEarned >= 500) return 'bac';
  return 'dong';
}

export function getNextTier(currentTier) {
  const idx = TIER_ORDER.indexOf(currentTier);
  if (idx >= TIER_ORDER.length - 1) return null;
  return TIER_ORDER[idx + 1];
}

export function getTierProgress(totalPointsEarned, currentTier) {
  const tier = TIERS[currentTier];
  const nextTierKey = getNextTier(currentTier);
  if (!nextTierKey) return { progress: 100, pointsNeeded: 0, nextTierName: null };

  const nextTier = TIERS[nextTierKey];
  const range = nextTier.min - tier.min;
  const current = totalPointsEarned - tier.min;
  const progress = Math.min(100, Math.max(0, (current / range) * 100));
  const pointsNeeded = nextTier.min - totalPointsEarned;

  return { progress, pointsNeeded, nextTierName: nextTier.name };
}