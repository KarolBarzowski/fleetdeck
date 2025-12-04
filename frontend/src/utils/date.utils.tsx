export const formatDate = (date: Date | null | undefined) => {
  if (!date) return '—';
  return new Date(date).toLocaleDateString('pl-PL', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};
