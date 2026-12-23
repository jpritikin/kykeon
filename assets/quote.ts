export type Trial = {
  participant: number;
  occasion: number;
  draft?: boolean;
  name: string;
  age: number;
  sex_assigned_at_birth?: string;
  weight_lb: number;
  dose: { seeds?: number; thh_mg?: number };
  body: string;
};

export const doseSummary = ({ dose }: Trial) =>
  [
    dose.seeds != null && `${dose.seeds} HBW seeds`,
    dose.thh_mg != null && `${dose.thh_mg} mg tetrahydroharmine`,
  ].filter(Boolean).join(" · ");

export const trialId = ({ participant, occasion }: Trial) => `${participant}/${occasion}`;

export const renderQuote = (entry: Trial) => {
  const quote = document.createElement("blockquote");
  quote.textContent = entry.body;
  return quote;
};
