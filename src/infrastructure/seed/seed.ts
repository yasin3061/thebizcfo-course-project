// The sample data a new database starts with. It is made through the app's own use cases, so it
// follows the same rules as data typed in by hand.
import type { AppContext } from "@/application/app-context";
import type { Repositories } from "@/application/ports/transaction-runner";
import { createCustomer } from "@/application/use-cases/create-customer";
import { createDraftInvoice } from "@/application/use-cases/create-draft-invoice";
import { markInvoicePaid } from "@/application/use-cases/mark-invoice-paid";
import { recordExpense } from "@/application/use-cases/record-expense";
import { sendInvoice } from "@/application/use-cases/send-invoice";
import { addDays } from "@/domain/dates";
import { Money } from "@/domain/money";
import { monthOf } from "@/domain/period";
import { postOpeningBalance } from "@/domain/posting";
import { lastSixMonthly, sixMonthsBefore } from "./calendar";
import { seedCustomers } from "./customers";
import { seedMonthlyExpenses, seedOneOffExpenses, seedThisMonthExpenses } from "./expenses";
import { seedDraftInvoices, seedSentInvoices, type SeedInvoice } from "./invoices";

const OPENING_CAPITAL = Money.of("500000");

/**
 * Fills an empty database with six months of sample data ending today, the same for the same day.
 * A database with anything in it is left exactly as it is.
 * @returns whether the sample data was added.
 */
export function seedIfEmpty({ transactions, clock }: AppContext): boolean {
  // One transaction for all of it, so that stopping half way leaves the database empty.
  return transactions.run((repositories) => {
    if (!isEmpty(repositories)) return false;
    addSampleData({ transactions: { run: (work) => work(repositories) }, clock });
    return true;
  });
}

/** Invoices need a customer, so without customers there are none of those either. */
function isEmpty({ customers, expenses, journal }: Repositories): boolean {
  return [customers.list(), expenses.list({}), journal.list({})].every((rows) => rows.length === 0);
}

/** One step of making the sample data: adding or changing a document, on its day. */
interface DatedStep {
  readonly date: string;
  readonly run: () => void;
}

function addSampleData(app: AppContext): void {
  const today = app.clock.today();
  const customerIds = new Map(
    seedCustomers.map((customer) => [customer.name, createCustomer(app, customer).id] as const),
  );
  app.transactions.run(({ journal }) =>
    journal.add(postOpeningBalance(sixMonthsBefore(today), OPENING_CAPITAL)),
  );
  // In date order, so that entry and invoice numbers go up with the dates, like in real books.
  const steps = [...expenseSteps(app, today), ...invoiceSteps(app, today, customerIds)];
  steps.sort((a, b) => a.date.localeCompare(b.date));
  for (const step of steps) step.run();
}

function expenseSteps(app: AppContext, today: string): DatedStep[] {
  const firstOfMonth = monthOf(today).from;
  const laterOf = (a: string, b: string) => (a > b ? a : b);
  const expenses = [
    ...seedMonthlyExpenses.flatMap(({ day, expenseFor }) =>
      lastSixMonthly(day, today).map((date) => ({ date, ...expenseFor(date.slice(0, 7)) })),
    ),
    ...seedOneOffExpenses.map(({ daysAgo, expense }) => ({
      date: addDays(today, -daysAgo),
      ...expense,
    })),
    ...seedThisMonthExpenses.map(({ daysAgo, expense }) => ({
      date: laterOf(addDays(today, -daysAgo), firstOfMonth),
      ...expense,
    })),
  ];
  return expenses.map((expense) => ({
    date: expense.date,
    run: () => recordExpense(app, expense),
  }));
}

function invoiceSteps(
  app: AppContext,
  today: string,
  customerIds: ReadonlyMap<string, number>,
): DatedStep[] {
  const addDraft = ({ customer, lines }: SeedInvoice, issueDate: string) =>
    createDraftInvoice(app, {
      customerId: customerIds.get(customer) ?? 0,
      issueDate,
      dueDate: "",
      lines,
    }).id;

  const drafts = seedDraftInvoices.map((invoice) => {
    const date = addDays(today, -invoice.issuedDaysAgo);
    return { date, run: () => addDraft(invoice, date) };
  });
  const sent = seedSentInvoices.flatMap((invoice) => {
    const date = addDays(today, -invoice.issuedDaysAgo);
    let id = 0;
    const send = () => {
      id = addDraft(invoice, date);
      sendInvoice(app, id);
    };
    if (invoice.paidAfterDays === undefined) return [{ date, run: send }];
    const paidOn = addDays(date, invoice.paidAfterDays);
    return [
      { date, run: send },
      { date: paidOn, run: () => markInvoicePaid(app, id, paidOn) },
    ];
  });
  return [...drafts, ...sent];
}
