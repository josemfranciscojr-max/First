export type MoodKey =
  | "great"
  | "happy"
  | "okay"
  | "tired"
  | "anxious"
  | "sad"
  | "upset"
  | "sick";

export interface Entry {
  id: string;
  mood: MoodKey;
  note: string;
  needs: string[];
  createdAt: string; // ISO timestamp
}

export interface NewEntryInput {
  mood: MoodKey;
  note?: string;
  needs?: string[];
}
