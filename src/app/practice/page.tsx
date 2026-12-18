import { getLocale, tr } from "@/lib/i18n";
import { SCENARIOS } from "@/lib/domain/scenarios";
import ScenarioList from "@/components/ScenarioList";

export default async function Practice() {
  const l = await getLocale();
  return (
    <>
      <h1>{tr("chooseScenario", l)}</h1>
      <p className="lede">{tr("chooseHint", l)}</p>
      <ScenarioList locale={l} items={SCENARIOS.map((s) => ({ id: s.id, title: s.title[l], blurb: s.blurb[l] }))} errorText={tr("error", l)} limitedText={tr("limited", l)} />
    </>
  );
}
