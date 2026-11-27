import { useCallback, useEffect, useState } from 'react';
import { Award, Coins } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { DailyRewardsModal, DailyRewardTier } from './components/DailyRewardsModal';
import { GameCanvasView } from './components/GameCanvasView';
import { HowToPlayModal } from './components/HowToPlayModal';
import { LevelSelect } from './components/LevelSelect';
import { MainMenu } from './components/MainMenu';
import { ProfileModal } from './components/ProfileModal';
import { SettingsModal } from './components/SettingsModal';
import { SHOP_ITEMS, ShopItem, ShopModal } from './components/ShopModal';
import { SplashScreen } from './components/SplashScreen';
import { evaluateNewAchievements } from './data/achievements';
import { LEVELS } from './data/levels';
import {
  AchievementDefinition,
  GameScreen,
  GameSettings,
  PlayerProfile,
  PlayerProgress,
  PowerUpType,
} from './types/game';
import { soundEngine } from './utils/audio';
import {
  getTodayDateString,
  loadProgress,
  resetProgressStorage,
  saveProgress,
} from './utils/storage';

const BACKDROP_URL = '/src/assets/images/candy_world_backdrop_1795778750670.jpg';

export default function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [screen, setScreen] = useState<GameScreen>('SPLASH');
  const [activeLevelId, setActiveLevelId] = useState<number>(() => loadProgress().currentLevel);
  const [inGameSettingsOpen, setInGameSettingsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const [achievementToast, setAchievementToast] = useState<AchievementDefinition | null>(null);

  // Sync audio engine & localStorage whenever progress changes
  useEffect(() => {
    saveProgress(progress);
    soundEngine.updateSettings(progress.settings);
  }, [progress]);

  // Evaluate achievements automatically whenever progress updates
  useEffect(() => {
    const { newlyUnlocked, totalBonusCoins } = evaluateNewAchievements(progress);
    if (newlyUnlocked.length > 0) {
      soundEngine.playAchievement();
      setAchievementToast(newlyUnlocked[0]);
      setProgress((prev) => ({
        ...prev,
        coins: prev.coins + totalBonusCoins,
        unlockedAchievements: Array.from(
          new Set([...prev.unlockedAchievements, ...newlyUnlocked.map((a) => a.id)])
        ),
      }));
    }
  }, [progress]);

  useEffect(() => {
    if (!achievementToast) return;
    const timer = window.setTimeout(() => setAchievementToast(null), 3400);
    return () => clearTimeout(timer);
  }, [achievementToast]);

  // Pause background music automatically when browser tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        soundEngine.stopMusic();
      } else if (progress.settings.musicEnabled && screen !== 'SPLASH') {
        soundEngine.startMusic();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [progress.settings.musicEnabled, screen]);

  const unlockAudioAndClick = () => {
    soundEngine.unlock();
    soundEngine.playClick();
  };

  const handleToggleSound = useCallback(() => {
    soundEngine.unlock();
    setProgress((prev) => {
      const currentlyOn = prev.settings.musicEnabled || prev.settings.sfxEnabled;
      const nextVal = !currentlyOn;
      return {
        ...prev,
        settings: {
          ...prev.settings,
          musicEnabled: nextVal,
          sfxEnabled: nextVal,
        },
      };
    });
  }, []);

  const handleUpdateSettings = useCallback((nextSettings: GameSettings) => {
    setProgress((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  }, []);

  const handleSaveProfile = useCallback((profile: PlayerProfile) => {
    soundEngine.playClick();
    setProgress((prev) => ({
      ...prev,
      profile,
    }));
  }, []);

  const handleResetProgress = useCallback(() => {
    const fresh = resetProgressStorage();
    setProgress(fresh);
    setActiveLevelId(1);
    soundEngine.playClick();
  }, []);

  const handleStartLevel = useCallback((levelId: number) => {
    unlockAudioAndClick();
    const clamped = Math.max(1, Math.min(LEVELS.length, levelId));
    setActiveLevelId(clamped);
    setProgress((prev) => ({
      ...prev,
      currentLevel: clamped,
    }));
    setInGameSettingsOpen(false);
    setScreen('PLAYING');
  }, []);

  const handleRecordGameplayStats = useCallback(
    (stats: {
      poppedDelta?: number;
      combo?: number;
      dropCount?: number;
      rainbowUsed?: boolean;
      score?: number;
    }) => {
      setProgress((prev) => ({
        ...prev,
        totalPopped: prev.totalPopped + (stats.poppedDelta || 0),
        achievementStats: {
          ...prev.achievementStats,
          maxCombo: Math.max(prev.achievementStats.maxCombo, stats.combo || 0),
          maxDropInShot: Math.max(prev.achievementStats.maxDropInShot, stats.dropCount || 0),
          rainbowsUsed: prev.achievementStats.rainbowsUsed + (stats.rainbowUsed ? 1 : 0),
          bestSingleLevelScore: Math.max(
            prev.achievementStats.bestSingleLevelScore,
            stats.score || 0
          ),
        },
      }));
    },
    []
  );

  const handleLevelComplete = useCallback(
    (result: {
      levelId: number;
      score: number;
      stars: number;
      poppedCount: number;
      maxCombo: number;
      coinsEarned: number;
    }) => {
      setProgress((prev) => {
        const nextUnlocked = Math.min(
          LEVELS.length,
          Math.max(prev.unlockedLevel, result.levelId + 1)
        );
        const prevStars = prev.levelStars[result.levelId] || 0;
        const prevBest = prev.levelBestScores[result.levelId] || 0;
        const nextStarsMap = {
          ...prev.levelStars,
          [result.levelId]: Math.max(prevStars, result.stars),
        };
        const completedLevels = Array.from(
          new Set([...prev.completedLevels, result.levelId])
        );
        const threeStarLevels = Object.values(nextStarsMap).filter((s) => s >= 3).length;

        return {
          ...prev,
          coins: prev.coins + result.coinsEarned,
          highScore: Math.max(prev.highScore, result.score),
          unlockedLevel: nextUnlocked,
          currentLevel:
            result.levelId < LEVELS.length ? result.levelId + 1 : result.levelId,
          completedLevels,
          levelStars: nextStarsMap,
          levelBestScores: {
            ...prev.levelBestScores,
            [result.levelId]: Math.max(prevBest, result.score),
          },
          achievementStats: {
            ...prev.achievementStats,
            maxCombo: Math.max(prev.achievementStats.maxCombo, result.maxCombo),
            bestSingleLevelScore: Math.max(
              prev.achievementStats.bestSingleLevelScore,
              result.score
            ),
            threeStarLevels,
            completedLevelsCount: completedLevels.length,
          },
        };
      });
    },
    []
  );

  const handleConsumePowerUp = useCallback((type: PowerUpType) => {
    setProgress((prev) => ({
      ...prev,
      powerUpInventory: {
        ...prev.powerUpInventory,
        [type]: Math.max(0, prev.powerUpInventory[type] - 1),
      },
    }));
  }, []);

  const handleGrantRandomPowerUp = useCallback((): PowerUpType => {
    const types: PowerUpType[] = [
      'rainbow',
      'bomb',
      'fire',
      'lightning',
      'extraShots',
      'colorChanger',
    ];
    const chosen = types[Math.floor(Math.random() * types.length)];
    setProgress((prev) => ({
      ...prev,
      powerUpInventory: {
        ...prev.powerUpInventory,
        [chosen]: prev.powerUpInventory[chosen] + 1,
      },
    }));
    return chosen;
  }, []);

  const handleClaimDailyReward = useCallback((tier: DailyRewardTier) => {
    soundEngine.unlock();
    soundEngine.playCoin();
    const today = getTodayDateString();
    setProgress((prev) => {
      const nextStreak = (prev.dailyRewards.streak % 7) + 1;
      const inv = { ...prev.powerUpInventory };
      if (tier.day === 7) {
        inv.rainbow += 2;
        inv.bomb += 2;
        inv.fire += 2;
        inv.lightning += 2;
        inv.extraShots += 2;
        inv.colorChanger += 2;
      } else if (tier.powerUp) {
        inv[tier.powerUp] += tier.powerUpQty || 1;
      }
      return {
        ...prev,
        coins: prev.coins + tier.coins,
        powerUpInventory: inv,
        dailyRewards: {
          lastClaimDate: today,
          streak: nextStreak,
          totalClaimed: prev.dailyRewards.totalClaimed + 1,
        },
      };
    });
  }, []);

  const handleBuyShopItem = useCallback((item: ShopItem) => {
    const verified = SHOP_ITEMS.find((i) => i.id === item.id);
    if (!verified) return;
    soundEngine.unlock();
    soundEngine.playCoin();

    setProgress((prev) => {
      if (prev.coins < verified.price) return prev;
      const inv = { ...prev.powerUpInventory };
      if (verified.id === 'bundle') {
        inv.rainbow += 1;
        inv.bomb += 1;
        inv.fire += 1;
        inv.lightning += 1;
        inv.extraShots += 1;
        inv.colorChanger += 1;
      } else {
        inv[verified.id] += 1;
      }
      return {
        ...prev,
        coins: prev.coins - verified.price,
        powerUpInventory: inv,
      };
    });
  }, []);

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-gradient-to-b from-[#331a66] via-[#5c2578] to-[#26114d]">
      {/* Illustrated Magical Candy World Sky Backdrop */}
      {!backdropFailed && (
        <img
          src={BACKDROP_URL}
          alt="Magical candy kingdom sky backdrop"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
        />
      )}

      {/* Subtle atmospheric contrast vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.04) 0%, rgba(22,8,48,0.48) 100%)',
        }}
      />

      {/* Global Achievement Unlocked Toast */}
      {achievementToast && (
        <div className="animate-pop-in pointer-events-none fixed top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-2xl border border-amber-300/70 bg-[#1f1040]/95 px-4 py-2.5 shadow-[0_10px_30px_rgba(251,191,36,0.35)] backdrop-blur-md">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500">
            <Award className="h-5 w-5 text-white" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
              Achievement Unlocked!
            </div>
            <div className="font-display text-sm font-bold text-white">
              {achievementToast.title}
            </div>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-amber-400/20 px-2.5 py-1 text-xs font-bold text-amber-200 border border-amber-300/35">
            <Coins className="h-3.5 w-3.5 text-amber-300" />
            <span className="font-mono-num">+{achievementToast.rewardCoins}</span>
          </div>
        </div>
      )}

      {screen === 'SPLASH' && (
        <SplashScreen
          onComplete={() => {
            soundEngine.unlock();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'MENU' && (
        <MainMenu
          progress={progress}
          onPlayNow={() => handleStartLevel(progress.currentLevel)}
          onOpenLevels={() => {
            unlockAudioAndClick();
            setScreen('LEVELS');
          }}
          onOpenDailyRewards={() => {
            unlockAudioAndClick();
            setScreen('DAILY_REWARDS');
          }}
          onOpenShop={() => {
            unlockAudioAndClick();
            setScreen('SHOP');
          }}
          onOpenAchievements={() => {
            unlockAudioAndClick();
            setScreen('ACHIEVEMENTS');
          }}
          onOpenHowToPlay={() => {
            unlockAudioAndClick();
            setScreen('HOW_TO_PLAY');
          }}
          onOpenSettings={() => {
            unlockAudioAndClick();
            setScreen('SETTINGS');
          }}
          onOpenProfile={() => {
            unlockAudioAndClick();
            setProfileOpen(true);
          }}
          onToggleSound={handleToggleSound}
        />
      )}

      {screen === 'LEVELS' && (
        <LevelSelect
          progress={progress}
          onSelectLevel={handleStartLevel}
          onBack={() => {
            unlockAudioAndClick();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'DAILY_REWARDS' && (
        <DailyRewardsModal
          progress={progress}
          onClaim={handleClaimDailyReward}
          onClose={() => {
            unlockAudioAndClick();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'SHOP' && (
        <ShopModal
          progress={progress}
          onBuy={handleBuyShopItem}
          onClose={() => {
            unlockAudioAndClick();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'ACHIEVEMENTS' && (
        <AchievementsModal
          progress={progress}
          onClose={() => {
            unlockAudioAndClick();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'HOW_TO_PLAY' && (
        <HowToPlayModal
          onClose={() => {
            unlockAudioAndClick();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'SETTINGS' && (
        <SettingsModal
          settings={progress.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => {
            unlockAudioAndClick();
            setScreen('MENU');
          }}
        />
      )}

      {screen === 'PLAYING' && (
        <GameCanvasView
          key={activeLevelId}
          levelId={activeLevelId}
          progress={progress}
          onLevelComplete={handleLevelComplete}
          onRecordGameplayStats={handleRecordGameplayStats}
          onConsumePowerUp={handleConsumePowerUp}
          onGrantRandomPowerUp={handleGrantRandomPowerUp}
          onSelectLevel={handleStartLevel}
          onOpenLevels={() => {
            unlockAudioAndClick();
            setInGameSettingsOpen(false);
            setScreen('LEVELS');
          }}
          onOpenSettings={() => {
            unlockAudioAndClick();
            setInGameSettingsOpen(true);
          }}
          onToggleSound={handleToggleSound}
          onMainMenu={() => {
            unlockAudioAndClick();
            setInGameSettingsOpen(false);
            setScreen('MENU');
          }}
          isSettingsModalOpen={inGameSettingsOpen}
        />
      )}

      {screen === 'PLAYING' && inGameSettingsOpen && (
        <SettingsModal
          isModal
          settings={progress.settings}
          onUpdateSettings={handleUpdateSettings}
          onResetProgress={handleResetProgress}
          onClose={() => {
            unlockAudioAndClick();
            setInGameSettingsOpen(false);
          }}
        />
      )}

      {profileOpen && (
        <ProfileModal
          progress={progress}
          onSaveProfile={handleSaveProfile}
          onClose={() => setProfileOpen(false)}
        />
      )}
    </main>
  );
}
