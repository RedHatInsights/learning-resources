import { bundleRecommendedContent } from './SearchPanel/recommendedContentConfig';

/** Whether the current page has a product that can be used by the switcher. */
export const hasBundleScope = (
  bundleId: string,
  availableBundles: { id: string; title: string }[]
): boolean => {
  const bundle = availableBundles.find((item) => item.id === bundleId);
  const name = (bundle?.title || bundleId).toLowerCase();
  return Boolean(
    bundleId &&
      name !== 'home' &&
      name !== 'landing' &&
      (bundle ||
        Object.prototype.hasOwnProperty.call(
          bundleRecommendedContent,
          bundleId
        ))
  );
};
