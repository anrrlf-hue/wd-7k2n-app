import type { SajuFacts } from "@/lib/saju-facts";

export function dayStrengthLabel(strength: SajuFacts["dayStrength"]): string {
  switch (strength) {
    case "strong":
      return "기운이 강한 편";
    case "weak":
      return "기운이 약한 편";
    default:
      return "기운이 중화에 가까운 편";
  }
}

export function dayStrengthShort(strength: SajuFacts["dayStrength"]): string {
  switch (strength) {
    case "strong":
      return "강함";
    case "weak":
      return "약함";
    default:
      return "중화";
  }
}