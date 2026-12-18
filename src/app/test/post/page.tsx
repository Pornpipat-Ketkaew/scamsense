import { getLocale, T, type Key } from "@/lib/i18n";
import Quiz from "@/components/Quiz";

export default async function Page() {
  const l = await getLocale();
  const strings = Object.fromEntries((Object.keys(T) as Key[]).map((k) => [k, T[k][l]]));
  return <Quiz kind="post" locale={l} strings={strings} />;
}
