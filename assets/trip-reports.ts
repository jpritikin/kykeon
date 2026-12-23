import { doseSummary, renderQuote, trialId, type Trial } from "./quote";

const trials: Trial[] = JSON.parse(document.querySelector("#trial-data")!.textContent!);
const section = document.querySelector<HTMLElement>("#trip-reports");
const table = section?.querySelector<HTMLTableElement>(".trial-index");
const display = section?.querySelector(".trial-report");

const columns: [string, (trial: Trial) => string][] = [
  ["Participant", (trial) => String(trial.participant)],
  ["Name", (trial) => trial.name],
  ["Age", (trial) => String(trial.age)],
  ["Sex at birth", (trial) => trial.sex_assigned_at_birth ?? ""],
  ["Weight", (trial) => `${trial.weight_lb} lb`],
  ["Dose", doseSummary],
];

const listed = trials.filter((trial) => !trial.draft);
const hashId = () => new URLSearchParams(location.hash.slice(1)).get("trial");

if (section && table && display && trials.length) {
  const header = table.createTHead().insertRow();
  columns.forEach(([title]) => header.appendChild(Object.assign(document.createElement("th"), { textContent: title })));
  const body = table.createTBody();
  const rows = new Map(listed.map((trial) => [trialId(trial), body.insertRow()]));
  const select = () => {
    const id = hashId();
    rows.forEach((row, rowId) => row.setAttribute("aria-selected", String(rowId === id)));
    const trial = trials.find((candidate) => trialId(candidate) === id);
    if (!trial) return display.replaceChildren();
    body.rows[0]?.classList.remove("click-hint");
    display.replaceChildren(renderQuote(trial));
  };
  listed.forEach((trial) => {
    const row = rows.get(trialId(trial))!;
    columns.forEach(([, cell], column) => {
      const td = row.insertCell();
      td.textContent = cell(trial);
      td.style.setProperty("--column", String(column));
    });
    row.tabIndex = 0;
    const open = () => {
      history.replaceState(null, "", `#trial=${trialId(trial)}`);
      select();
    };
    row.addEventListener("click", open);
    row.addEventListener("keydown", (event) => event.key === "Enter" && open());
  });
  body.rows[0]?.classList.add("click-hint");
  addEventListener("hashchange", select);
  select();
  table.hidden = !listed.length;
  section.hidden = false;
}
