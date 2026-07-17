export interface GlossaryTerm {
  id: string;
  term: string;
  /** Lowercase alternate spellings/phrasings matched in the document. */
  aliases: string[];
  /** One-liner for the hover tooltip. */
  short: string;
  definition: string;
  example: string;
  whyInvestorsCare: string;
}

export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "ebitda",
    term: "EBITDA",
    aliases: ["ebitda", "adjusted ebitda"],
    short: "Profit before interest, taxes, depreciation and amortization — a rough measure of core operating performance.",
    definition:
      "Earnings Before Interest, Taxes, Depreciation and Amortization. It strips out financing costs, tax strategy, and accounting charges to show how much cash the core business throws off.",
    example:
      "A company with $10M profit, $2M interest, $3M taxes and $5M depreciation has an EBITDA of $20M.",
    whyInvestorsCare:
      "It makes companies with different debt loads and asset bases comparable — but beware: it ignores real costs, so companies love quoting it when actual profit looks bad.",
  },
  {
    id: "yoy",
    term: "YoY",
    aliases: ["yoy", "year-over-year", "year over year", "from a year ago", "versus a year ago"],
    short: "Year-over-year — comparing this period to the same period last year.",
    definition:
      "A comparison of a metric against the same period one year earlier, which removes seasonal effects (holiday quarters, summer lulls) from the picture.",
    example:
      "Revenue of $35B this Q3 versus $18B last Q3 is +94% YoY growth.",
    whyInvestorsCare:
      "It's the cleanest read on whether a business is actually growing, since it compares apples to apples across seasons.",
  },
  {
    id: "qoq",
    term: "QoQ",
    aliases: ["qoq", "quarter-over-quarter", "quarter over quarter", "from the previous quarter", "sequentially"],
    short: "Quarter-over-quarter — comparing this quarter to the one immediately before it.",
    definition:
      "A comparison against the immediately preceding quarter. It shows short-term momentum but can be distorted by seasonality.",
    example:
      "Sales of $35.1B versus $30B last quarter is +17% QoQ.",
    whyInvestorsCare:
      "Fast-moving businesses (like AI chips) are judged on sequential momentum — a QoQ slowdown often moves a stock more than a good YoY number.",
  },
  {
    id: "capex",
    term: "CapEx",
    aliases: ["capex", "capital expenditure", "capital expenditures", "capital spending"],
    short: "Capital expenditure — money spent on long-lived assets like factories, servers and equipment.",
    definition:
      "Spending on physical or durable assets — data centers, factories, machinery — that will be used for years, as opposed to day-to-day operating expenses.",
    example:
      "A cloud provider spending $50B on new AI data centers is making a massive CapEx bet.",
    whyInvestorsCare:
      "Heavy CapEx eats cash today for growth tomorrow. Investors watch whether those bets earn a return — and who receives that spending as revenue.",
  },
  {
    id: "fcf",
    term: "Free Cash Flow",
    aliases: ["free cash flow", "fcf"],
    short: "Cash generated after all expenses and investments — money the company can actually use.",
    definition:
      "Operating cash flow minus capital expenditures: the cash left over after running and maintaining the business. It funds dividends, buybacks, acquisitions and debt paydown.",
    example:
      "A company producing $8B in operating cash and spending $3B on CapEx has $5B of free cash flow.",
    whyInvestorsCare:
      "Profits are an accounting opinion; cash is a fact. FCF is the hardest number to fake and ultimately what a business is worth.",
  },
  {
    id: "operating-margin",
    term: "Operating Margin",
    aliases: ["operating margin", "operating margins", "operating income margin"],
    short: "Share of each sales dollar left after running the business — before interest and taxes.",
    definition:
      "Operating income divided by revenue: what's left of each $1 of sales after production costs AND overhead like R&D, sales and administration.",
    example:
      "Revenue of $100M with $25M operating income is a 25% operating margin.",
    whyInvestorsCare:
      "It reveals how efficiently the whole machine runs. Expanding operating margins while growing is the signature of a great business.",
  },
  {
    id: "gross-margin",
    term: "Gross Margin",
    aliases: ["gross margin", "gross margins"],
    short: "Share of each sales dollar left after the direct cost of making the product.",
    definition:
      "Revenue minus the direct cost of producing goods, divided by revenue. It measures pricing power before overhead costs enter the picture.",
    example:
      "Selling a chip for $100 that costs $25 to make is a 75% gross margin.",
    whyInvestorsCare:
      "High or rising gross margin signals pricing power and product differentiation; falling gross margin often means competition is biting.",
  },
  {
    id: "net-margin",
    term: "Net Margin",
    aliases: ["net margin", "net margins", "net income margin", "profit margin", "profit margins"],
    short: "Share of each sales dollar that survives as final profit.",
    definition:
      "Net income divided by revenue — the bottom line after every cost: production, overhead, interest and taxes.",
    example:
      "Revenue of $100M and net income of $12M is a 12% net margin.",
    whyInvestorsCare:
      "It's the ultimate scoreboard. Comparing net margin across peers shows who converts sales into actual shareholder profit.",
  },
  {
    id: "leverage",
    term: "Leverage",
    aliases: ["leverage", "leveraged"],
    short: "Using borrowed money to amplify returns — and risk.",
    definition:
      "The use of debt to finance a business or investment. More leverage magnifies gains when things go well and losses when they don't.",
    example:
      "Buying a $1M building with $200K down and $800K borrowed is 5x leverage.",
    whyInvestorsCare:
      "Leverage decides who survives a downturn. Highly leveraged companies can be forced into fire sales or bankruptcy when conditions tighten.",
  },
  {
    id: "macro",
    term: "Macroeconomic",
    aliases: ["macroeconomic", "macroeconomics", "macro environment", "macro conditions"],
    short: "The big-picture economy: interest rates, inflation, employment, growth.",
    definition:
      "Forces that affect the entire economy rather than one company — interest rates, inflation, currency moves, consumer spending, geopolitics.",
    example:
      "Rising interest rates are a macroeconomic force that makes borrowing costlier for every company at once.",
    whyInvestorsCare:
      "Even great companies fight the macro tide. 'Macro headwinds' in a report often signals management preparing investors for weak numbers.",
  },
  {
    id: "buyback",
    term: "Share Buyback",
    aliases: [
      "share buyback", "share buybacks", "buyback", "buybacks", "stock buyback", "stock buybacks",
      "share repurchase", "share repurchases", "repurchases", "repurchase program", "buyback authorization",
    ],
    short: "The company buying back its own shares, shrinking the share count.",
    definition:
      "A company using its cash to purchase its own stock on the market. Fewer shares outstanding means each remaining share owns a larger slice of the business.",
    example:
      "A $50B buyback authorization means the board has approved spending up to $50B repurchasing stock over time.",
    whyInvestorsCare:
      "Buybacks boost earnings per share and signal management thinks the stock is worth owning — though critics note they can also prop up executive compensation targets.",
  },
  {
    id: "eps",
    term: "EPS",
    aliases: [
      "eps", "earnings per share", "earnings per diluted share", "diluted eps",
      "earnings per basic share",
    ],
    short: "Earnings per share — total profit divided by the number of shares.",
    definition:
      "Net income divided by shares outstanding: the amount of profit attributable to a single share of stock.",
    example:
      "A company earning $2B with 1B shares outstanding has an EPS of $2.00.",
    whyInvestorsCare:
      "The most-watched number in earnings season. Stocks are often priced as a multiple of EPS, so a beat or miss moves markets within seconds.",
  },
  {
    id: "dilution",
    term: "Dilution",
    aliases: ["dilution", "dilutive", "diluted"],
    short: "New shares being issued, shrinking each existing shareholder's slice.",
    definition:
      "When a company issues new shares — for fundraising, acquisitions or employee stock compensation — every existing share now represents a smaller fraction of the company.",
    example:
      "If a company doubles its share count to raise money, your 1% stake becomes 0.5% without you selling anything.",
    whyInvestorsCare:
      "Dilution silently transfers value away from existing shareholders. Growth that comes with heavy dilution can leave per-share value going nowhere.",
  },
  {
    id: "guidance",
    term: "Revenue Guidance",
    aliases: ["revenue guidance", "guidance", "outlook", "forecast", "expects revenue"],
    short: "The company's own forecast for its upcoming results.",
    definition:
      "Management's public prediction of next quarter's or next year's results. It frames what Wall Street models and expects.",
    example:
      "\"We expect revenue of $37.5 billion, plus or minus 2%\" is guidance for the coming quarter.",
    whyInvestorsCare:
      "Markets look forward, not backward — a great quarter with weak guidance usually sends the stock down. Guidance is often the single most market-moving line in a report.",
  },
  {
    id: "runway",
    term: "Runway",
    aliases: ["runway", "cash runway"],
    short: "How many months a company can operate before its cash runs out.",
    definition:
      "Cash on hand divided by the monthly burn rate: the time a money-losing company has before it must raise funds or reach profitability.",
    example:
      "A startup with $12M in the bank burning $1M per month has 12 months of runway.",
    whyInvestorsCare:
      "Short runway forces desperate fundraising at bad prices. It tells you who negotiates from strength and who from survival.",
  },
  {
    id: "tailwinds",
    term: "Tailwinds",
    aliases: ["tailwind", "tailwinds"],
    short: "External forces pushing the business forward.",
    definition:
      "Favorable outside conditions — a booming market, falling input costs, helpful regulation — that make growth easier without the company doing anything differently.",
    example:
      "The AI boom is a tailwind for every company selling data-center hardware.",
    whyInvestorsCare:
      "Distinguishing skill from tailwinds matters: a company riding a wave may look brilliant until the wave ends.",
  },
  {
    id: "headwinds",
    term: "Headwinds",
    aliases: ["headwind", "headwinds"],
    short: "External forces working against the business.",
    definition:
      "Unfavorable outside conditions — weak demand, rising costs, currency pressure, new regulation — that drag on results regardless of execution.",
    example:
      "A strong dollar is a headwind for US companies selling abroad, shrinking foreign revenue when converted back.",
    whyInvestorsCare:
      "'Headwinds' in management commentary is often a euphemism preparing investors for disappointing numbers — count how many times it appears.",
  },
  {
    id: "liquidity",
    term: "Liquidity",
    aliases: ["liquidity", "liquid assets"],
    short: "How quickly assets can be turned into cash.",
    definition:
      "The ease of converting assets to cash without losing value. For a company: cash plus assets that can be sold fast. For a stock: how easily shares trade without moving the price.",
    example:
      "Treasury bills are highly liquid; a factory building is not — selling it fast means selling it cheap.",
    whyInvestorsCare:
      "Liquidity is what companies die from lacking. Profitable businesses can still fail if they can't cover this month's obligations in cash.",
  },
  {
    id: "working-capital",
    term: "Working Capital",
    aliases: ["working capital"],
    short: "Short-term assets minus short-term debts — the cash cushion for daily operations.",
    definition:
      "Current assets (cash, inventory, money owed by customers) minus current liabilities (bills and debts due within a year). It funds the day-to-day cycle of the business.",
    example:
      "A retailer stocking up inventory before the holidays ties up working capital until customers buy.",
    whyInvestorsCare:
      "Deteriorating working capital — swelling inventory, customers paying late — is often the earliest warning sign in a business, visible before profits fall.",
  },
  {
    id: "intrinsic-value",
    term: "Intrinsic Value",
    aliases: ["intrinsic value"],
    short: "What a business is truly worth based on the cash it will generate — not its stock price.",
    definition:
      "An estimate of a company's real worth derived from the cash flows it will produce over its lifetime, independent of the market's current mood.",
    example:
      "If a stock trades at $50 but conservative math on its future cash flows says $80, it trades below intrinsic value.",
    whyInvestorsCare:
      "The gap between price and intrinsic value is where returns come from — it's the core idea behind value investing, from Graham to Buffett.",
  },
  {
    id: "moat",
    term: "Moat",
    aliases: ["moat", "economic moat", "competitive moat"],
    short: "A durable advantage that protects a company from competition.",
    definition:
      "A structural barrier — brand, network effects, switching costs, patents, scale — that lets a company sustain high profits without competitors eroding them.",
    example:
      "A chip designer whose software ecosystem locks in developers has a moat: switching away is costly even if rivals are cheaper.",
    whyInvestorsCare:
      "High profits without a moat get competed away. The moat determines whether today's margins survive the next five years.",
  },
  {
    id: "gaap",
    term: "GAAP",
    aliases: ["gaap", "non-gaap"],
    short: "The official accounting rulebook — 'non-GAAP' means the company's own adjusted version.",
    definition:
      "Generally Accepted Accounting Principles: the standardized rules for reporting profit. Non-GAAP figures exclude items the company deems non-representative, like stock-based compensation.",
    example:
      "GAAP EPS of $0.78 versus non-GAAP EPS of $0.81 means adjustments added 3 cents per share.",
    whyInvestorsCare:
      "The gap between GAAP and non-GAAP shows what management wants you to ignore. A widening gap deserves suspicion.",
  },
  {
    id: "dividend",
    term: "Dividend",
    aliases: ["dividend", "dividends", "cash dividends"],
    short: "Cash paid out to shareholders, usually quarterly.",
    definition:
      "A portion of profits distributed directly to shareholders. Paying one signals stable cash generation — the money is yours, not reinvested.",
    example:
      "Owning 100 shares with a $0.50 quarterly dividend pays you $200 per year in cash.",
    whyInvestorsCare:
      "Dividends are cash you actually receive, and cutting one is such a bad signal that companies protect them fiercely — making them a commitment device.",
  },
];

const termById = new Map(GLOSSARY.map((t) => [t.id, t]));

/** alias (lowercase) → term id, longest aliases first so multi-word phrases win. */
const aliasEntries = GLOSSARY.flatMap((t) =>
  t.aliases.map((a) => [a, t.id] as const)
).sort((a, b) => b[0].length - a[0].length);

const aliasToId = new Map(aliasEntries);

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const JARGON_REGEX = new RegExp(
  `\\b(?:${aliasEntries.map(([a]) => escapeRe(a)).join("|")})\\b`,
  "gi"
);

export function lookupTerm(matchedText: string): GlossaryTerm | undefined {
  const id = aliasToId.get(matchedText.toLowerCase());
  return id ? termById.get(id) : undefined;
}

export function getTerm(id: string): GlossaryTerm | undefined {
  return termById.get(id);
}
