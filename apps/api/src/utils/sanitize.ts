import type { RowDataPacket } from 'mysql2';

export interface DbUser extends RowDataPacket {
  id: number;
  nickname: string;
  email: string;
  password: string;
  join_date: string | Date;
  hours_spent: number | null;
  xp_points: number | null;
  learned_words: number | null;
  streak: number | null;
  last_activity: string | Date | null;
  user_language: string | null;
  total_time_seconds: number | null;
  theme_color: string | null;
}

export interface SafeUser {
  id: number;
  nickname: string;
  email: string;
  join_date: string | Date;
  hours_spent: number;
  xp_points: number;
  learned_words: number;
  streak: number;
  last_activity: string | Date | null;
  user_language: string;
  total_time_seconds: number;
  theme_color: string;
}

export function sanitizeUser(user: DbUser): SafeUser {
  const { password: _removed, ...rest } = user;
  return {
    ...rest,
    hours_spent: rest.hours_spent ?? 0,
    xp_points: rest.xp_points ?? 0,
    learned_words: rest.learned_words ?? 0,
    streak: rest.streak ?? 0,
    user_language: rest.user_language ?? 'en',
    total_time_seconds: rest.total_time_seconds ?? 0,
    theme_color: rest.theme_color ?? '#00da50',
  };
}
