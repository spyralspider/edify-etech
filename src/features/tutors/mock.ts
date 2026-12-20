import type { Tutor, Subject } from './types';

const SUBJECT_MAP: Record<string, Subject> = {
  'Calculus':        { id: 's1', name: 'Calculus',        icon: 'calculator-outline', variant: 'primary', sortOrder: 1 },
  'Physics':         { id: 's2', name: 'Physics',         icon: 'planet-outline',     variant: 'primary', sortOrder: 2 },
  'Statics':         { id: 's3', name: 'Statics',         icon: 'cube-outline',       variant: 'primary', sortOrder: 3 },
  'Dynamics':        { id: 's4', name: 'Dynamics',        icon: 'rocket-outline',     variant: 'accent',  sortOrder: 4 },
  'Thermodynamics':  { id: 's5', name: 'Thermodynamics',  icon: 'flame-outline',      variant: 'accent',  sortOrder: 5 },
  'CAD':             { id: 's6', name: 'CAD',             icon: 'construct-outline',  variant: 'neutral', sortOrder: 6 },
  'Fluid Mechanics': { id: 's7', name: 'Fluid Mechanics', icon: 'water-outline',      variant: 'accent',  sortOrder: 7 },
  'Chemistry':       { id: 's8', name: 'Chemistry',       icon: 'flask-outline',      variant: 'primary', sortOrder: 8 },
};

export const MOCK_SUBJECTS: Subject[] = Object.values(SUBJECT_MAP).sort((a, b) => a.sortOrder - b.sortOrder);

const subj = (name: string) => SUBJECT_MAP[name];

export const MOCK_TUTORS: Tutor[] = [
  {
    id: 't1', displayName: 'Dr. Bruce Banner', credentials: 'PhD in Structural Engineering',
    tier: 'professional', hourlyRate: 850, rating: 4.9, reviewCount: 127, sessionsCompleted: 127,
    isOnline: true, isVerified: true, professorRatings: ['Dr. Santos', 'Prof. Reyes'],
    subjects: [subj('Statics'), subj('Dynamics')],
  },
  {
    id: 't2', displayName: 'Eggsy Unwin', credentials: 'MSc Mechanical Design',
    tier: 'mentor', hourlyRate: 550, rating: 4.7, reviewCount: 45, sessionsCompleted: 45,
    isOnline: true, isVerified: true, professorRatings: [],
    subjects: [subj('Thermodynamics'), subj('Fluid Mechanics')],
  },
  {
    id: 't3', displayName: 'Gwen Stacy', credentials: 'BS, Chemical Engineering',
    tier: 'peer', hourlyRate: 350, rating: 4.8, reviewCount: 89, sessionsCompleted: 89,
    isOnline: true, isVerified: true, professorRatings: [],
    subjects: [subj('Chemistry'), subj('Physics')],
  },
  {
    id: 't4', displayName: 'Dr. Reed Richards', credentials: 'PhD in Aerospace Engineering',
    tier: 'professional', hourlyRate: 950, rating: 5.0, reviewCount: 203, sessionsCompleted: 203,
    isOnline: true, isVerified: true, professorRatings: ['Dr. Cruz', 'Prof. Villanueva', 'Dr. Mendoza'],
    subjects: [subj('Dynamics'), subj('Fluid Mechanics')],
  },
  {
    id: 't5', displayName: 'Peter Parker', credentials: 'BS Mechanical Engineering (4th Year)',
    tier: 'peer', hourlyRate: 300, rating: 4.6, reviewCount: 32, sessionsCompleted: 32,
    isOnline: true, isVerified: true, professorRatings: [],
    subjects: [subj('Statics'), subj('Dynamics')],
  },
  {
    id: 't6', displayName: 'Tony Stark', credentials: 'MS Electrical Engineering',
    tier: 'mentor', hourlyRate: 700, rating: 4.9, reviewCount: 78, sessionsCompleted: 78,
    isOnline: false, isVerified: true, professorRatings: [],
    subjects: [subj('Physics'), subj('Calculus')],
  },
  {
    id: 't7', displayName: 'Dr. Jane Foster', credentials: 'PhD in Astrophysics',
    tier: 'professional', hourlyRate: 900, rating: 4.8, reviewCount: 91, sessionsCompleted: 91,
    isOnline: true, isVerified: true, professorRatings: ['Dr. Reyes'],
    subjects: [subj('Physics'), subj('Calculus')],
  },
  {
    id: 't8', displayName: 'Shuri Udaku', credentials: 'BS Chemical Engineering (3rd Year)',
    tier: 'peer', hourlyRate: 320, rating: 4.9, reviewCount: 54, sessionsCompleted: 54,
    isOnline: true, isVerified: true, professorRatings: [],
    subjects: [subj('Chemistry'), subj('Physics')],
  },
  {
    id: 't9', displayName: 'Scott Lang', credentials: 'BS Civil Engineering',
    tier: 'peer', hourlyRate: 280, rating: 4.5, reviewCount: 21, sessionsCompleted: 21,
    isOnline: false, isVerified: true, professorRatings: [],
    subjects: [subj('Statics'), subj('CAD')],
  },
  {
    id: 't10', displayName: 'Dr. Stephen Strange', credentials: 'PhD in Mechanical Engineering',
    tier: 'professional', hourlyRate: 1000, rating: 5.0, reviewCount: 156, sessionsCompleted: 156,
    isOnline: true, isVerified: true, professorRatings: ['Dr. Santos', 'Dr. Cruz', 'Prof. Villanueva'],
    subjects: [subj('Thermodynamics'), subj('Fluid Mechanics')],
  },
  {
    id: 't11', displayName: 'Hope Van Dyne', credentials: 'MSc Materials Engineering',
    tier: 'mentor', hourlyRate: 620, rating: 4.8, reviewCount: 63, sessionsCompleted: 63,
    isOnline: true, isVerified: true, professorRatings: [],
    subjects: [subj('Dynamics'), subj('CAD')],
  },
  {
    id: 't12', displayName: 'Michelle Jones', credentials: 'BS Civil Engineering (4th Year)',
    tier: 'peer', hourlyRate: 290, rating: 4.7, reviewCount: 41, sessionsCompleted: 41,
    isOnline: true, isVerified: true, professorRatings: [],
    subjects: [subj('Calculus'), subj('Statics')],
  },
];