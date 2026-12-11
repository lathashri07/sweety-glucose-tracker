const SLOTS = [
  { key: 'morning_fasting', label: 'Morning (fasting)', article: 'a', order: 1 },
  { key: 'after_breakfast', label: 'After breakfast', article: 'an', order: 2 },
  { key: 'after_lunch', label: 'After lunch', article: 'an', order: 3 },
  { key: 'after_dinner', label: 'After dinner', article: 'an', order: 4 },
];

const SLOT_MAP = Object.fromEntries(SLOTS.map((slot) => [slot.key, slot]));
const VALID_SLOT_KEYS = SLOTS.map((slot) => slot.key);

function getSlotLabel(slotKey) {
  return SLOT_MAP[slotKey]?.label || slotKey;
}

function duplicateSlotMessage(slotKey) {
  const slot = SLOT_MAP[slotKey];
  if (!slot) {
    return 'You already have a reading for this slot on this date.';
  }
  return `You already have ${slot.article} ${slot.label} reading for this date.`;
}

module.exports = {
  SLOTS,
  SLOT_MAP,
  VALID_SLOT_KEYS,
  getSlotLabel,
  duplicateSlotMessage,
};
