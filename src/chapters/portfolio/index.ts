import worldHtml from './world.html?raw';
import worldCss from './world.css?raw';
import { buildPortfolioDegradableElements } from './elements';
import { portfolioSections } from './sections';
import { portfolioUpgrades } from './upgrades';
import type { ChapterConfig } from '../../types/chapter';

export const portfolioChapter: ChapterConfig = {
  id: 'portfolio',
  title: 'The Portfolio',
  description: 'Defend Alex Morgan\'s portfolio from rogue machine bots.',
  sections: portfolioSections,
  upgrades: portfolioUpgrades,
  worldHtml,
  worldCss,
  buildDegradableElements: buildPortfolioDegradableElements,
  audioTheme: 'portfolio',
};
