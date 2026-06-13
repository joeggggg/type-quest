export const normalizeKey = (char: string): string => {
  if (!char) return '';
  if (char === ' ' || char === '␣') return 'SPACE';
  if (char === '!') return '1';
  if (char === '?') return '/';
  if (char === ';') return ';';
  if (char === ':') return ';';
  if (char === '-') return '-';
  if (char === '_') return '-';
  
  // Normalize diacritics / Vietnamese accents
  const normalized = char
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase();
    
  if (normalized === 'Đ') return 'D';
  
  return normalized;
};
