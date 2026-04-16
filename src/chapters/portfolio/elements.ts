import type { DegradableElement } from '../../types/entities';

/**
 * Build degradable element instances from the mounted portfolio DOM.
 * Called by ChapterConfig.buildDegradableElements() after worldHtml is injected.
 *
 * Sprint 2: returns empty array — DegradableElement class introduced in Sprint 3.
 * Sprint 3+: wraps each hero element in a DegradableElement with 4 damage stages.
 */
export function buildPortfolioDegradableElements(): DegradableElement[] {
  // TODO(feat/sprint-3): wrap #p-hero-name, #p-hero-title, #p-hero-cta in
  // DegradableElement with 4-stage configs (see docs/CHAPTERS.md for stage contract).
  return [];
}
