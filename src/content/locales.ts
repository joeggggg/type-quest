import { COMMON_STRINGS, createTranslator } from '@app-kit/features/i18n';
import type { Locale } from '../types';

export const UI_STRINGS: Record<string, Record<Locale, string>> = {
  // Common Navigation
  home: { en: 'Home', vi: 'Trang chủ' },
  play: { en: 'Play', vi: 'Bắt đầu' },
  progress: { en: 'Progress', vi: 'Tiến trình' },
  rewards: { en: 'Rewards', vi: 'Phần thưởng' },
  profile: { en: 'Hero Profile', vi: 'Anh hùng' },
  
  // Home Screen
  tagline: { en: 'Kids Typing Adventure', vi: 'Cuộc phiêu lưu gõ phím cho bé' },
  startAdventure: { en: 'Start Adventure!', vi: 'Khám phá ngay!' },
  changeHero: { en: 'Change Hero', vi: 'Đổi anh hùng' },
  myProgress: { en: 'My Progress', vi: 'Thành tích của tớ' },
  forGrownups: { en: 'For Grown-ups', vi: 'Cho phụ huynh' },
  storageAcknowledge: { en: 'Type Quest saves progress on this device. Nothing leaves your browser.', vi: 'Type Quest lưu trữ kết quả trên thiết bị này và không gửi dữ liệu ra ngoài.' },
  gotIt: { en: 'Got it!', vi: 'Tớ đã hiểu!' },

  // Profile Screen
  createHero: { en: 'Create Your Hero', vi: 'Tạo anh hùng của bạn' },
  heroName: { en: 'Hero Name', vi: 'Tên anh hùng' },
  heroNamePlaceholder: { en: 'Enter nickname...', vi: 'Nhập biệt danh...' },
  selectAvatar: { en: 'Pick an Avatar', vi: 'Chọn hình đại diện' },
  selectDifficulty: { en: 'Difficulty Level', vi: 'Mức độ khó' },
  saveHero: { en: 'Save & Start', vi: 'Lưu & Bắt đầu' },
  newHero: { en: 'New Hero', vi: 'Anh hùng mới' },
  maxProfiles: { en: 'That\'s the most heroes we can hold!', vi: 'Đã đạt giới hạn số lượng anh hùng!' },
  nameRequired: { en: 'Your hero needs a name! 😊', vi: 'Anh hùng cần có tên chứ! 😊' },
  nameTooLong: { en: 'Let\'s keep it short and snappy! (Max 16)', vi: 'Tên ngắn gọn thôi nhé bé! (Tối đa 16 ký tự)' },
  avatarLocked: { en: 'Unlock this hero by leveling up!', vi: 'Lên cấp để mở khóa anh hùng này!' },
  clearData: { en: 'Clear My Data', vi: 'Xóa toàn bộ dữ liệu' },
  clearConfirmTitle: { en: 'Clear all progress?', vi: 'Xóa mọi tiến trình?' },
  clearConfirmDesc: { en: 'This will remove your heroes, scores, and badges from this device. This cannot be undone.', vi: 'Hành động này sẽ xóa sạch anh hùng, điểm số và huy hiệu trên thiết bị này và không thể hoàn tác.' },
  cancel: { en: 'Keep Progress', vi: 'Giữ lại' },
  clearEverything: { en: 'Clear Everything', vi: 'Xóa sạch' },

  // World Map
  worlds: { en: 'Adventure Worlds', vi: 'Các thế giới' },
  lockedWorld: { en: 'Reach Level {n} to explore {world}!', vi: 'Đạt Cấp {n} để khám phá {world}!' },
  lockedLevel: { en: 'Finish the last mission to unlock this one!', vi: 'Hoàn thành nhiệm vụ trước để mở khóa nhiệm vụ này!' },
  startMission: { en: 'Start Mission', vi: 'Bắt đầu nhiệm vụ' },
  storyPreview: { en: 'Story Preview', vi: 'Tóm tắt câu chuyện' },
  objective: { en: 'Mission Objective', vi: 'Mục tiêu nhiệm vụ' },

  // Gameplay HUD
  time: { en: 'Time', vi: 'Thời gian' },
  score: { en: 'Score', vi: 'Điểm số' },
  streak: { en: 'Streak', vi: 'Chuỗi' },
  combo: { en: 'Combo!', vi: 'Đỉnh quá!' },
  pause: { en: 'Pause', vi: 'Tạm dừng' },
  resume: { en: 'Resume', vi: 'Tiếp tục' },
  quit: { en: 'Quit Mission', vi: 'Thoát' },
  startText: { en: 'Press SPACE to Start', vi: 'Nhấn PHÍM CÁCH để bắt đầu' },

  // Result Screen
  victory: { en: 'Victory! You completed the mission!', vi: 'Chiến thắng! Bé đã hoàn thành nhiệm vụ!' },
  fail: { en: 'So close! Let\'s try again!', vi: 'Suýt được rồi! Bé thử lại nhé!' },
  nextMission: { en: 'Next Mission', vi: 'Nhiệm vụ tiếp theo' },
  playAgain: { en: 'Play Again', vi: 'Chơi lại' },
  worldMap: { en: 'World Map', vi: 'Bản đồ' },
  levelUp: { en: 'LEVEL UP!', vi: 'LÊN CẤP RỒI!' },
  nowLevel: { en: 'You are now Level {n}! 🎉', vi: 'Bé đã đạt Cấp {n}! 🎉' },
  earnedBadge: { en: 'Unlocked Badge: {name}!', vi: 'Mở khóa huy hiệu: {name}!' },
  quickKeysHint: { en: 'Quick keys:', vi: 'Phím tắt nhanh:' },
  
  // History & Metrics
  noAdventures: { en: 'No adventures yet — your story starts now!', vi: 'Chưa có hành trình nào — câu chuyện của bé bắt đầu từ đây!' },
  roundsPlayed: { en: 'Rounds Played', vi: 'Số lần chơi' },
  avgAccuracy: { en: 'Avg Accuracy', vi: 'Độ chính xác trung bình' },
  avgSpeed: { en: 'Avg Typing Power', vi: 'Tốc độ gõ trung bình' },
  bestScore: { en: 'Best Score', vi: 'Điểm số cao nhất' },
  accuracyTrend: { en: 'Accuracy Trend (Last 10)', vi: 'Xu hướng chính xác (10 lần gần nhất)' },
  speedTrend: { en: 'Typing Power Trend (Last 10)', vi: 'Xu hướng tốc độ gõ (10 lần gần nhất)' },
  date: { en: 'Date', vi: 'Ngày' },
  level: { en: 'Level', vi: 'Mức' },
  outcome: { en: 'Result', vi: 'Kết quả' },
  success: { en: 'Success', vi: 'Thành công' },
  failed: { en: 'Failed', vi: 'Thất bại' },
  details: { en: 'Details', vi: 'Chi tiết' },

  // Achievements Screen
  badgesGridTitle: { en: 'My Badge Collection', vi: 'Bộ sưu tập huy hiệu' },
  unlockedWorldsTitle: { en: 'Unlocked Worlds', vi: 'Các thế giới đã mở' },
  badgesProgress: { en: '{earned} of {total} badges earned', vi: 'Đã đạt {earned} trên {total} huy hiệu' },

  // Adult Portal
  adultTitle: { en: 'Grown-ups Only 🔒', vi: 'Dành riêng cho Phụ huynh 🔒' },
  adultChallenge: { en: 'To enter, please type the year 2026 in numbers:', vi: 'Để tiếp tục, vui lòng nhập năm 2026 bằng số:' },
  adultSuccess: { en: 'Challenge Passed', vi: 'Xác thực thành công' },
  adultFail: { en: 'Incorrect challenge answer.', vi: 'Xác thực chưa đúng.' },

  // Score breakdown labels
  baseScore: { en: 'Completion Points', vi: 'Điểm hoàn thành' },
  accuracyBonus: { en: 'Accuracy Bonus', vi: 'Thưởng chính xác' },
  speedBonus: { en: 'Speed Bonus', vi: 'Thưởng tốc độ' },
  streakBonus: { en: 'Streak Bonus', vi: 'Thưởng chuỗi gõ' },
  timeBonus: { en: 'Remaining Time Bonus', vi: 'Thưởng thời gian dư' },
  totalScore: { en: 'Total Score', vi: 'Tổng điểm' },

  // Settings
  language: { en: 'Language', vi: 'Ngôn ngữ' },
  theme: { en: 'Theme', vi: 'Giao diện' },
  sound: { en: 'Sound Effects', vi: 'Âm thanh' },
  music: { en: 'Background Music', vi: 'Nhạc nền' },
  light: { en: 'Light', vi: 'Sáng' },
  dark: { en: 'Dark', vi: 'Tối' },

  // 3D Map Instructions & HUD
  mapInstructions: {
    en: '🚙 Drive around using Arrow keys/WASD. Stop at a checkpoint and press SPACE or TAB to play!',
    vi: '🚙 Lái xe bằng phím Mũi tên/WASD. Dừng ở checkpoint, nhấn SPACE hoặc TAB để chơi!'
  },
  stoppedAt: {
    en: 'Stopped at: {name}',
    vi: 'Đang dừng ở: {name}'
  },
  pressToPlay: {
    en: 'Press SPACE or TAB to open Briefing!',
    vi: 'Nhấn SPACE hoặc TAB để mở tóm tắt!'
  },
  lockedGate: {
    en: 'Locked! Clear previous missions or increase your level to unlock.',
    vi: 'Đang khóa! Vượt qua các nhiệm vụ trước hoặc tăng cấp độ để mở.'
  },
  variationStandard: {
    en: 'Standard Mission 🏁',
    vi: 'Nhiệm vụ Tiêu chuẩn 🏁'
  },
  variationTimeTrial: {
    en: 'Time Trial ⏱️',
    vi: 'Đua Thời Gian ⏱️'
  },
  variationBoss: {
    en: 'BOSS CHALLENGE 👑',
    vi: 'THỬ THÁCH TRÙM 👑'
  },
  variationSurvival: {
    en: 'Survival Mode 🚨',
    vi: 'Chế độ Sinh Tồn 🚨'
  }
};

export const t = createTranslator<Locale>([COMMON_STRINGS, UI_STRINGS], 'en');
