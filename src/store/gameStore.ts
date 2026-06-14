import { create } from 'zustand';
import type { GameScreen, ActiveRoundState, Level, Mission, TypingPrompt, Locale, SoundSettings } from '../types';
import { WORLDS } from '../content/worlds';
import { PROMPT_BANK } from '../content/prompts';
import { validateInput } from '../engine/validation';
import { buildRoundSession } from '../engine/result';
import { useProfileStore } from './profileStore';
import { AudioManager } from '../utils/audio';
import { trackEvent } from '../utils/analytics';

interface GameState {
  screen: GameScreen;
  activeRound: ActiveRoundState | null;
  selectedWorldId: string | null;
  selectedLevelId: string | null;

  // Actions
  setScreen: (screen: GameScreen) => void;
  selectWorld: (worldId: string | null) => void;
  selectLevel: (levelId: string | null) => void;
  startRound: (level: Level, lang: Locale) => void;
  pauseRound: () => void;
  resumeRound: () => void;
  quitRound: () => void;
  tickTimer: () => void;
  handleInputUpdate: (inputValue: string, prevInputValue: string, relaxedMode: boolean) => void;
}

// Helper to construct a mission for a level from static content
function generateMission(level: Level, lang: Locale): Mission {
  const world = WORLDS.find((w) => w.id === level.worldId)!;
  
  // 1. Get localized story templates
  let storySetup = '';
  let storySetupVi = '';
  let objective = '';
  let objectiveVi = '';
  let successText = '';
  let successTextVi = '';
  let failText = '';
  let failTextVi = '';

  switch (world.template) {
    case 'space-rescue':
      storySetup = 'The space pet is drifting away in the cosmic dust!';
      storySetupVi = 'Thú cưng vũ trụ đang bị trôi giạt giữa bụi tinh vân!';
      objective = `Type ${level.targetPrompts} prompts before the oxygen runs out!`;
      objectiveVi = `Gõ đúng ${level.targetPrompts} cụm từ trước khi hết dưỡng khí oxy!`;
      successText = 'Star pet saved! Your rocket ship guided them home safely!';
      successTextVi = 'Đã giải cứu thành công! Phi thuyền đã đưa thú cưng về nhà an toàn!';
      failText = 'Oxygen empty! Try again to rescue your space pet!';
      failTextVi = 'Hết dưỡng khí oxy rồi! Bé hãy thử lại để cứu bạn thú cưng nhé!';
      break;
    case 'jungle-run':
      storySetup = 'A gap in the jungle bridge lies ahead!';
      storySetupVi = 'Cây cầu gỗ rừng rậm bị gãy một khoảng lớn phía trước!';
      objective = `Type ${level.targetPrompts} prompts to jump the platforms and repair the bridge!`;
      objectiveVi = `Gõ đúng ${level.targetPrompts} cụm từ để nhảy qua các vách đá và xây cầu!`;
      successText = 'Bridge repaired! You crossed the jungle safely!';
      successTextVi = 'Cây cầu đã được dựng xong! Bé đã vượt qua rừng sâu an toàn!';
      failText = 'So close! Try again to build the bridge and escape!';
      failTextVi = 'Tiếc quá! Bé thử lại để xây xong cây cầu và đi tiếp nhé!';
      break;
    case 'ocean-quest':
      storySetup = 'Plastic pollution is suffocating the ocean coral reef!';
      storySetupVi = 'Rác thải nhựa đang làm ô nhiễm rặng san hô đại dương!';
      objective = `Type ${level.targetPrompts} prompts to clean the reef and free the sea creatures!`;
      objectiveVi = `Gõ đúng ${level.targetPrompts} cụm từ để dọn sạch rác và cứu các bạn rùa!`;
      successText = 'Reef cleaned! Sea creatures are swimming happily again!';
      successTextVi = 'San hô đã sạch đẹp! Các bạn sinh vật biển lại bơi lội vui vẻ!';
      failText = 'The tide rose too high! Try again to clean the reef!';
      failTextVi = 'Thủy triều đã dâng lên quá cao! Bé thử lại để dọn dẹp san hô nhé!';
      break;
    case 'castle-quest':
      storySetup = 'The castle riddle gate is locked, and a baby dragon is crying!';
      storySetupVi = 'Cổng câu đố lâu đài đang khóa và bé rồng con đang khóc nhè!';
      objective = `Type ${level.targetPrompts} runes to unlock doors and calm the baby dragon!`;
      objectiveVi = `Gõ đúng ${level.targetPrompts} câu thần chú để mở cửa lâu đài dỗ dành bé rồng!`;
      successText = 'Doors unlocked! The baby dragon is sleeping happily!';
      successTextVi = 'Cửa lâu đài đã mở! Bé rồng con đã đi ngủ ngoan rồi!';
      failText = 'Magic spell expired! Try again to solve the riddle!';
      failTextVi = 'Thần chú hết hiệu lực rồi! Bé hãy thử lại để giải câu đố nhé!';
      break;
    case 'dino-dash':
      storySetup = 'A volcanic eruption is sending lava flows towards the dinosaur nests!';
      storySetupVi = 'Núi lửa phun trào đang đẩy dòng nham thạch nóng về phía tổ trứng khủng long!';
      objective = `Type ${level.targetPrompts} prompts to run fast and protect the eggs!`;
      objectiveVi = `Gõ đúng ${level.targetPrompts} cụm từ để chạy thật nhanh và cứu ổ trứng nhé!`;
      successText = 'Dinosaur eggs saved! You outran the volcanic lava flow!';
      successTextVi = 'Ổ trứng khủng long đã an toàn! Bé đã chạy nhanh hơn dòng nham thạch!';
      failText = 'Lava reached the nest! Try again to carry the eggs to safety!';
      failTextVi = 'Nham thạch đã tràn qua mất rồi! Bé thử lại để đưa ổ trứng đến nơi an toàn nhé!';
      break;
    case 'cyber-city':
      storySetup = 'The central AI core has been infected with a firewall block!';
      storySetupVi = 'Lõi AI trung tâm đang bị lây nhiễm bởi mã khóa tường lửa!';
      objective = `Type ${level.targetPrompts} lines of code to override security and reboot the core!`;
      objectiveVi = `Gõ đúng ${level.targetPrompts} dòng mã để vượt qua bảo mật và khởi động lại lõi!`;
      successText = 'System override complete! The AI core is clean and active!';
      successTextVi = 'Ghi đè hệ thống thành công! Lõi AI đã sạch và hoạt động bình thường!';
      failText = 'Connection lost! Firewall blocked our hacking signal!';
      failTextVi = 'Mất kết nối rồi! Tường lửa đã chặn tín hiệu bẻ khóa của chúng ta!';
      break;
  }

  // 2. Select prompts from prompt bank
  const pool = PROMPT_BANK[lang][level.tier];
  
  // Shuffle and pick targetPrompts prompts
  const shuffled = [...pool].sort(() => 0.5 - Math.random());
  const selectedPromptsText = shuffled.slice(0, level.targetPrompts);

  // Generate parallel Vietnamese prompts for matching if lang is 'en', and vice versa
  const crossPool = PROMPT_BANK[lang === 'en' ? 'vi' : 'en'][level.tier];
  const shuffledCross = [...crossPool].sort(() => 0.5 - Math.random());

  const prompts: TypingPrompt[] = selectedPromptsText.map((text, idx) => {
    return {
      id: `prompt_${idx}`,
      tier: level.tier,
      text: lang === 'en' ? text : (shuffledCross[idx] || text),
      textVi: lang === 'vi' ? text : (shuffledCross[idx] || text),
    };
  });

  return {
    level,
    storySetup: lang === 'en' ? storySetup : storySetupVi,
    storySetupVi,
    objective: lang === 'en' ? objective : objectiveVi,
    objectiveVi,
    successText: lang === 'en' ? successText : successTextVi,
    successTextVi,
    failText: lang === 'en' ? failText : failTextVi,
    failTextVi,
    prompts,
  };
}

