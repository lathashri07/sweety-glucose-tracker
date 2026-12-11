export const SLOTS = [
  { key: 'morning_fasting', label: 'Morning (fasting)', hint: 'Before breakfast' },
  { key: 'after_breakfast', label: 'After breakfast', hint: '~2 hrs post-meal' },
  { key: 'after_lunch', label: 'After lunch', hint: '~2 hrs post-meal' },
  { key: 'after_dinner', label: 'After dinner', hint: '~2 hrs post-meal' },
];

export const SLOT_LABEL_MAP = Object.fromEntries(
  SLOTS.map((slot) => [slot.key, slot.label])
);

export function getGlucoseStatus(value) {
  if (value < 70) {
    return {
      label: 'Low',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  if (value <= 140) {
    return {
      label: 'In range',
      badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    };
  }
  if (value <= 180) {
    return {
      label: 'Elevated',
      badgeClass: 'bg-orange-50 text-orange-700 border-orange-200',
    };
  }
  return {
    label: 'High',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  };
}