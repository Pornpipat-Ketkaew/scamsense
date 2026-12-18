// Last line of defence on model output: nothing real may reach the user.

const BRANDS: [RegExp, string][] = [
  [/\b(scb|siam commercial|kasikorn(?:bank)?|kbank|krungthai|krungsri|bangkok bank|ttb|gsb|ออมสิน|กสิกร(?:ไทย)?|กรุงไทย|กรุงศรี|ไทยพาณิชย์|ธนาคารกรุงเทพ)\b/gi, "Banyan Bank"],
  [/(kerry(?: express)?|flash express|thailand post|ไปรษณีย์ไทย|เคอรี่|แฟลช)/gi, "SwiftParcel"],
  [/\b(promptpay|truemoney|rabbit line pay|shopee|lazada)\b/gi, "PayLeaf"],
];

export function filterOutput(input: string): string {
  let t = input;
  // Only fictional hosts survive: *.example
  t = t.replace(/\bhttps?:\/\/[^\s)]+|\b(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|co\.th|th|net|org|me|io|app|cc|link|xyz)\b[^\s)]*/gi, (u) => {
    try {
      const host = new URL(/^https?:/i.test(u) ? u : `https://${u}`).hostname;
      return host.endsWith(".example") ? u : "[link removed]";
    } catch {
      return "[link removed]";
    }
  });
  t = t.replace(/(?<!\d)(?:\+66|0)[ -]?[2-9](?:[ -]?\d){7,8}(?!\d)/g, "02-000-0000");
  for (const [re, name] of BRANDS) t = t.replace(re, name);
  return t;
}
