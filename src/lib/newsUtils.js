export const CATEGORY_COLORS = {
  'Tin tức Saynama': '#3D1C02',
  'Chocolate & Sức khỏe': '#2D6A4F',
  'Công thức & Ẩm thực': '#C47A2B',
  'Sự kiện': '#8B0000',
};

export function estimateReadTime(content = '') {
  const words = content.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}