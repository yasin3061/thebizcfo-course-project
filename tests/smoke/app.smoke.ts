import { expect, test, type Page } from "@playwright/test";

/** Makes a customer and a sent invoice for ₹11,800.00, by clicking. Returns the invoice's number. */
async function sendInvoiceToNewCustomer(page: Page, customer: string): Promise<string> {
  await page.goto("/customers");
  await page.getByRole("link", { name: "New customer" }).click();
  await page.getByLabel("Name").fill(customer);
  await page.getByLabel("Email").fill("accounts@example.com");
  await page.getByLabel("Phone").fill("98200 99999");
  await page.getByLabel("Address").fill("1 Test Road, Pune 411001");
  await page.getByRole("button", { name: "Save customer" }).click();
  await expect(page.getByRole("heading", { name: customer })).toBeVisible();

  await page.goto("/invoices");
  await page.getByRole("link", { name: "New invoice" }).click();
  await page.getByLabel("Customer").selectOption({ label: customer });
  await page.getByLabel("Description").fill("Design work");
  await page.getByLabel("Unit price").fill("10000");
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.getByRole("button", { name: "Send invoice" }).click();
  await expect(page.getByRole("button", { name: "Mark as paid" })).toBeVisible();
  const number = (await page.getByRole("main").innerText()).match(/INV-\d{4}/)?.[0];
  if (!number) throw new Error("The sent invoice shows no number");
  return number;
}

test("the dashboard loads with figures", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
  for (const title of ["Outstanding receivables", "Cash (Bank)", "Income this month"]) {
    const card = page.locator(".card").filter({ hasText: title });
    await expect(card).toContainText(/₹[1-9][\d,]*\.\d{2}/);
  }
});

test("a new customer's invoice is on the list once it is sent", async ({ page }) => {
  const number = await sendInvoiceToNewCustomer(page, "Smoke Test Traders");

  await page.goto("/invoices");

  const row = page.getByRole("row").filter({ hasText: number });
  await expect(row).toContainText("Smoke Test Traders");
  await expect(row).toContainText("Sent");
  await expect(row).toContainText("₹11,800.00");
});

test("the ledger shows the entry for a sent invoice", async ({ page }) => {
  const number = await sendInvoiceToNewCustomer(page, "Ledger Test Traders");

  await page.goto("/ledger");

  const entry = page
    .locator("tbody")
    .filter({ hasText: `Invoice ${number} to Ledger Test Traders` });
  await expect(entry.getByRole("row").filter({ hasText: "Accounts Receivable" })).toContainText(
    "11,800.00",
  );
  await expect(entry.getByRole("row").filter({ hasText: "Sales" })).toContainText("10,000.00");
  await expect(entry.getByRole("row").filter({ hasText: "Output CGST" })).toContainText("900.00");
  await expect(entry.getByRole("row").filter({ hasText: "Output SGST" })).toContainText("900.00");
});
