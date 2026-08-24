import { MoodKey } from "./types";

export interface MoodDef {
  key: MoodKey;
  emoji: string;
  label: string;
  /** true if this mood should trigger an urgent look on the dashboard */
  flag: boolean;
  color: string; // tailwind classes for the badge background/text
}

export const MOODS: MoodDef[] = [
  { key: "great", emoji: "🥰", label: "Great", flag: false, color: "bg-pink-100 text-pink-700" },
  { key: "happy", emoji: "😊", label: "Happy", flag: false, color: "bg-amber-100 text-amber-700" },
  { key: "okay", emoji: "🙂", label: "Okay", flag: false, color: "bg-lime-100 text-lime-700" },
  { key: "tired", emoji: "😴", label: "Tired", flag: false, color: "bg-indigo-100 text-indigo-700" },
  { key: "anxious", emoji: "😰", label: "Anxious", flag: true, color: "bg-orange-100 text-orange-700" },
  { key: "sad", emoji: "😢", label: "Sad", flag: true, color: "bg-blue-100 text-blue-700" },
  { key: "upset", emoji: "😠", label: "Upset", flag: true, color: "bg-red-100 text-red-700" },
  { key: "sick", emoji: "🤒", label: "Not feeling well", flag: true, color: "bg-teal-100 text-teal-700" },
];

export const NEEDS: string[] = [
  "Just listen",
  "Give me space",
  "A hug 🤗",
  "Reassurance",
  "Help with something",
  "Call me",
  "Come see me",
  "Surprise me 💐",
  "Just checking in",
];

export function getMood(key: MoodKey): MoodDef {
  return MOODS.find((m) => m.key === key) ?? MOODS[2];
}
