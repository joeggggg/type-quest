import type { DifficultyTier } from '../types';

export const PROMPT_BANK: Record<'en' | 'vi', Record<DifficultyTier, string[]>> = {
  en: {
    letters: [
      'a s d f', 'j k l', 'a s d f j k l', 'e i o u', 'q w e r', 't y u i', 'z x c v', 'b n m',
      'a f j l', 's d k o', 'e i g h', 'r u t y', 'c v b n', 'w x y z', 'f j r u', 'd k e i'
    ],
    words: [
      'cat', 'dog', 'star', 'ship', 'tree', 'moon', 'fish', 'bird', 'jungle', 'ocean',
      'space', 'castle', 'dino', 'lava', 'egg', 'pet', 'alien', 'reef', 'dragon', 'door',
      'boat', 'wave', 'cloud', 'grass', 'leaf', 'star', 'rocket', 'shield', 'magic', 'gem',
      'bridge', 'sand', 'shell', 'crab', 'whale', 'turtle', 'comet', 'planet', 'sun', 'gold'
    ],
    phrases: [
      'save the fox', 'clean the reef', 'open the gate', 'jump the gap', 'find the gem',
      'fly to space', 'calm the dragon', 'escape the lava', 'feed the pet', 'repair the ship',
      'climb the tree', 'ride the wave', 'cross the bridge', 'light the torch', 'unlock the door',
      'save the eggs', 'protect the reef', 'guide the rocket', 'swim with turtles', 'dig the sand'
    ],
    sentences: [
      'The little dragon is happy.',
      'We can cross the bridge now!',
      'The space fox is drifting away.',
      'Let us clean the coral reef.',
      'Escape from the hot volcano lava!',
      'Our rocket can fly to the stars.',
      'The baby dinosaur is hatching.',
      'Magic words will unlock the gate.',
      'Save the lost alien pet today.',
      'Look at the beautiful sea turtles.'
    ]
  },
  vi: {
    letters: [
      'a s d f', 'j k l', 'a s d f j k l', 'e i o u', 'q w e r', 't y u i', 'z x c v', 'b n m',
      'a f j l', 's d k o', 'e i g h', 'r u t y', 'c v b n', 'w x y z', 'f j r u', 'd k e i'
    ],
    words: [
      'meo', 'cho', 'sao', 'tau', 'cay', 'trang', 'ca', 'chim', 'rung', 'bien',
      'vu-tru', 'lau-dai', 'khung-long', 'nui-lua', 'trung', 'thu-cung', 'sinh-vat', 'ran-san-ho', 'rong', 'cua',
      'thuyen', 'song', 'may', 'co', 'la', 'ngoi-sao', 'ten-lua', 'khien', 'phep-thuat', 'ngoc',
      'cau', 'cat', 'vo-so', 'cua-bien', 'ca-voi', 'rua', 'sao-choi', 'hanh-tinh', 'mat-troi', 'vang'
    ],
    phrases: [
      'cuu ban cao', 'don sach bien', 'mo cua ra', 'nhay qua song', 'tim vien ngoc',
      'bay vao vu tru', 'do danh rong con', 'tranh nui lua', 'cho pet an', 'sua tau vu tru',
      'treo len cay', 'luot tren song', 'di qua cau', 'dot duoc len', 'mo khoa cua',
      'cuu trung khung long', 'bao ve san ho', 'lai ten lua', 'boi cung rua bien', 'dao cat tim vang'
    ],
    sentences: [
      'Chu rong con dang rat vui ve.',
      'Chung ta da co the qua cau roi!',
      'Ban cao vu tru dang troi xa.',
      'Hay cung don sach ran san ho nao.',
      'Chay mau khoi dong nham thach nui lua!',
      'Ten lua cua chung ta bay vao cac vi sao.',
      'Khung long con dang no ra tu trung.',
      'Cau than chu se mo khoa cua lau dai.',
      'Hay cuu ban thu cung vu tru bi lac.',
      'Hay nhin nhung chu rua bien xinh dep.'
    ]
  }
};
