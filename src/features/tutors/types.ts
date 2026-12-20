export type TutorTier = 'professional' | 'mentor' | 'peer';

export type Subject = {
  id: string;
  name: string;
  icon: string;
  variant: 'primary' | 'accent' | 'neutral';
  sortOrder: number;
};

export type Tutor = {
  id: string;
  displayName: string;
  credentials: string;
  bio?: string;
  tier: TutorTier;
  hourlyRate: number;
  rating: number;
  reviewCount: number;
  sessionsCompleted: number;
  isOnline: boolean;
  isVerified: boolean;
  avatarUrl?: string;
  professorRatings: string[];
  subjects: Subject[];
};