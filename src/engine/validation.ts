import type { CharCell, CharState } from '../types';

// Normalization function to strip accents and lowercase characters
export function normalizeChar(char: string): string {
  if (!char) return '';
  return char
    .normalize('NFD') // Decompose combined graphemes into base + combining accents
    .replace(/[\u0300-\u036f]/g, '') // Strip combining diacritics
    .replace(/đ/g, 'd') // Standard Vietnamese replacement
    .replace(/Đ/g, 'd')
    .toLowerCase();
}

// Check if a character is a standard punctuation mark
export function isPunctuation(char: string): boolean {
  const punctuationRegex = /[.,\/#!$%\^&\*;:{}=\-_`~()?"'’]/;
  return punctuationRegex.test(char);
}

// Compare two characters with options for case and diacritic sensitivity
export function matchChars(expected: string, typed: string, relaxed: boolean): boolean {
  if (relaxed) {
    return normalizeChar(expected) === normalizeChar(typed);
  }
  return expected.toLowerCase() === typed.toLowerCase(); // Case-insensitive by default in our configuration
}

export interface MatchResult {
  cells: CharCell[];
  cursor: number;
  isComplete: boolean;
  isError: boolean;
  correctCount: number;
}

export function validateInput(
  promptText: string,
  inputValue: string,
  relaxedMode: boolean
): MatchResult {
  const cells: CharCell[] = [];
  const chars = promptText.split('');
  
  let isComplete = false;
  let isError = false;
  let correctCount = 0;

  // 1. Find the first mismatch index
  let firstMismatchIndex = -1;
  const typedLength = inputValue.length;

  for (let i = 0; i < typedLength; i++) {
    const expected = chars[i];
    const typed = inputValue[i];

    if (expected === undefined) {
      // User typed more than the prompt length
      firstMismatchIndex = i;
      break;
    }

    const matches = matchChars(expected, typed, relaxedMode);

    if (!matches) {
      firstMismatchIndex = i;
      break;
    }
  }

  // 2. Map cells based on mismatch index and input length
  const activeCursor = firstMismatchIndex !== -1 ? firstMismatchIndex : typedLength;

  for (let i = 0; i < chars.length; i++) {
    const char = chars[i];
    let state: CharState = 'pending';

    if (i < activeCursor) {
      state = 'correct';
      correctCount++;
    } else if (i === activeCursor) {
      state = firstMismatchIndex !== -1 ? 'incorrect' : 'current';
    } else if (firstMismatchIndex !== -1 && i > firstMismatchIndex && i < typedLength) {
      state = 'incorrect';
    } else {
      state = 'pending';
    }

    cells.push({ char, state });
  }

  isError = firstMismatchIndex !== -1;
  isComplete = activeCursor === chars.length && !isError;

  return {
    cells,
    cursor: activeCursor,
    isComplete,
    isError,
    correctCount,
  };
}
