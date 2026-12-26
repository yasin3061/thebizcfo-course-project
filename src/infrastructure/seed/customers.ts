import type { CustomerDetails } from "@/domain/customer";

// Every person, business, email address and GSTIN in the seed data is made up.
export const seedCustomers = [
  {
    name: "Sharma Traders",
    email: "accounts@sharmatraders.example",
    phone: "98200 11111",
    address: "12 Market Road, Pune 411001",
    gstin: "27ABCDS1234F1Z5",
  },
  {
    name: "Patil Dental Clinic",
    email: "reception@patildental.example",
    phone: "98200 22222",
    address: "Shop 3, Lakshmi Arcade, Kothrud, Pune 411038",
    gstin: null,
  },
  {
    name: "Blue Lotus Cafe",
    email: "hello@bluelotus.example",
    phone: "98200 33333",
    address: "45 Lane 6, Koregaon Park, Pune 411001",
    gstin: "27ABCFB5678K1Z2",
  },
  {
    name: "Deshmukh & Sons",
    email: "office@deshmukhsons.example",
    phone: "98200 44444",
    address: "210 Laxmi Road, Pune 411030",
    gstin: "27ABCFD9012M1Z8",
  },
  {
    name: "Greenfield School",
    email: "admin@greenfieldschool.example",
    phone: "98200 55555",
    address: "Survey No. 18, Baner Road, Pune 411045",
    gstin: null,
  },
  {
    name: "Orchid Boutique Hotel",
    email: "purchase@orchidhotel.example",
    phone: "98200 66666",
    address: "7 Senapati Bapat Road, Pune 411016",
    gstin: "27ABCCO3456P1Z4",
  },
  {
    name: "Joshi Consultants",
    email: "billing@joshiconsultants.example",
    phone: "98200 77777",
    address: "602 Trade Tower, Shivajinagar, Pune 411005",
    gstin: "27ABCFJ7890R1Z6",
  },
  {
    name: "Neha Kulkarni",
    email: "neha.kulkarni@example.com",
    phone: "98200 88888",
    address: "B-14 Sahyadri Society, Aundh, Pune 411007",
    gstin: null,
  },
] as const satisfies readonly CustomerDetails[];

export type SeedCustomerName = (typeof seedCustomers)[number]["name"];
