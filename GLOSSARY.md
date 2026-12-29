# Finance Tracker

The books of one small Indian business: what it bills, what it spends, and the ledger that both end up in.

## Language

### People

**Business**:
The one company whose books these are.
_Avoid_: Company, organisation, tenant

**Owner**:
The person who runs the **Business** and uses the app.
_Avoid_: User, admin

**Customer**:
A person or company the **Business** sends **Invoices** to.
_Avoid_: Client, buyer, account

**Vendor**:
Whoever was paid for an **Expense**.
_Avoid_: Supplier, payee

### Invoicing

**Invoice**:
A request for payment to one **Customer**, made up of **Invoice Lines**. It is a **Draft**, then **Sent**, then **Paid**.
_Avoid_: Bill

**Invoice Line**:
One thing sold on an **Invoice**: a quantity at a unit price, less a discount, at a **GST Rate**.
_Avoid_: Item, row

**Draft**:
An **Invoice** that is still being prepared. It has no **Invoice Number**, isn't in the **Ledger**, and is the only kind that can be edited or deleted.
_Avoid_: Unsent, pending

**Sent**:
Said of an **Invoice** that is final: it is locked, numbered and **Posted**, and the **Customer** owes its **Total**. The app doesn't deliver it to the **Customer**.
_Avoid_: Issued, finalised, open

**Paid**:
Said of a **Sent** **Invoice** whose whole **Total** has come in. There are no part payments.
_Avoid_: Settled, closed

**Invoice Number**:
The number an **Invoice** gets when it is **Sent**, like INV-0001. Numbers follow the order of sending, without gaps.
_Avoid_: Invoice ID

**Bill To**:
The **Customer**'s name, contact details, address and **GSTIN** as an **Invoice** shows them. They follow the **Customer** on a **Draft**, and stay as they were once it is **Sent**.
_Avoid_: Recipient, billing address

**Issue Date**:
The date on an **Invoice**, which is also the date of the sale in the **Ledger**.
_Avoid_: Sent date, invoice date

**Outstanding**:
What a **Customer** still owes: the **Totals** of their **Sent** **Invoices** that aren't **Paid**.
_Avoid_: Due, overdue, balance

### Spending

**Expense**:
Money the **Business** has already paid to a **Vendor**. It is locked and **Posted** as soon as it is recorded.
_Avoid_: Bill, purchase, cost

**Category**:
What an **Expense** was for. Each one has its own **Account**.
_Avoid_: Type, tag

### Tax

**GST**:
The tax on a sale or purchase, always split here into equal halves of **CGST** and **SGST**.
_Avoid_: VAT, tax rate

**CGST**, **SGST**:
The central and the state half of **GST**.

**GST Rate**:
The percentage of **GST** charged: 0, 5, 12, 18 or 28.
_Avoid_: Slab

**GSTIN**:
The 15-character number of a business registered for **GST**.
_Avoid_: GST number, tax ID

**Output GST**:
**GST** charged to **Customers**, which the **Business** owes to the government.

**Input GST**:
**GST** paid on **Expenses**, which the **Business** can claim back.

**Taxable Value**:
What **GST** is charged on: price times quantity, less discount.
_Avoid_: Net, base amount

**Subtotal**:
The **Taxable Values** of an **Invoice** added up.
_Avoid_: Net total

**Total**:
**Taxable Value** or **Subtotal** plus **GST**: what is actually owed or paid.
_Avoid_: Gross, which here means price times quantity before discount

### Books

**Ledger**:
All **Journal Entries** together with the **Accounts** they change. The reports are worked out from it.
_Avoid_: Journal (for the whole), books (outside informal text)

**Account**:
One heading money is tracked under, such as Bank or Sales. It is an Asset, Liability, Equity, Income or Expense account.
_Avoid_: Category, ledger

**Chart of Accounts**:
The fixed list of every **Account**.

**Journal Entry**:
One dated event in the **Ledger**, made up of **Journal Lines** whose debits equal their credits. It is never changed or removed.
_Avoid_: Transaction, posting

**Journal Line**:
A debit or a credit to one **Account** within a **Journal Entry**.
_Avoid_: Split, leg

**Post**:
To add the **Journal Entry** for something that happened: an **Invoice** **Sent**, an **Invoice** **Paid**, an **Expense** recorded, or the **Opening Balance**.
_Avoid_: Book, log

**Opening Balance**:
The money the **Owner** put in the bank when the books began.

**Period**:
A range of dates, with both the first and the last date included.
_Avoid_: Range, window

**Profit & Loss**:
Income less expenses over a **Period**, before **GST**, ending in the net profit.
_Avoid_: Income statement
