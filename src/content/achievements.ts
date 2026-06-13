import type { Achievement, BadgeContext } from '../types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-victory',
    name: 'First Rescue',
    nameVi: 'Giải Cứu Đầu Tiên',
    description: 'Win your very first typing mission!',
    descriptionVi: 'Hoàn thành nhiệm vụ gõ phím đầu tiên!',
    icon: 'Trophy',
    rarity: 'bronze',
    unlockRule: (ctx: BadgeContext) => {
      return ctx.session.outcome === 'success';
    }
  },
  {
    id: 'streak-5',
    name: 'Streak Cadet',
    nameVi: 'Tân Binh Chuỗi Gõ',
    description: 'Reach a streak of 5 correct keystrokes in a single round.',
    descriptionVi: 'Đạt chuỗi gõ đúng 5 ký tự liên tiếp.',
    icon: 'Flame',
    rarity: 'bronze',
    unlockRule: (ctx: BadgeContext) => {
      return ctx.session.metrics.bestStreak >= 5;
    }
  },
  {
    id: 'streak-15',
    name: 'Combo Master',
    nameVi: 'Bậc Thầy Combo',
    description: 'Reach a streak of 15 correct keystrokes in a single round.',
    descriptionVi: 'Đạt chuỗi gõ đúng 15 ký tự liên tiếp.',
    icon: 'Zap',
    rarity: 'silver',
    unlockRule: (ctx: BadgeContext) => {
      return ctx.session.metrics.bestStreak >= 15;
    }
  },
  {
    id: 'speed-20',
    name: 'Typing Cadet',
    nameVi: 'Phi Hành Gia Gõ Phím',
    description: 'Reach a typing power of 20 WPM or higher.',
    descriptionVi: 'Đạt tốc độ gõ phím từ 20 từ/phút trở lên.',
    icon: 'Gauge',
    rarity: 'bronze',
    unlockRule: (ctx: BadgeContext) => {
      return ctx.session.metrics.typingPower >= 20;
    }
  },
  {
    id: 'speed-40',
    name: 'Speed Demon',
    nameVi: 'Thần Tốc Gõ Phím',
    description: 'Reach a typing power of 40 WPM or higher.',
    descriptionVi: 'Đạt tốc độ gõ phím từ 40 từ/phút trở lên.',
    icon: 'Rocket',
    rarity: 'silver',
    unlockRule: (ctx: BadgeContext) => {
      return ctx.session.metrics.typingPower >= 40;
    }
  },
  {
    id: 'perfect-aim',
    name: 'Perfect Aim',
    nameVi: 'Thiện Xạ Gõ Phím',
    description: 'Complete a successful mission with 100% accuracy!',
    descriptionVi: 'Hoàn thành nhiệm vụ đạt độ chính xác tuyệt đối 100%!',
    icon: 'Target',
    rarity: 'gold',
    unlockRule: (ctx: BadgeContext) => {
      return ctx.session.outcome === 'success' && ctx.session.metrics.accuracy === 100;
    }
  },
  {
    id: 'star-collector',
    name: 'Star Collector',
    nameVi: 'Nhà Sưu Tập Sao',
    description: 'Earn a total of 10 stars across all levels.',
    descriptionVi: 'Đạt tổng cộng 10 sao ở tất cả các cấp độ.',
    icon: 'Star',
    rarity: 'silver',
    unlockRule: (ctx: BadgeContext) => {
      const totalStars = Object.values(ctx.profile.starsByLevel).reduce((sum: number, stars) => sum + stars, 0);
      // Include current session stars if not updated yet in profile
      return totalStars >= 10;
    }
  },
  {
    id: 'space-conqueror',
    name: 'Space Hero',
    nameVi: 'Anh Hùng Không Gian',
    description: 'Complete all missions in the Space Rescue world.',
    descriptionVi: 'Hoàn thành mọi nhiệm vụ trong thế giới Giải Cứu Không Gian.',
    icon: 'Globe',
    rarity: 'gold',
    unlockRule: (ctx: BadgeContext) => {
      const stars = ctx.profile.starsByLevel;
      // Checks current profile levels for World 1
      return (stars['space-1'] || 0) >= 1 && (stars['space-2'] || 0) >= 1 && (stars['space-3'] || 0) >= 1;
    }
  }
];
