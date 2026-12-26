import type { ExpenseDetails } from "@/domain/expense";
import { formatMonth } from "@/domain/dates";

type Undated = Omit<ExpenseDetails, "date">;

/** Paid on the same day of every month. */
export const seedMonthlyExpenses: readonly {
  /** At most 28, so that every month has it. */
  readonly day: number;
  readonly expenseFor: (month: string) => Undated;
}[] = [
  {
    day: 1,
    expenseFor: (month) => ({
      vendor: "Deccan Properties",
      category: "Rent",
      description: `Studio rent, ${formatMonth(month)}`,
      amount: "32000",
      gstRate: "18",
    }),
  },
  {
    day: 6,
    expenseFor: (month) => ({
      vendor: "Sahyadri Broadband",
      category: "Utilities",
      description: `Internet and phone, ${formatMonth(month)}`,
      amount: "1499",
      gstRate: "18",
    }),
  },
  {
    day: 12,
    expenseFor: (month) => ({
      vendor: "Pune City Power",
      category: "Utilities",
      description: `Electricity, ${formatMonth(month)}`,
      // More in the hot months.
      amount: ["03", "04", "05", "06"].includes(month.slice(5)) ? "6840.50" : "4385.75",
      gstRate: "0",
    }),
  },
  {
    day: 28,
    expenseFor: (month) => ({
      vendor: "Studio team",
      category: "Salaries",
      description: `Salaries, ${formatMonth(month)}`,
      amount: "125000",
      gstRate: "0",
    }),
  },
];

function supplies(vendor: string, description: string, amount: string): Undated {
  return { vendor, category: "Office Supplies", description, amount, gstRate: "18" };
}

function travel(vendor: string, description: string, amount: string): Undated {
  return { vendor, category: "Travel", description, amount, gstRate: "5" };
}

/** Bought now and then. */
export const seedOneOffExpenses: readonly {
  readonly daysAgo: number;
  readonly expense: Undated;
}[] = [
  { daysAgo: 178, expense: supplies("Rao Stationers", "Drawing paper and pens", "1845.50") },
  { daysAgo: 173, expense: travel("City Cabs", "Taxi to Sharma Traders", "640") },
  { daysAgo: 167, expense: supplies("Pixel Computers", "Colour printer", "18499") },
  { daysAgo: 162, expense: travel("Western Railways", "Train to Mumbai, trade fair", "1260") },
  { daysAgo: 161, expense: travel("Hotel Marine View", "Two nights in Mumbai", "7400") },
  { daysAgo: 154, expense: supplies("Rao Stationers", "Folders and labels", "932.25") },
  { daysAgo: 149, expense: travel("City Cabs", "Site visits, Koregaon Park", "1180") },
  { daysAgo: 142, expense: supplies("Swatch House", "Fabric sample books", "4350") },
  {
    daysAgo: 137,
    expense: {
      vendor: "Cool Air Services",
      category: "Utilities",
      description: "Air conditioner service",
      amount: "2750",
      gstRate: "18",
    },
  },
  { daysAgo: 131, expense: travel("City Cabs", "Taxi to Orchid Boutique Hotel", "515.50") },
  { daysAgo: 125, expense: supplies("Pixel Computers", "Printer ink", "3299") },
  { daysAgo: 118, expense: travel("Metro Fuels", "Fuel for the van", "4200") },
  { daysAgo: 112, expense: supplies("Pune Furniture", "Two office chairs", "4999.50") },
  { daysAgo: 106, expense: travel("City Cabs", "Site visits, Baner", "890") },
  {
    daysAgo: 99,
    expense: {
      vendor: "Clear Water Co",
      category: "Utilities",
      description: "Drinking water, three months",
      amount: "1350",
      gstRate: "12",
    },
  },
  { daysAgo: 94, expense: supplies("Rao Stationers", "Tracing paper", "1120") },
  { daysAgo: 87, expense: travel("Skyline Airlines", "Flight to Jaipur, rug suppliers", "8650") },
  { daysAgo: 86, expense: travel("Hotel Pink City", "One night in Jaipur", "3900") },
  { daysAgo: 79, expense: supplies("Pixel Computers", "Laptop stand and keyboard", "3875") },
  { daysAgo: 71, expense: travel("Metro Fuels", "Fuel for the van", "3950") },
  { daysAgo: 65, expense: supplies("Swatch House", "Paint shade cards", "2210.75") },
  { daysAgo: 58, expense: travel("City Cabs", "Taxi to Greenfield School", "720") },
  {
    daysAgo: 53,
    expense: {
      vendor: "Voltage Traders",
      category: "Office Supplies",
      description: "Battery backup for the studio",
      amount: "9800",
      gstRate: "28",
    },
  },
  { daysAgo: 47, expense: supplies("Rao Stationers", "Printed letterheads", "2640") },
  { daysAgo: 41, expense: travel("City Cabs", "Site visits, Aundh", "1045") },
  { daysAgo: 34, expense: supplies("Pixel Computers", "Printer ink", "3299") },
  { daysAgo: 29, expense: travel("Metro Fuels", "Fuel for the van", "4315.50") },
  { daysAgo: 23, expense: supplies("Swatch House", "Tile samples", "1780") },
  { daysAgo: 17, expense: travel("City Cabs", "Taxi to Joshi Consultants", "465") },
  {
    daysAgo: 10,
    expense: {
      vendor: "Clear Water Co",
      category: "Utilities",
      description: "Drinking water, three months",
      amount: "1350",
      gstRate: "12",
    },
  },
];

/** Moved up to the 1st when they would fall in last month, so this month always has expenses. */
export const seedThisMonthExpenses: typeof seedOneOffExpenses = [
  { daysAgo: 8, expense: supplies("Rao Stationers", "Notebooks and markers", "1265.50") },
  { daysAgo: 5, expense: travel("City Cabs", "Taxi to Blue Lotus Cafe", "380") },
  { daysAgo: 3, expense: supplies("Swatch House", "Curtain fabric samples", "2150") },
  { daysAgo: 1, expense: travel("Metro Fuels", "Fuel for the van", "3875") },
];
