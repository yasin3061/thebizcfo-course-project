import type { InvoiceLine } from "@/domain/invoice";
import type { SeedCustomerName } from "./customers";

const catalogue = {
  consultation: { description: "Design consultation (hours)", unitPrice: "1000", gstRate: "18" },
  siteVisit: { description: "Site visit", unitPrice: "1500", gstRate: "18" },
  drawings: { description: "Room layout drawings", unitPrice: "12000", gstRate: "18" },
  painting: { description: "Wall painting (sq ft)", unitPrice: "28.50", gstRate: "18" },
  sofa: { description: "Three-seater sofa", unitPrice: "38500", gstRate: "18" },
  lamp: { description: "Brass pendant lamp", unitPrice: "3529.75", gstRate: "18" },
  table: { description: "Dining table", unitPrice: "21500", gstRate: "12" },
  chair: { description: "Dining chair", unitPrice: "4250.75", gstRate: "12" },
  curtains: { description: "Curtain fabric (metres)", unitPrice: "346.15", gstRate: "5" },
  rug: { description: "Handwoven rug", unitPrice: "7899", gstRate: "5" },
  tiles: { description: "Ceramic tiles (boxes)", unitPrice: "1149.90", gstRate: "28" },
  handbook: { description: "Colour and materials handbook", unitPrice: "650", gstRate: "0" },
} as const satisfies Record<string, Omit<InvoiceLine, "quantity" | "discountPercent">>;

function line(item: keyof typeof catalogue, quantity: string, discountPercent = "0"): InvoiceLine {
  return { ...catalogue[item], quantity, discountPercent };
}

export interface SeedInvoice {
  readonly issuedDaysAgo: number;
  readonly customer: SeedCustomerName;
  readonly lines: readonly InvoiceLine[];
  /** How many days after the issue date the money came in. Without it, the invoice isn't paid. */
  readonly paidAfterDays?: number;
}

