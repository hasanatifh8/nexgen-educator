import { AI_COURSE, AI_PROGRAM } from "./aiEngineer";
import { DA_COURSE, DA_PROGRAM } from "./dataAnalyst";
import { SE_COURSE, SE_PROGRAM } from "./softwareEngineer";

/**
 * The first Role-Ready Tracks (December 2026), picked from LinkedIn’s Jobs on the Rise India 2026 list and fresher
 * hiring data: Software Engineer (#3), AI Engineer (#2) and Data Analyst. They ship as “Starting soon”, so they are
 * listed with a waitlist until an admin opens them (once interviewers are lined up).
 *
 * SOC Analyst and Agentic AI were added later as their own catalog packs (see catalogStore.ts), so they are not here: this
 * pack has already been installed on the live site, and packs are only ever installed once.
 */
export const ROLE_TRACK_PROGRAMS = [SE_PROGRAM, DA_PROGRAM, AI_PROGRAM];
export const ROLE_TRACK_COURSES = [SE_COURSE, DA_COURSE, AI_COURSE];
