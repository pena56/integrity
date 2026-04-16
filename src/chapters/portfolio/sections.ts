import type { SectionConfig } from '../../types/chapter';

export const heroSection: SectionConfig = {
  id: 'p-hero',
  displayName: 'Hero',
  weaponSlots: ['ws-hero-left', 'ws-hero-right'],
  startingWeapons: ['firewall'],
  waves: [
    {
      // Tutorial wave — single Walker, player learns the typing mechanic
      enemies: [['walker', 1]],
      spawnInterval: 0,
      delayAfterPrevious: 0,
    },
    {
      enemies: [['walker', 2]],
      spawnInterval: 2.5,
      delayAfterPrevious: 6,
    },
    {
      enemies: [['walker', 3]],
      spawnInterval: 2,
      delayAfterPrevious: 8,
    },
  ],
  speedBonusTarget: 60,
};

export const portfolioSections: SectionConfig[] = [heroSection];
