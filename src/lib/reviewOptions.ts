/** Review limits and statuses, safe to import in client components. The data layer is ./reviews. */
export const REVIEW_STATUSES = ["pending", "published", "hidden"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const REVIEW_LIMITS = { text: { min: 30, max: 600 }, roleLine: { min: 2, max: 60 }, place: 80 } as const;
