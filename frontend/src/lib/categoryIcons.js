export const categoryIconPaths = Object.freeze({
  Education: 'categories/education.webp',
  Agriculture: 'categories/agriculture.webp',
  Health: 'categories/health.webp',
  'Women Welfare': 'categories/women-welfare.webp',
  Employment: 'categories/employment.webp',
  Pension: 'categories/pension.webp',
  Housing: 'categories/housing.webp',
  Electricity: 'categories/electricity.webp'
});

export function categoryIconUrl(client, category) {
  const path = categoryIconPaths[category];
  return path && client ? client.storage.from('scheme-assets').getPublicUrl(path).data.publicUrl : '';
}
