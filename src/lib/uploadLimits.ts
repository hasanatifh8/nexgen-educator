/**
 * Per-file upload limit, shared by the profile form and the server. Kept at 2 MB so an ID proof plus a CV fit
 * in one request under Vercel's 4.5 MB function body limit. Photos are shrunk in the browser before upload.
 */
export const MAX_UPLOAD_BYTES = 2 * 1024 * 1024;
export const MAX_UPLOAD_LABEL = "2 MB";

/** Passport photos are cropped and compressed in the browser (≈50–150 KB), so 1 MB is a generous ceiling. */
export const MAX_PHOTO_BYTES = 1024 * 1024;
export const MAX_PHOTO_LABEL = "1 MB";

/** PDF notes are uploaded one at a time by admins, so they can use most of Vercel's 4.5 MB request limit. */
export const MAX_NOTE_BYTES = 4 * 1024 * 1024;
export const MAX_NOTE_LABEL = "4 MB";
