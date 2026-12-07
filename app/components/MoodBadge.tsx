import type { Analysis } from "@/types";

type Mood = Pick<Analysis, "mood" | "negative" | "sentimentScore">;

const moodGroups = [
  ["mixed", ["mixed", "conflicted", "bittersweet", "متضارب", "مختلط", "متناقض"]],
  ["angry", ["angry", "anger", "frustrated", "frustration", "irritated", "resentful", "غضب", "غاضب", "غاضبة", "محبط", "محبطة"]],
  ["sad", ["sad", "sadness", "unhappy", "lonely", "grief", "hurt", "disappointed", "حزين", "حزينة", "حزن", "وحيد", "وحيدة"]],
  ["anxious", ["anxious", "anxiety", "stressed", "stress", "worried", "worry", "overwhelmed", "قلق", "قلقان", "قلقانة", "متوتر", "متوترة", "توتر"]],
  ["calm", ["calm", "calmness", "peaceful", "relaxed", "content", "serene", "relieved", "هادي", "هادئ", "هادئة", "هدوء", "مرتاح", "مرتاحة"]],
  ["upbeat", ["happy", "happiness", "joyful", "joy", "excited", "hopeful", "grateful", "optimistic", "سعيد", "سعيدة", "مبسوط", "مبسوطة", "فرحان", "فرحانة", "متفائل"]],
  ["neutral", ["neutral", "indifferent", "محايد", "محايدة"]],
] as const;

function moodTone({ mood, negative, sentimentScore }: Mood) {
  const words = new Set(mood.toLowerCase().split(/[^\p{L}]+/u));
  for (const [tone, labels] of moodGroups) {
    if (labels.some((label) => words.has(label))) return tone;
  }

  if (negative || sentimentScore < -1) return "sad";
  return sentimentScore > 1 ? "upbeat" : "neutral";
}

export default function MoodBadge({ mood, negative, sentimentScore }: Mood) {
  return (
    <span className="mood-label" data-tone={moodTone({ mood, negative, sentimentScore })} dir="auto">
      {mood}
    </span>
  );
}
