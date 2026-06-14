import type { DifficultyTier } from '../types';

export const PROMPT_BANK: Record<'en' | 'vi', Record<DifficultyTier, string[]>> = {
  en: {
    letters: [
      'a s d f', 'j k l', 'a s d f j k l', 'e i o u', 'q w e r', 't y u i', 'z x c v', 'b n m',
      'a f j l', 's d k o', 'e i g h', 'r u t y', 'c v b n', 'w x y z', 'f j r u', 'd k e i',
      'a s d f g h j k l', 'q w e r t y u i o p', 'z x c v b n m', 'f j d k s l a', 'q p w o e i r u'
    ],
    words: [
      'cat', 'dog', 'star', 'ship', 'tree', 'moon', 'fish', 'bird', 'jungle', 'ocean',
      'space', 'castle', 'dino', 'lava', 'egg', 'pet', 'alien', 'reef', 'dragon', 'door',
      'boat', 'wave', 'cloud', 'grass', 'leaf', 'star', 'rocket', 'shield', 'magic', 'gem',
      'bridge', 'sand', 'shell', 'crab', 'whale', 'turtle', 'comet', 'planet', 'sun', 'gold',
      // Cyber words
      'code', 'hack', 'byte', 'host', 'ping', 'node', 'data', 'chip', 'link', 'port',
      'tech', 'spam', 'lock', 'core', 'load', 'grid', 'wire', 'save', 'scan', 'file',
      'user', 'hash', 'path', 'sync', 'flux', 'pixel', 'robot', 'cyber', 'laser', 'matrix'
    ],
    phrases: [
      'save the fox', 'clean the reef', 'open the gate', 'jump the gap', 'find the gem',
      'fly to space', 'calm the dragon', 'escape the lava', 'feed the pet', 'repair the ship',
      'climb the tree', 'ride the wave', 'cross the bridge', 'light the torch', 'unlock the door',
      'save the eggs', 'protect the reef', 'guide the rocket', 'swim with turtles', 'dig the sand',
      // Cyber phrases
      'hack the port', 'load the grid', 'sync the byte', 'ping the node', 'scan the host',
      'decrypt the file', 'access the core', 'firewall alert', 'reboot the system', 'save the memory',
      'cyber net lock', 'patch the bug', 'bypass security', 'upload data', 'crack the firewall'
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
      'Look at the beautiful sea turtles.',
      // Cyber sentences
      'Initiate the main firewall bypass now.',
      'Accessing secure database servers.',
      'Decrypting the encrypted alien blueprint.',
      'The central AI mainframe is offline.',
      'Rebooting the cyber city neural network.',
      'Dumping system memory logs to terminal.',
      'Virus detected in cybernet sector seven.',
      'Patch the firewall before hacking starts.',
      'System overload in the main matrix.',
      'Connecting to the high-tech cloud.'
    ]
  },
  vi: {
    letters: [
      'a s d f', 'j k l', 'a s d f j k l', 'e i o u', 'q w e r', 't y u i', 'z x c v', 'b n m',
      'a f j l', 's d k o', 'e i g h', 'r u t y', 'c v b n', 'w x y z', 'f j r u', 'd k e i',
      'a s d f g h j k l', 'q w e r t y u i o p', 'z x c v b n m', 'f j d k s l a', 'q p w o e i r u'
    ],
    words: [
      'meo', 'cho', 'sao', 'tau', 'cay', 'trang', 'ca', 'chim', 'rung', 'bien',
      'vu-tru', 'lau-dai', 'khung-long', 'nui-lua', 'trung', 'thu-cung', 'sinh-vat', 'ran-san-ho', 'rong', 'cua',
      'thuyen', 'song', 'may', 'co', 'la', 'ngoi-sao', 'ten-lua', 'khien', 'phep-thuat', 'ngoc',
      'cau', 'cat', 'vo-so', 'cua-bien', 'ca-voi', 'rua', 'sao-choi', 'hanh-tinh', 'mat-troi', 'vang',
      // Cyber words vi
      'ma', 'khoa', 'byte', 'mang', 'lenh', 'loi', 'cong', 'luu', 'quet', 'data',
      'chip', 'link', 'web', 'tin', 'so', 'hop', 'du-lieu', 'ket-noi', 'he-thong', 'bo-nho',
      'phan-mem', 'truy-cap', 'dien-tu', 'tuong-lua', 'phim', 'chuot', 'man-hinh', 'ro-bot', 'ma-tran'
    ],
    phrases: [
      'cuu ban cao', 'don sach bien', 'mo cua ra', 'nhay qua song', 'tim vien ngoc',
      'bay vao vu tru', 'do danh rong con', 'tranh nui lua', 'cho pet an', 'sua tau vu tru',
      'treo len cay', 'luot tren song', 'di qua cau', 'dot duoc len', 'mo khoa cua',
      'cuu trung khung long', 'bao ve san ho', 'lai ten lua', 'boi cung rua bien', 'dao cat tim vang',
      // Cyber phrases vi
      'be khoa cong', 'tai ma nguon', 'dong bo byte', 'ping may chu', 'quet he thong',
      'giai ma tap tin', 'vao nhan vat', 'canh bao tuong lua', 'khoi dong lai', 'luu bo nho',
      'khoa mang lai', 'va loi phan mem', 'vuot qua bao mat', 'tai du lieu len', 'be khoa bao mat'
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
      'Hay nhin nhung chu rua bien xinh dep.',
      // Cyber sentences vi
      'Khoi chay chuong trinh be khoa tuong lua.',
      'Truy cap may chu du lieu bao mat.',
      'Giai ma ban thiet ke cua sinh vat la.',
      'He thong nao bo AI trung tam da ngoai tuyen.',
      'Khoi dong lai mang luoi than kinh thanh pho.',
      'Xuat nhat ky bo nho ra man hinh lenh.',
      'Phat hien virus o khu vuc cong nghe so bay.',
      'Va tuong lua truoc khi tin tac tan cong.',
      'He thong qua tai trong ma tran chinh.',
      'Dang ket noi voi dam may cong nghe cao.'
    ]
  }
};
