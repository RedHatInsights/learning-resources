import { bundleRecommendedContent } from './SearchPanel/recommendedContentConfig';

/** Normalize Chrome IDs and catalog labels to the same product identifier. */
export const normalizeBundleId = (id: string): string => {
  const normalized = id.toLowerCase();
  if (normalized === 'rhel') return 'insights';
  if (normalized === 'subscriptions') return 'subscriptions-services';
  return normalized;
};

export const matchesBundle = (left: string, right: string): boolean =>
  normalizeBundleId(left) === normalizeBundleId(right);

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
        ) ||
        Object.prototype.hasOwnProperty.call(
          bundleRecommendedContent,
          normalizeBundleId(bundleId)
        ))
  );
};
