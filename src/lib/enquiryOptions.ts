/** Enquiry constants safe to import from client components. */
export const CALL_TIMES = ["Anytime", "Morning (9am–12pm)", "Afternoon (12pm–4pm)", "Evening (4pm–8pm)"] as const;
export const ENQUIRY_STATUSES = ["new", "contacted", "closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

/** School demo requests (the "Request a Demo" form for schools and principals). */
export const DEMO_ROLES = ["Principal", "Director / Trustee", "Academic coordinator", "HR / Admin", "Teacher", "Other"] as const;
export const DEMO_TEACHER_COUNTS = ["Under 20", "20–50", "51–100", "101–300", "More than 300"] as const;
/** Stored on demo requests in place of a course, so they show up and filter like any other enquiry. */
export const SCHOOL_DEMO_ID = "school-demo";
export const SCHOOL_DEMO_TITLE = "School demo request";