/** In the order they are sent, so the first one is INV-0001. They are due after 30 days. */
export const seedSentInvoices: readonly SeedInvoice[] = [
  {
    issuedDaysAgo: 179,
    customer: "Sharma Traders",
    lines: [line("drawings", "2"), line("siteVisit", "1")],
    paidAfterDays: 18,
  },
  {
    issuedDaysAgo: 176,
    customer: "Blue Lotus Cafe",
    lines: [line("table", "3"), line("chair", "12", "10")],
    paidAfterDays: 21,
  },
  {
    issuedDaysAgo: 172,
    customer: "Neha Kulkarni",
    lines: [line("consultation", "4"), line("handbook", "1")],
    paidAfterDays: 3,
  },
  {
    issuedDaysAgo: 168,
    customer: "Orchid Boutique Hotel",
    lines: [line("sofa", "2", "5"), line("lamp", "6")],
    paidAfterDays: 28,
  },
  {
    issuedDaysAgo: 163,
    customer: "Joshi Consultants",
    lines: [line("drawings", "1"), line("consultation", "3")],
    paidAfterDays: 12,
  },
  {
    issuedDaysAgo: 159,
    customer: "Patil Dental Clinic",
    lines: [line("painting", "850"), line("siteVisit", "1")],
    paidAfterDays: 25,
  },
  {
    issuedDaysAgo: 155,
    customer: "Greenfield School",
    lines: [line("handbook", "20", "15"), line("consultation", "6")],
    paidAfterDays: 34,
  },
  {
    issuedDaysAgo: 151,
    customer: "Deshmukh & Sons",
    lines: [line("tiles", "24"), line("siteVisit", "2")],
    paidAfterDays: 16,
  },
  {
    issuedDaysAgo: 147,
    customer: "Sharma Traders",
    lines: [line("sofa", "1"), line("rug", "2", "7.5")],
    paidAfterDays: 22,
  },
  {
    issuedDaysAgo: 143,
    customer: "Orchid Boutique Hotel",
    lines: [line("curtains", "64.5", "10"), line("lamp", "4")],
    paidAfterDays: 30,
  },
  {
    issuedDaysAgo: 138,
    customer: "Neha Kulkarni",
    lines: [line("table", "1"), line("chair", "4")],
    paidAfterDays: 7,
  },
  {
    issuedDaysAgo: 134,
    customer: "Blue Lotus Cafe",
    lines: [line("painting", "1240.5", "5")],
    paidAfterDays: 19,
  },
  {
    issuedDaysAgo: 130,
    customer: "Joshi Consultants",
    lines: [line("sofa", "1"), line("lamp", "2")],
    paidAfterDays: 14,
  },
  {
    issuedDaysAgo: 126,
    customer: "Patil Dental Clinic",
    lines: [line("drawings", "2"), line("consultation", "2.5")],
    paidAfterDays: 20,
  },
  {
    issuedDaysAgo: 121,
    customer: "Greenfield School",
    lines: [line("table", "2", "10"), line("chair", "16", "10")],
    paidAfterDays: 38,
  },
  {
    issuedDaysAgo: 117,
    customer: "Deshmukh & Sons",
    lines: [line("rug", "3"), line("curtains", "28")],
    paidAfterDays: 11,
  },
  {
    issuedDaysAgo: 113,
    customer: "Sharma Traders",
    lines: [line("tiles", "36", "7.5"), line("painting", "420")],
    paidAfterDays: 24,
  },
  {
    issuedDaysAgo: 109,
    customer: "Orchid Boutique Hotel",
    lines: [line("drawings", "4"), line("siteVisit", "2")],
    paidAfterDays: 29,
  },
  {
    issuedDaysAgo: 104,
    customer: "Neha Kulkarni",
    lines: [line("curtains", "18"), line("handbook", "2")],
    paidAfterDays: 2,
  },
  {
    issuedDaysAgo: 100,
    customer: "Blue Lotus Cafe",
    lines: [line("lamp", "9", "12.5"), line("siteVisit", "1")],
    paidAfterDays: 26,
  },
  {
    issuedDaysAgo: 96,
    customer: "Joshi Consultants",
    lines: [line("consultation", "8"), line("drawings", "2")],
    paidAfterDays: 15,
  },
  {
    issuedDaysAgo: 92,
    customer: "Orchid Boutique Hotel",
    lines: [line("sofa", "3", "10")],
    paidAfterDays: 31,
  },
  {
    issuedDaysAgo: 88,
    customer: "Patil Dental Clinic",
    lines: [line("sofa", "1"), line("rug", "1")],
    paidAfterDays: 17,
  },
  {
    issuedDaysAgo: 84,
    customer: "Sharma Traders",
    lines: [line("consultation", "5"), line("lamp", "3", "5")],
    paidAfterDays: 21,
  },
  {
    issuedDaysAgo: 80,
    customer: "Greenfield School",
    lines: [line("painting", "1600", "10")],
    paidAfterDays: 33,
  },
  {
    // Never paid, so it is long past its due date.
    issuedDaysAgo: 76,
    customer: "Deshmukh & Sons",
    lines: [line("table", "1"), line("chair", "6", "7.5")],
  },
  {
    issuedDaysAgo: 72,
    customer: "Neha Kulkarni",
    lines: [line("sofa", "1", "5"), line("curtains", "22.5")],
    paidAfterDays: 9,
  },
  {
    issuedDaysAgo: 68,
    customer: "Blue Lotus Cafe",
    lines: [line("tiles", "30"), line("painting", "600")],
    paidAfterDays: 23,
  },
  {
    issuedDaysAgo: 64,
    customer: "Joshi Consultants",
    lines: [line("drawings", "3")],
    paidAfterDays: 13,
  },
  {
    issuedDaysAgo: 60,
    customer: "Orchid Boutique Hotel",
    lines: [line("rug", "5", "10"), line("lamp", "8", "10")],
    paidAfterDays: 27,
  },
  {
    issuedDaysAgo: 56,
    customer: "Sharma Traders",
    lines: [line("table", "2"), line("chair", "8", "10")],
    paidAfterDays: 20,
  },
  {
    issuedDaysAgo: 52,
    customer: "Patil Dental Clinic",
    lines: [line("lamp", "4"), line("siteVisit", "1")],
  },
  {
    issuedDaysAgo: 48,
    customer: "Greenfield School",
    lines: [line("handbook", "35", "20"), line("drawings", "2")],
    paidAfterDays: 30,
  },
  {
    issuedDaysAgo: 44,
    customer: "Neha Kulkarni",
    lines: [line("consultation", "3"), line("rug", "1")],
    paidAfterDays: 5,
  },
  {
    issuedDaysAgo: 40,
    customer: "Deshmukh & Sons",
    lines: [line("sofa", "2", "7.5")],
    paidAfterDays: 19,
  },
  {
    issuedDaysAgo: 36,
    customer: "Sharma Traders",
    lines: [line("curtains", "40", "5"), line("siteVisit", "2")],
  },
  {
    issuedDaysAgo: 31,
    customer: "Blue Lotus Cafe",
    lines: [line("chair", "10", "10"), line("lamp", "5")],
    paidAfterDays: 21,
  },
  {
    issuedDaysAgo: 26,
    customer: "Orchid Boutique Hotel",
    lines: [line("sofa", "2", "10"), line("tiles", "18")],
  },
  {
    issuedDaysAgo: 21,
    customer: "Joshi Consultants",
    lines: [line("consultation", "6"), line("drawings", "1")],
    paidAfterDays: 12,
  },
  {
    issuedDaysAgo: 15,
    customer: "Greenfield School",
    lines: [line("table", "4", "12.5")],
  },
  {
    issuedDaysAgo: 9,
    customer: "Neha Kulkarni",
    lines: [line("lamp", "2"), line("handbook", "1")],
    paidAfterDays: 4,
  },
  {
    // INV-0042. The training material points at this one, so keep its place and its lines. The
    // discount and the lamps' tax both end in half a paisa, and it comes to exactly ₹11,800.00.
    issuedDaysAgo: 4,
    customer: "Blue Lotus Cafe",
    lines: [line("curtains", "7", "10"), line("lamp", "2"), line("consultation", "1")],
  },
  {
    // Sent today, so this month has income even on the 1st.
    issuedDaysAgo: 0,
    customer: "Sharma Traders",
    lines: [line("sofa", "1"), line("drawings", "1", "5")],
  },
];

export const seedDraftInvoices: readonly SeedInvoice[] = [
  {
    issuedDaysAgo: 11,
    customer: "Patil Dental Clinic",
    lines: [line("painting", "720"), line("rug", "1", "5")],
  },
  {
    issuedDaysAgo: 2,
    customer: "Deshmukh & Sons",
    lines: [line("table", "1"), line("chair", "4", "10")],
  },
  {
    issuedDaysAgo: 0,
    customer: "Joshi Consultants",
    lines: [line("consultation", "4")],
  },
];
