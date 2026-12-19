// Values below mirror the Spring Boot backend enums (models/*.java).
export const ROLES = { CANDIDATE: 'CANDIDATE', EMPLOYER: 'EMPLOYER' };

// ApplicationStatus
export const APPLICATION_STATUSES = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED', 'WITHDRAWN'];
// Statuses an employer can move an application to (see ApplicationController).
export const JOB_TYPES = ['FULL_TIME', 'INTERNSHIP', 'CONTRACT'];
export const WORK_MODES = ['REMOTE', 'HYBRID', 'ONSITE'];

export const EMPLOYER_SETTABLE_STATUSES = ['SCREENING', 'INTERVIEW', 'OFFER', 'REJECTED'];
// Linear pipeline used for the progress visual; REJECTED / WITHDRAWN are terminal states.
export const PIPELINE = ['APPLIED', 'SCREENING', 'INTERVIEW', 'OFFER'];

// InterviewStatus
export const INTERVIEW_STATUSES = ['SCHEDULED', 'COMPLETED', 'CANCELLED'];

// The backend has no notification API. Flip this and add services/notificationService.js when one exists.
export const NOTIFICATIONS_SUPPORTED = false;

export const GOOGLE_MAPS_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

export const PAGE_SIZE = 10;
export const TOKEN_KEY = 'evanzoflow.token';
export const SIDEBAR_KEY = 'evanzoflow.sidebar.collapsed';
