import { getLocale, T, type Key } from "@/lib/i18n";
import Checker from "@/components/Checker";

export default async function Check() {
  const l = await getLocale();
  const strings = Object.fromEntries((Object.keys(T) as Key[]).map((k) => [k, T[k][l]]));
  return <Checker locale={l} strings={strings} />;
}
