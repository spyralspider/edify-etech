export type Role = 'learner' | 'tutor';

export type ProfileGender = 'male' | 'female' | 'prefer_not_to_say';
export type ProfileYearLevel = '1st' | '2nd' | '3rd' | '4th' | '5th+';

export type Profile = {
  id: string;
  role: Role;
  first_name: string;
  last_name: string;
  birthdate: string | null;
  gender: ProfileGender | null;
  university: string | null;
  degree: string | null;
  year_level: ProfileYearLevel | null;
  interests: string[];
  avatar_url: string | null;
  is_verified_student: boolean;
  university_email: string | null;
  university_email_verified: boolean;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
};

export type ProfileUpdate = Partial<
  Pick<
    Profile,
    | 'first_name'
    | 'last_name'
    | 'birthdate'
    | 'gender'
    | 'university'
    | 'degree'
    | 'year_level'
    | 'interests'
    | 'avatar_url'
    | 'university_email'
    | 'onboarding_complete'
  >
>;

export type SignUpMeta = {
  role?: Role;
  first_name?: string;
  last_name?: string;
  gender?: ProfileGender;
};

export type CompleteOnboardingInput = Required<
  Pick<
    Profile,
    | 'first_name'
    | 'last_name'
    | 'birthdate'
    | 'gender'
    | 'university'
    | 'degree'
    | 'year_level'
    | 'interests'
  >
>;
