export type SentimentLabel = "Bullish" | "Bearish" | "Neutral";

export interface ImportantNumber {
  label: string;
  value: string;
  change?: string;
}

export interface KeyTerm {
  term: string;
  meaning: string;
}

/** Shape returned by POST /api/translate — mirrors the model's JSON contract. */
export interface Analysis {
  title: string;
  what_happened: string;
  why_it_matters: string;
  bullish_or_bearish: SentimentLabel;
  confidence: number;
  important_numbers: ImportantNumber[];
  key_financial_terms: KeyTerm[];
  who_benefits: string[];
  who_gets_hurt: string[];
  one_sentence_summary: string;
  explain_like_im_15: string;
}

export const LOADING_STEPS = [
  "Reading the document…",
  "Identifying key numbers…",
  "Translating the jargon…",
  "Writing your explanation…",
];

export const EXAMPLE_TEXT = `NVIDIA (NASDAQ: NVDA) today reported revenue for the third quarter ended October 27, 2024, of $35.1 billion, up 17% from the previous quarter and up 94% from a year ago. GAAP earnings per diluted share was $0.78, up 111% from a year ago. Non-GAAP earnings per diluted share was $0.81, up 103% from a year ago.

Data Center revenue reached a record $30.8 billion, up 112% from a year ago, driven by demand for the Hopper computing platform amid the ramp of large language model training and inference workloads. GAAP gross margin was 74.6%, compared with 74.0% a year earlier, reflecting a favorable mix shift toward higher-value data center products.

For the fourth quarter of fiscal 2025, the company expects revenue of $37.5 billion, plus or minus 2%. GAAP and non-GAAP gross margins are expected to be 73.0% and 73.5%, respectively, reflecting the initial ramp of Blackwell architecture products, which carry lower margins during early production. The company returned $11.2 billion to shareholders during the quarter in the form of share repurchases and cash dividends under its previously announced $50 billion buyback authorization.

"The age of AI is in full steam, propelling a global shift to NVIDIA computing," said Jensen Huang, founder and CEO of NVIDIA. "Demand for Hopper and anticipation for Blackwell — in full production — are incredible as foundation model makers scale pretraining, post-training and inference."`;
