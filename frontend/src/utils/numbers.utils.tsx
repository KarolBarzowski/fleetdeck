export const formatNumberToCurrency = (value?: number) => {
  if (value === null || value === undefined) return '—';
  return new Intl.NumberFormat('pl-PL', {
    style: 'currency',
    currency: 'PLN',
  }).format(value);
};
