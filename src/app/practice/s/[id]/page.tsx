import { getLocale, T, type Key } from "@/lib/i18n";
import { SCENARIOS } from "@/lib/domain/scenarios";
import Chat from "@/components/Chat";

export default async function Session({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const l = await getLocale();
  const strings = Object.fromEntries((Object.keys(T) as Key[]).map((k) => [k, T[k][l]]));
  const titles = Object.fromEntries(SCENARIOS.map((s) => [s.id, { title: s.title[l], channel: s.channel }]));
  return <Chat id={id} locale={l} strings={strings} scenarios={titles} />;
}
