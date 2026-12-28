// @power-seo/preview — Pixel-Width Truncation Utility
// ----------------------------------------------------------------------------

import { calculatePixelWidth } from '@power-seo/core';

const segmenter =
  typeof Intl.Segmenter === 'function'
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : undefined;

export interface TruncateResult {
  text: string;
  truncated: boolean;
}

/**
 * Truncate text at a pixel-width boundary using Google SERP font metrics.
 * Appends "..." if truncated, accounting for the ellipsis pixel cost.
 */
export function truncateAtPixelWidth(text: string, maxPixels: number): TruncateResult {
  if (!text) {
    return { text: '', truncated: false };
  }

  const ellipsis = '...';
  // Accumulate hundredths of a pixel so an exact fit stays within the budget.
  const ellipsisWidth = Math.round(calculatePixelWidth(ellipsis) * 100);
  let width = 0;
  let end = 0;

  // Older runtimes without Segmenter can still iterate by code point.
  for (const part of segmenter?.segment(text) ?? text) {
    const grapheme = typeof part === 'string' ? part : part.segment;
    width += Math.round(calculatePixelWidth(grapheme) * 100);
    if (width / 100 > maxPixels) {
      return { text: text.slice(0, end) + ellipsis, truncated: true };
    }
    if ((width + ellipsisWidth) / 100 <= maxPixels) {
      end += grapheme.length;
    }
  }

  return { text, truncated: false };
}
