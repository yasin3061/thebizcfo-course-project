import { expect, it } from "vitest";
import { createCustomer } from "@/application/use-cases/create-customer";
import { getCustomer } from "@/application/use-cases/get-customer";
import { listCustomers } from "@/application/use-cases/list-customers";
import { updateCustomer } from "@/application/use-cases/update-customer";
import { NotFoundError } from "@/domain/errors";
import { problemsOf } from "./support/problems-of";
import { createTestApp } from "./support/test-app";

const sharma = {
  name: "Sharma Traders",
  email: "accounts@sharmatraders.example",
  phone: "98200 11111",
  address: "12 Market Road, Pune 411001",
  gstin: "27ABCDE1234F1Z5",
};

it("adds a customer and lists it with nothing outstanding", () => {
  const app = createTestApp();

  createCustomer(app, sharma);

  const customers = listCustomers(app);
  expect(customers).toHaveLength(1);
  expect(customers[0]).toMatchObject(sharma);
  expect(customers[0]?.outstanding.format()).toBe("₹0.00");
});

it("adds a customer who has no GSTIN", () => {
  const app = createTestApp();

  createCustomer(app, { ...sharma, gstin: null });

  expect(listCustomers(app)[0]?.gstin).toBeNull();
});

it("tidies stray spaces and a GSTIN typed in small letters", () => {
  const app = createTestApp();

  createCustomer(app, { ...sharma, name: "  Sharma Traders ", gstin: " 27abcde1234f1z5 " });

  expect(listCustomers(app)[0]).toMatchObject(sharma);
});

it.each([
  ["too short", "27ABCDE1234F1Z"],
  ["too long", "27ABCDE1234F1Z55"],
  ["letters where the state code goes", "MHABCDE1234F1Z5"],
  ["digits where the PAN letters go", "271234512341Z57"],
  ["no Z in 14th place", "27ABCDE1234F1A5"],
])("refuses a GSTIN with %s", (_problem, gstin) => {
  const app = createTestApp();

  expect(problemsOf(() => createCustomer(app, { ...sharma, gstin }))).toEqual({
    gstin: "Enter a 15-character GSTIN like 27ABCDE1234F1Z5, or leave it empty.",
  });
  expect(listCustomers(app)).toEqual([]);
});

it("names every detail that is missing or wrong at once", () => {
  const app = createTestApp();
  const details = { name: " ", email: "accounts@", phone: "", address: "", gstin: null };

  expect(problemsOf(() => createCustomer(app, details))).toEqual({
    name: "Enter the customer's name.",
    email: "Enter an email address like name@example.com.",
    phone: "Enter the customer's phone number.",
    address: "Enter the customer's address.",
  });
});

it("lists customers by name, whatever the capitals", () => {
  const app = createTestApp();
  for (const name of ["Verma Stores", "anand & Sons", "Mehta Textiles"]) {
    createCustomer(app, { ...sharma, name });
  }

  expect(listCustomers(app).map((customer) => customer.name)).toEqual([
    "anand & Sons",
    "Mehta Textiles",
    "Verma Stores",
  ]);
});

it("opens one customer", () => {
  const app = createTestApp();
  createCustomer(app, { ...sharma, name: "Verma Stores" });
  const { id } = createCustomer(app, sharma);

  const customer = getCustomer(app, id);

  expect(customer).toMatchObject({ id, ...sharma });
  expect(customer.outstanding.format()).toBe("₹0.00");
});

it("edits a customer's details, and only theirs", () => {
  const app = createTestApp();
  const other = createCustomer(app, { ...sharma, name: "Verma Stores" });
  const { id } = createCustomer(app, sharma);

  updateCustomer(app, id, { ...sharma, phone: " 98200 22222", gstin: "" });

  expect(getCustomer(app, id)).toMatchObject({ ...sharma, phone: "98200 22222", gstin: null });
  expect(getCustomer(app, other.id)).toMatchObject(other);
});

it("keeps the old details when an edit is refused", () => {
  const app = createTestApp();
  const { id } = createCustomer(app, sharma);

  expect(problemsOf(() => updateCustomer(app, id, { ...sharma, name: "" }))).toEqual({
    name: "Enter the customer's name.",
  });
  expect(getCustomer(app, id)).toMatchObject(sharma);
});

it("says so when a customer doesn't exist", () => {
  const app = createTestApp();

  expect(() => getCustomer(app, 99)).toThrow(NotFoundError);
  expect(() => updateCustomer(app, 99, sharma)).toThrow(NotFoundError);
});
