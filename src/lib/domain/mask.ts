// Masks personal data before text is stored or sent to the model.

const luhn = (digits: string) => {
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = digits.charCodeAt(i) - 48;
    if (alt) { n *= 2; if (n > 9) n -= 9; }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0;
};

const thaiIdValid = (d: string) => {
  if (d.length !== 13) return false;
  let s = 0;
  for (let i = 0; i < 12; i++) s += (d.charCodeAt(i) - 48) * (13 - i);
  return (11 - (s % 11)) % 10 === d.charCodeAt(12) - 48;
};

export function maskPII(input: string): { text: string; masked: string[] } {
  const masked: string[] = [];
  const note = (k: string) => { if (!masked.includes(k)) masked.push(k); };
  let t = input;

  t = t.replace(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, () => { note("email"); return "[email]"; });

  // Long digit runs (allow single spaces or dashes between digits): Thai ID or card number.
  t = t.replace(/\b\d(?:[ -]?\d){12,18}\b/g, (m) => {
    const d = m.replace(/[ -]/g, "");
    if (thaiIdValid(d)) { note("id"); return "[id-number]"; }
    if (d.length >= 13 && luhn(d)) { note("card"); return "[card-number]"; }
    return m;
  });

  // Thai mobile / landline numbers.
  t = t.replace(/(?<!\d)(?:\+66|0)[ -]?[2-9](?:[ -]?\d){7,8}(?!\d)/g, () => { note("phone"); return "[phone]"; });

  // OTP-like codes only when introduced by a keyword.
  t = t.replace(/(otp|code|pin|cvv|รหัส)(\D{0,12})(\d{4,8})(?!\d)/gi, (_m, k, mid) => { note("code"); return `${k}${mid}[code]`; });

  return { text: t, masked };
}