export const useGameStore = create<GameState>((set, get) => ({
  screen: 'home',
  activeRound: null,
  selectedWorldId: 'space',
  selectedLevelId: 'space-1',

  setScreen: (screen) => set({ screen }),
  
  selectWorld: (worldId) => set({ selectedWorldId: worldId }),
  
  selectLevel: (levelId) => set({ selectedLevelId: levelId }),

  startRound: (level, lang) => {
    const mission = generateMission(level, lang);
    const firstPrompt = mission.prompts[0];

    const validation = validateInput(firstPrompt.text, '', false);

    // Track round start
    trackEvent('game_round_start', {
      world_id: level.worldId,
      level_id: level.id,
      difficulty_tier: level.tier,
      time_limit_sec: level.timeLimitSec,
    });

    set({
      screen: 'gameplay',
      activeRound: {
        mission,
        promptIndex: 0,
        cells: validation.cells,
        cursor: 0,
        remainingSec: level.timeLimitSec,
        tally: { total: 0, correct: 0, incorrect: 0 },
        currentStreak: 0,
        bestStreak: 0,
        wordsTyped: 0,
        status: 'briefing', // Starts in story briefing mode
        correctKeystrokeTimestamps: [],
      },
    });
  },

  pauseRound: () => {
    const round = get().activeRound;
    if (round && round.status === 'active') {
      set({
        activeRound: { ...round, status: 'paused' },
      });
    }
  },

  resumeRound: () => {
    const round = get().activeRound;
    if (round && round.status === 'paused') {
      set({
        activeRound: { ...round, status: 'active' },
      });
    }
  },

  quitRound: () => {
    set({
      activeRound: null,
      screen: 'worldmap',
    });
  },

  tickTimer: () => {
    const round = get().activeRound;
    if (!round || round.status !== 'active') return;

    const newRemaining = Math.max(round.remainingSec - 1, 0);
    const hasExpired = newRemaining === 0;

    if (hasExpired) {
      // Trigger timeout fail
      const activeProfile = useProfileStore.getState().getActiveProfile()!;
      const profileHistory = useProfileStore.getState().history;

      const completedSession = buildRoundSession({
        profileId: activeProfile.id,
        level: round.mission.level,
        worldId: round.mission.level.worldId,
        missionName: round.mission.level.title,
        startedAt: Date.now() - (round.mission.level.timeLimitSec * 1000),
        endedAt: Date.now(),
        outcome: 'fail',
        keystrokes: round.tally,
        promptsCompleted: round.promptIndex,
        wordsTyped: round.wordsTyped,
        remainingSec: 0,
        bestStreak: round.bestStreak,
        correctKeystrokeTimestamps: round.correctKeystrokeTimestamps,
        profile: activeProfile,
        history: profileHistory,
      });

      // Play synthesized fail drone
      const soundSettings: SoundSettings = activeProfile?.soundSettings || {
        sfxVolume: 1,
        bgmVolume: 1,
        muted: false,
        bgmEnabled: true,
        bgmTheme: 'nintendo' as const,
        textEffectsEnabled: true,
        selectedEffect: 'sparkle' as const,
      };
      AudioManager.playFail(soundSettings);


      // Save to profile store
      useProfileStore.getState().addRoundSession(completedSession);

      // Track round failure
      trackEvent('game_round_end', {
        world_id: completedSession.worldId,
        level_id: completedSession.levelId,
        outcome: 'fail',
        stars: completedSession.stars,
        wpm: completedSession.metrics.typingPower,
        accuracy: completedSession.metrics.accuracy,
        score: completedSession.score.total,
        best_streak: completedSession.metrics.bestStreak,
        duration_sec: Math.round((completedSession.endedAt - completedSession.startedAt) / 1000),
      });

      set({
        screen: 'result',
        activeRound: {
          ...round,
          remainingSec: 0,
          status: 'fail',
        },
      });
    } else {
      set({
        activeRound: {
          ...round,
          remainingSec: newRemaining,
        },
      });
    }
  },

  handleInputUpdate: (inputValue, prevInputValue, relaxedMode) => {
    const round = get().activeRound;
    if (!round || round.status !== 'active') return;

    const currentPrompt = round.mission.prompts[round.promptIndex];
    const validation = validateInput(currentPrompt.text, inputValue, relaxedMode);

    // Keystroke Difference Analysis
    const newLength = inputValue.length;
    const oldLength = prevInputValue.length;

    let tally = { ...round.tally };
    let currentStreak = round.currentStreak;
    let bestStreak = round.bestStreak;
    const correctKeystrokeTimestamps = [...round.correctKeystrokeTimestamps];

    const activeProfile = useProfileStore.getState().getActiveProfile();
    const soundSettings: SoundSettings = activeProfile?.soundSettings || {
      sfxVolume: 1,
      bgmVolume: 1,
      muted: false,
      bgmEnabled: true,
      bgmTheme: 'nintendo' as const,
      textEffectsEnabled: true,
      selectedEffect: 'sparkle' as const,
    };


    if (newLength > oldLength) {
      // Keystroke(s) added
      for (let i = oldLength; i < newLength; i++) {
        tally.total++;
        const expected = currentPrompt.text[i];
        const typed = inputValue[i];
        
        // Mismatch check helper
        const isCorrect = expected && typed && (relaxedMode 
          ? expected.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase() === typed.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
          : expected.toLowerCase() === typed.toLowerCase()
        );

        if (isCorrect) {
          tally.correct++;
          currentStreak++;
          bestStreak = Math.max(bestStreak, currentStreak);
          correctKeystrokeTimestamps.push(Date.now());
          
          // Play tick SFX
          AudioManager.playCorrect(soundSettings);

          // Check for combo/milestone sound (every 5 streak keys)
          if (currentStreak > 0 && currentStreak % 5 === 0) {
            AudioManager.playCombo(soundSettings);
          }
        } else {
          tally.incorrect++;
          currentStreak = 0; // Streak breaks on mistype
          
          // Play buzz SFX
          AudioManager.playIncorrect(soundSettings);
        }
      }
    }

    if (validation.isComplete) {
      // Calculate words typed in this prompt (words split by space)
      const wordCount = currentPrompt.text.split(/\s+/).filter(Boolean).length;
      const totalWordsTyped = round.wordsTyped + wordCount;

      const isFinalPrompt = round.promptIndex + 1 === round.mission.level.targetPrompts;

      if (isFinalPrompt) {
        // ROUND SUCCESS!
        const activeProfile = useProfileStore.getState().getActiveProfile()!;
        const profileHistory = useProfileStore.getState().history;

        const completedSession = buildRoundSession({
          profileId: activeProfile.id,
          level: round.mission.level,
          worldId: round.mission.level.worldId,
          missionName: round.mission.level.title,
          startedAt: Date.now() - ((round.mission.level.timeLimitSec - round.remainingSec) * 1000),
          endedAt: Date.now(),
          outcome: 'success',
          keystrokes: tally,
          promptsCompleted: round.promptIndex + 1,
          wordsTyped: totalWordsTyped,
          remainingSec: round.remainingSec,
          bestStreak,
          correctKeystrokeTimestamps,
          profile: activeProfile,
          history: profileHistory,
        });

        // Play victory chime and trigger profile save
        AudioManager.playSuccess(soundSettings);
        useProfileStore.getState().addRoundSession(completedSession);

        // Track round success
        trackEvent('game_round_end', {
          world_id: completedSession.worldId,
          level_id: completedSession.levelId,
          outcome: 'success',
          stars: completedSession.stars,
          wpm: completedSession.metrics.typingPower,
          accuracy: completedSession.metrics.accuracy,
          score: completedSession.score.total,
          best_streak: completedSession.metrics.bestStreak,
          duration_sec: Math.round((completedSession.endedAt - completedSession.startedAt) / 1000),
        });

        // Also track any newly unlocked badges/achievements
        if (completedSession.badgesEarned && completedSession.badgesEarned.length > 0) {
          completedSession.badgesEarned.forEach((badgeId) => {
            trackEvent('badge_unlock', {
              badge_id: badgeId,
            });
          });
        }

        set({
          screen: 'result',
          activeRound: {
            ...round,
            cells: validation.cells,
            cursor: validation.cursor,
            tally,
            currentStreak,
            bestStreak,
            wordsTyped: totalWordsTyped,
            status: 'success',
            correctKeystrokeTimestamps,
          },
        });
      } else {
        // Advance to next prompt
        const nextPromptIndex = round.promptIndex + 1;
        const nextPrompt = round.mission.prompts[nextPromptIndex];
        const nextValidation = validateInput(nextPrompt.text, '', relaxedMode);

        // Clear textarea value in UI via callbacks/states
        set({
          activeRound: {
            ...round,
            promptIndex: nextPromptIndex,
            cells: nextValidation.cells,
            cursor: 0,
            tally,
            currentStreak,
            bestStreak,
            wordsTyped: totalWordsTyped,
            correctKeystrokeTimestamps,
          },
        });
      }
    } else {
      // Just update current prompt typing validation layout
      set({
        activeRound: {
          ...round,
          cells: validation.cells,
          cursor: validation.cursor,
          tally,
          currentStreak,
          bestStreak,
          correctKeystrokeTimestamps,
        },
      });
    }
  },
}));
