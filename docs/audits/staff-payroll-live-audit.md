# Staff Payroll Module — Live Black-Box QA Audit & Flow Diagrams

- **Target URL:** `https://scorefit-dev.web.app/staff/payroll` (and `/staff/payroll/salaries`, `?month=YYYY-MM`)
- **Audit Mode:** Live, black-box, end-to-end exploratory audit via Chrome DevTools MCP (no source code or Firestore backend access)
- **Audit Date:** 17 Dec 2026 (completed 18 Dec 2026 after server restart)
- **Primary Audited Tenant / Branch:** `Demogym` · `Main Branch` (`Admin`)
- **Additional Contexts Checked:** `somapp` · `Main Branch` (`Admin`), `Demogym` · `basic branch` (`Admin`), `Demogym` · `max branch` (`Admin`)
- **Safety Compliance:** No irreversible actions (`Approve and send payslips`, `Run October payroll`, `Recalculate`, `Enable payroll`, `Turn off payroll`, `Disburse`, `Mark Paid`, `Delete`, `Void`, `Lock Period`) were executed. All manual numeric adjustments on the test row (`Entazul Ali khan`) were reverted to `0` (see Section 6 for two backend-side non-revertible side effects discovered during cleanup).

---

## 0. Initial Baseline Snapshot (Captured Before Any Edits)

**Default View:** `Demogym` · `Main Branch` (`Admin`) — **`November 2026`** (no `?month=` param; default = previous completed calendar month), Status: **`Draft`**.

### KPI Summary Cards (Initial)
| KPI Card | Initial Value | Sub-caption / Progress |
|---|---|---|
| **Net pay** | `₹8,607` | `Gross ₹8,607 · Deductions ₹0` |
| **Paid** | `₹0` | Progressbar `0%` · `0 of 6 staff` |
| **Still to pay** | `₹8,607` | `Approve the month to pay` |
| **PT sessions** | `4` | `₹0 PT pay` |

### Table Rows (Initial — `November 2026`, `Draft`)
| Staff | Role | Days | Gross | Deductions | Net Pay | Status |
|---|---|---|---|---|---|---|
| `Entazul Ali khan` | Manager | `0 / 30` | `₹1,007 incl. ₹1,007 extra` | `–` | `₹1,007` | `Draft` |
| `Maidul Ali Mondol` | Trainer | `4 / 30 2 PT` | `₹2,400` | `–` | `₹2,400` | `Draft` |
| `Ratul Ali Mondol` | Receptionist | `3 / 30` | `₹1,200` | `–` | `₹1,200` | `Draft` |
| `Somenath Chakraborty` | Admin | `0 / 30` | `–` | `–` | `₹0` | `Draft` |
| `Staff EDEP` | Trainer | `4 / 30 2 PT` | `₹1,867` | `–` | `₹1,867` | `Draft` |
| `Staff FCOC` | Receptionist | `4 / 30` | `₹2,133` | `–` | `₹2,133` | `Draft` |

*Sum verification:* `₹1,007 + ₹2,400 + ₹1,200 + ₹0 + ₹1,867 + ₹2,133 = ₹8,607` (exact match to KPI `Net pay` and `Still to pay`).

### Additional Period & Tab Baselines (Read-Only)
- **`October 2026` (`?month=2026-10`):** Status **`Not Generated`**. Pre-flight card `"Before you run"` → `1 staff with a salary will be paid`, `1 have no payment details` (`Fix` link → `/staff/payroll/salaries`), CTA `Run October payroll`.
- **`December 2026` (`?month=2026-12`):** Status **`Draft`** + badge **`Month in progress`**. `Next month` disabled. Chip `1 not in this draft`. `Approve and send payslips` disabled with tooltip `"December 2026 is still running. Approve it from 1 January 2027."`. KPIs: `Net pay ₹45,336` (`Gross ₹45,336 · Deductions ₹0`), `Paid ₹0 (0 of 5 staff)`, `Still to pay ₹45,336`, `PT sessions 1 (₹0 PT pay)`. Rows: `Entazul` (`0/31`, `₹820 incl. ₹820 extra`), `Maidul` (`23/31 1 PT`, `₹13,355`), `Ratul` (`23/31 1 unpaid`, `₹8,903`), `Staff EDEP` (`23/31`, `₹10,387`), `Staff FCOC` (`23/31`, `₹11,871`). Sum = `₹45,336`.
- **`Salary setup` (`/staff/payroll/salaries`):** Header `1 staff · all set`. Shows **only 1 row**: `Somenath Chakraborty` (`Admin`), `₹1,80,000 / month`, `PAY TO: Cash`, `PROFILE: 2 of 4`.

---

## 1. Complete UI & Action Inventory Table

### A. Shell, Multi-Tenant, Plan Gate & Module-State Controls
| Surface / Control | Location / Selector | Observed Behavior & States |
|---|---|---|
| **Auth Redirect** | Unauthenticated `/staff/payroll` | Redirects to `/signin?callbackUrl=%2Fstaff%2Fpayroll`. |
| **Growth-Plan Gate (Locked)** | `somapp · Main Branch` & `Demogym · basic branch` | `Leaves` & `Payroll` cards display `"Not on your plan"`. Main area shows `"This feature requires the Growth plan"` + `View Plans` button. |
| **Module Disabled Screen** | `Demogym · max branch` | Shows `"Payroll is off"`, 4 summary cards (`Salary & CTC`, `Monthly payroll`, `Payslips by email`, `Payments`), and `Enable payroll` button *(not clicked — safety stop)*. |
| **Branch Switcher** | Sidebar (`Current branch: ...`) | Menu lists branches/roles (`basic branch Admin`, `Main Branch Admin`, `max branch Admin`). **Bug:** switching branch from `/staff/payroll` navigates to `/` instead of staying on `/staff/payroll`. |
| **Top Bar Search** | Banner (`Search members, phone, sales…`) | Global CRM search only — **no dedicated Payroll / Staff search bar or mode tab**. |
| **Open billing pill** | Banner (`Open billing`) | Shows plan status (e.g., `Growth Active`, `Max Active`, renewal date). Absent on initial load until hydrated. |
| **Staff Module Radio Tabs** | Top strip (`Staff`, `Leaves`, `Payroll`) | Radio group with `<` (`Show previous cards`) / `>` (`Show next cards`) carousel buttons that overlap cards at narrower desktop widths. |

### B. Monthly Payroll Workspace (`/staff/payroll`, `/staff/payroll?month=YYYY-MM`)
| Element | Type / Label | States & Action Observed |
|---|---|---|
| **Sub-view Switcher** | Radio `Monthly payroll` / `Salary setup` | Switches between `/staff/payroll` and `/staff/payroll/salaries`. |
| **Period Switcher** | `< Previous month` · `Month Year` (`aria-live="polite"`) · `Next month >` | Updates `?month=YYYY-MM` (default `November 2026` omits param). `Next month` is **disabled** on current month (`December 2026`). |
| **Status Badges** | Pill next to month selector | Observed: `Not Generated`, `Draft`, `Month in progress` (alongside `Draft`). |
| **Draft Coverage Chip** | Static text `1 not in this draft` | Shown on `December 2026`; non-interactive (clipped behind `>` carousel arrow). |
| **Primary Action Button** | `Approve and send payslips` (visual label: `Approve & send`) | Shown on completed `Draft` (`November 2026`). Hidden on `Not Generated`. Disabled on `December 2026` (`"December 2026 is still running. Approve it from 1 January 2027."`). *(Not clicked — HARD STOP.)* |
| **Empty-Month CTA** | `Run October payroll` | Shown only on `Not Generated` month (`October 2026`) alongside `"Before you run"` checklist and `Fix` link (`/staff/payroll/salaries`). *(Not clicked — safety stop.)* |
| **Overflow Menu (`…`)** | `More payroll actions` | Context-sensitive menu — `Not Generated` / `Salary setup`: `Turn off payroll` only. `Draft` / `Month in progress`: `Recalculate` (*"Recount attendance, leaves, PT and sales. Adjustments are kept."*), `Export CSV`, `Turn off payroll` (*"Hides payroll for this branch. Salaries and payslips are kept."*). |
| **Export CSV** | Menu item inside `More payroll actions` | Triggers client-side export without error; **no toast/feedback message** displayed. |
| **Filters / Search / Bulk** | *(Missing)* | **No** staff search, **no** role/status/PT filter bar, **no** bulk selection checkboxes, **no** row-level `⋮` action menus. |
| **KPI Cards (4)** | `Net pay`, `Paid`, `Still to pay`, `PT sessions` | Live-updated when payslip adjustments are saved. `Paid` includes `progressbar "Paid: X%"`. |
| **Payroll Grid** | MUI DataGrid (`STAFF`, `DAYS`, `GROSS`, `DEDUCTIONS`, `NET PAY`, `STATUS`) | Click column header to sort + open column menu (`Sort`, `column menu`). Verified numeric sort on `NET PAY` (`-₹2,942` < `₹0` < `₹1,200`…). Clicking any row opens the **Payslip Drawer**. |
| **Pagination Footer** | `Rows per page` (`100`), `1–6 of 6`, Prev/Next | Disabled when total rows ≤ page size. |

### C. Payslip & Adjustment Drawer (`[role="dialog"]` on row click)
| Element | Control / Label | Observed Behavior & Validation |
|---|---|---|
| **Header** | Staff name, `Role · Month Year`, `Close payslip` (`X`) | Closes drawer **immediately without unsaved-changes guard** (even with dirty/invalid inputs). |
| **Summary** | `Net pay` amount + `Draft` badge | Displays `-₹2,942` when deductions exceed gross (**no zero floor!**). |
| **Attendance Grid** | `Present`, `Weekly off`, `Holiday`, `Paid leave`, `Unpaid leave`, `Absent`, optional `Before joining` | `Before joining` tile is hidden when `0`. Caption: `Paid for X of Y days · Z h on the floor`. |
| **Earnings Section** | `Base salary` (or `Basic` + `Fixed Allowance` for CTC staff), optional `PT sessions`, optional `Sales incentive`, optional `Bonus`, `Gross` | Note `PT sessions` line item disappears when rate = 0 even if table shows `2 PT`! Footnote says `"N unpaid days already taken out of base salary (₹X)"`. |
| **Deductions Section** | `None`, or `Salary advance`, `Other deductions` | Shows `−₹X`. Updates optimistically BEFORE Cloud Function returns. |
| **Payslip Note Display** | `Note: <text>` | Rendered above the form when a note exists. **Bug:** clearing textbox fails to remove stored note. |
| **Adjust Form** | `Bonus (₹)` (`name="bonus"`, `number`, `min=0`); `Salary advance (₹)` (`name="advance"`, `number`, `min=0`); `Other deduction (₹)` (`name="otherDeduction"`, `number`, `min=0`); `Absent days fix` (`name="absentAdjust"`, `number`, `step=0.5`); `Note on payslip` (`name="note"`, `text`, `maxLength=200`); `Save changes` | Disabled until form is modified. Triggers `POST .../updatePayslip`. `bonus = -100` → blocked (`"Invalid input"`). `absentAdjust = -50` → blocked (`"Invalid input"`). `bonus = 100.5` → allowed, rounded to `₹101`. `otherDeduction = 5000` → allowed, negative `Net pay`. After save, `Save changes` **stays enabled**. |
| **Footer** | Helper text + `Print payslip` button | Helper: `"Approve the month to lock the numbers, email payslips and record payments."`. `Print payslip` opens a **new browser tab** (`Payslip for <Month> · <Name>`). |

### D. Printable Payslip View (New Tab from `Print payslip`)
- **Header:** Gym logo (missing/invisible in screenshot), name, branch, address, phone · email, title `Payslip for November 2026`, generated number `No. PS-2026-11-BPET`. *(No `"DRAFT"` watermark even for unapproved drafts.)*
- **Employee block:** `Name`, `Employee ID` (`EMP-BPET`), `Designation`, `Date of joining` (`11 Jan 2025`).
- **Pay Period block:** `Pay period`, `Days in month` (`30`), `Payable days` (`4`), `Loss of pay days` (`26`).
- **Earnings / Deductions / Net pay:** Same line items + `Net pay` in words (`"INR Two Thousand Four Hundred Rupees Only"`).
- **Attendance block:** `Present`, `Weekly off`, `Holidays`, `Paid leave`, `Unpaid leave`, `Absent`, `Hours on the floor` (`10`, rounded vs `9.9 h` in drawer).
- **Footer:** `"This is a computer-generated payslip and does not need a signature. Generated on 17 Dec 2026."` + `score.fit`.

### E. Salary Setup Tab (`/staff/payroll/salaries`)
| Element | Observed Behavior |
|---|---|
| **Sub-header** | `<N> staff · all set` + `More payroll actions` (`Turn off payroll` only). |
| **Grid Columns** | `STAFF`, `SALARY` (`₹1,80,000 / month`), `PAY TO` (`Cash`), `PROFILE` (`2 of 4` + 4 dots). |
| **Row Click** | Caption: *"Click a row to open the staff profile; an unfinished one continues where it stopped. A pay change applies from the next payroll you generate or recalculate; finalized months keep the old numbers."* *(Not clicked — out of scope: Staff Profile.)* |

---

## 2. Observed Client-Side Errors, Console Warnings & Backend Responses

### Console Messages (Initial Load — 22 messages, 0 JS Errors)
- **18× React Router wildcard warnings:** `Route path "<route>*" will be treated as if it were "<route>/*" because the * character must always follow a / in the pattern` (`plans*`, `fees*`, `facilities*`, `packages*`, `facility-plans*`, `facility-bookings*`, `inventory*`, `catalog*`, `suppliers*`, `movements*`, `receive-stock*`, `reports*`, `session-plans*`, `offers*`, `coupons*`, `users*`, `tenants*`, `branches*`).
- **1× Info:** `Banner not shown: beforeinstallpromptevent.preventDefault() called.`
- **1× Verbose DOM warning:** Password input autocomplete hint (from sign-in screen).
- **2× DevTools Issues:** `An element doesn't have an autocomplete attribute (count: 1)` and `A form field element should have an id or name attribute (count: 1)`.
- **Zero** uncaught JavaScript exceptions or React runtime errors observed.

### Network Requests (Initial + Interactions — 0 Failed Requests)
- **0** `4xx` or `5xx` HTTP responses observed across all inspected flows.
- **Auth & Real-Time Data:** Firebase Auth (`identitytoolkit.googleapis.com/v1/accounts:signInWithPassword`, `accounts:lookup` → `200`) and Firestore Listen stream (`firestore.googleapis.com/.../Listen/channel` → `200`).
- **Cloud Function Discovered:** `POST https://asia-south1-scorefit-dev.cloudfunctions.net/updatePayslip` → **`200`** on clicking `Save changes` inside the Payslip drawer.
- **Validation Messages Captured (exact text):**
  - `Bonus (₹) = -100`: **`"Invalid input"`** (`aria-invalid="true"`, blocked client-side before network call).
  - `Absent days fix = -50`: **`"Invalid input"`** (`aria-invalid="true"`, blocked client-side before network call).
  - `Approve and send payslips` (current month): **`"December 2026 is still running. Approve it from 1 January 2027."`**.
  - `Export CSV`: **No toast/status confirmation** displayed.

---

## 3. Verified Calculation Formulas (Triangulated Across 2+ Inputs)

### 3.1 Paid Days & Base Salary (Pro-Rata Monthly Formula)
$$\text{paidDays} = \text{daysInMonth} - \text{absent} - \text{unpaidLeave} - \text{beforeJoining}$$
$$\text{BaseSalary}_{\text{payable}} = \text{Math.round}\!\left(\text{MonthlyBase} \times \frac{\text{paidDays}}{\text{daysInMonth}}\right)$$
$$\text{UnpaidDeductionNote} = \text{Math.round}\!\left(\text{MonthlyBase} \times \frac{\text{daysInMonth} - \text{paidDays}}{\text{daysInMonth}}\right)$$

| Staff / Month | `MonthlyBase` | `daysInMonth` | Breakdown | `paidDays` | Expected | Observed |
|---|---:|---:|---|---:|---:|---:|
| `Entazul` (Nov — initial) | `₹10,000` | `30` | `Before joining: 30` | `0` | `₹0` | **`₹0`** |
| `Entazul` (Nov — after recalc) | `₹10,000` | `30` | `Holiday: 2, Absent: 19, Before: 9` | `2` | `₹667` | **`₹667`** *(note: `₹9,333` unpaid)* |
| `Entazul` (Nov — `absentAdjust = -1`) | `₹10,000` | `30` | `Holiday: 2, Absent: 18, Before: 9` | `3` | `₹1,000` | **`₹1,000`** *(note: `₹9,000` unpaid)* |
| `Entazul` (Nov — `absentAdjust = +0.5`) | `₹10,000` | `30` | `Holiday: 2, Absent: 19.5, Before: 9` | `1.5` | `₹500` | **`₹500`** *(note: `₹9,500` unpaid)* |
| `Maidul` (Nov / Dec) | `₹18,000` | `30 / 31` | `4/30` / `23/31` | `4 / 23` | `₹2,400 / ₹13,355` | **`₹2,400 / ₹13,355`** |
| `Ratul` (Nov / Dec) | `₹12,000` | `30 / 31` | `3/30` / `23/31` | `3 / 23` | `₹1,200 / ₹8,903` | **`₹1,200 / ₹8,903`** |
| `Staff EDEP` (Nov / Dec) | `₹14,000` | `30 / 31` | `4/30` / `23/31` | `4 / 23` | `₹1,867 / ₹10,387` | **`₹1,867 / ₹10,387`** |
| `Staff FCOC` (Nov / Dec) | `₹16,000` | `30 / 31` | `4/30` / `23/31` | `4 / 23` | `₹2,133 / ₹11,871` | **`₹2,133 / ₹11,871`** |

### 3.2 Absent Days Fix (`absentAdjust`)
$$\text{absent}_{\text{effective}} = \text{absent}_{\text{raw}} + \text{absentAdjust} \quad (\text{step} = 0.5)$$
- `absentAdjust = -1`: `Absent 19 → 18`, `paidDays 2 → 3`, `Base ₹667 → ₹1,000` (`+₹333` delta).
- `absentAdjust = +0.5`: `Absent 19 → 19.5`, `paidDays 2 → 1.5`, `Base ₹667 → ₹500` (`-₹167` delta).
- `absentAdjust = 0` (revert): `Absent 19.5 → 19`, `paidDays 1.5 → 2`, `Base ₹500 → ₹667`.

### 3.3 Sales Incentive, Bonus, Extra, Gross, Deductions, Net Pay & Branch KPIs
$$\text{SalesIncentive} = \text{Math.round}(\text{Sales} \times \text{IncentiveRate})$$
$$\text{Bonus}_{\text{display}} = \text{Math.round}(\text{bonusInput})$$
$$\text{Extra} = \text{PTPay} + \text{SalesIncentive} + \text{Bonus}_{\text{display}}$$
$$\text{Gross} = \text{BaseSalary}_{\text{payable}} + \text{Extra}$$
$$\text{Deductions} = \text{SalaryAdvance} + \text{OtherDeduction}$$
$$\text{NetPay}_{\text{row}} = \text{Gross} - \text{Deductions} \quad (\text{NO zero floor — can be negative!})$$
$$\text{KPI}_{\text{NetPay}} = \sum \text{Gross}_i - \sum \text{Deductions}_i \quad (\text{negative rows reduce branch total!})$$

| Delta Test (`Entazul`, Nov 2026) | Base | Sales (10% of ₹10,072) | Bonus Input → Display | Advance | Other Ded. | Gross | Deductions | Row Net Pay | Branch KPI Net Pay |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Baseline** | `₹0` | `₹1,007` | `0 → ₹0` | `₹0` | `₹0` | `₹1,007` | `₹0` | `₹1,007` | `₹8,607` |
| **Test 1 (`bonus=100`)** † | `₹667` † | `₹1,007` | `100 → ₹100` | `₹0` | `₹0` | `₹1,774` | `₹0` | `₹1,774` | *(drawer open)* |
| **Test 2 (`bonus=250, adv=50, oth=30`)** | `₹667` | `₹1,007` | `250 → ₹250` | `₹50` | `₹30` | `₹1,924` (`+150`) | `₹80` (`+80`) | `₹1,844` (`+70`) | *(drawer open)* |
| **Test 3 (`abs=-1`)** | `₹1,000` (`+333`) | `₹1,007` | `250 → ₹250` | `₹50` | `₹30` | `₹2,257` (`+333`) | `₹80` | `₹2,177` (`+333`) | *(drawer open)* |
| **Test 4 (`bonus=100.5, oth=5000`)** | `₹1,000` | `₹1,007` | `100.5 → ₹101` | `₹50` | `₹5,000` | `₹2,108` (`-149`) | `₹5,050` | **`-₹2,942`** | **`₹4,658`** (`Gross ₹9,708 − Ded ₹5,050`) |
| **Test 5 (`bonus=0, adv=0, oth=0, abs=+0.5`)** | `₹500` | `₹1,007` | `0 → ₹0` | `₹0` | `₹0` | `₹1,507` | `₹0` | `₹1,507` | *(drawer open)* |
| **Test 6 (Revert `abs=0`)** | `₹667` | `₹1,007` | `0 → ₹0` | `₹0` | `₹0` | `₹1,674` | `₹0` | `₹1,674` | **`₹9,274`** (`+₹667` from initial due to Test 1 recalc) |

† *Note: Test 1 triggered a spontaneous server recalculation changing `Before joining 30 → 9`, `Holiday 0 → 2`, `Absent 0 → 19`, adding `+₹667` base pay unexpectedly.*

- **Unverified Formulas (no non-zero test data in dev):** `PT pay` (`₹0` across all 4 PT sessions; `Entazul` shows `₹48/session` rate with `0` sessions), `CTC` split ratio (`Basic` vs `Fixed Allowance`, since `Somenath` has `0/30` days), `Professional Tax` / statutory deductions, and `Weekly off` / `Paid leave` pay treatment.

---

## 4. Industry-Standard Mermaid Diagrams

### 4.1 Master End-to-End Flowchart (`flowchart TD`)

```mermaid
flowchart TD
    Start(["Open /staff/payroll"]) --> Auth{"Authenticated?"}
    Auth -- "No" --> SignIn["Redirect to /signin?callbackUrl=/staff/payroll"]
    SignIn --> Start

    Auth -- "Yes" --> PlanCheck{"Branch on Growth/Max Plan?"}
    PlanCheck -- "No (e.g., somapp / basic branch)" --> Locked["Show Paywall: 'This feature requires the Growth plan'"]
    Locked --> ViewPlans["Click 'View Plans' (out of scope)"]

    PlanCheck -- "Yes" --> ModuleCheck{"Payroll Enabled for Branch?"}
    ModuleCheck -- "No (e.g., max branch)" --> Disabled["Show 'Payroll is off' Screen"]
    Disabled --> EnableBtn["Click 'Enable payroll' (HARD STOP - unverified)"]

    ModuleCheck -- "Yes (e.g., Main Branch)" --> Tab{"Active Sub-Tab"}
    Tab -- "Salary setup (/salaries)" --> SalList["View Salary Table (1 staff · all set)"]
    SalList --> SalRow["Click Staff Row -> Open Staff Profile (out of scope)"]
    SalList --> SalMenu["More (...) -> 'Turn off payroll' (HARD STOP)"]

    Tab -- "Monthly payroll" --> MonthNav["Period Switcher (< Prev | Month | Next >)"]
    MonthNav --> FutureCheck{"Is Current Month?"}
    FutureCheck -- "Yes (Dec 2026)" --> NextDis["'Next month' Disabled + 'Month in progress' badge"]
    FutureCheck -- "No (Oct/Nov 2026)" --> MonthState{"Month Status?"}
    NextDis --> MonthState

    MonthState -- "Not Generated (Oct 2026)" --> PreFlight["Show 'Before you run' Checklist + 'Fix' link -> /salaries"]
    PreFlight --> GenMenu["More (...) -> 'Turn off payroll' only (HARD STOP)"]
    PreFlight --> RunBtn["Click 'Run <Month> payroll' (HARD STOP - unverified)"]
    RunBtn --> DraftState["Draft Payroll Run"]

    MonthState -- "Draft" --> DraftState
    DraftState --> SortGrid["Sort Columns (e.g., NET PAY numeric)"]
    DraftState --> MoreMenu["More (...) Actions Menu"]
    MoreMenu --> Export["Export CSV (silent download, no toast)"]
    MoreMenu --> Recalc["Recalculate (HARD STOP - recounts attendance/PT/sales)"]
    MoreMenu --> TurnOff["Turn off payroll (HARD STOP - hides module)"]

    DraftState --> ApproveCheck{"Month Completed?"}
    ApproveCheck -- "No (Month in progress)" --> ApproveDis["'Approve & send' Disabled + Tooltip"]
    ApproveCheck -- "Yes (Nov 2026)" --> ApproveBtn["Click 'Approve and send payslips' (HARD STOP - unverified)"]
    ApproveBtn --> Approved["Approved / Locked (email payslips + unlock payouts - inferred)"]

    DraftState --> RowClick["Click Staff Row -> Open Payslip Drawer"]
    RowClick --> ViewPS["Review Attendance, Earnings, Deductions & Note"]
    ViewPS --> PrintBtn["Click 'Print payslip' -> Open New Printable Tab"]
    ViewPS --> CloseX["Click 'Close payslip' (X) - discards unsaved edits silently"]
    ViewPS --> EditForm["Fill Adjustments (Bonus, Advance, Other Ded., Absent Fix, Note)"]
    EditForm --> SaveClick["Click 'Save changes'"]
    SaveClick --> Valid{"Client-Side Valid?"}
    Valid -- "No (e.g., Bonus=-100 or AbsentFix=-50)" --> ErrMsg["Inline 'Invalid input' (blocked before network)"]
    ErrMsg --> EditForm
    Valid -- "Yes" --> OptUI["Optimistic Deductions Update + 'Saving...'"]
    OptUI --> CloudFn["POST cloudfunctions.net/updatePayslip (200)"]
    CloudFn --> RecalcWarn["BUG: Server recalculates joining/holiday days & ignores empty Note"]
    RecalcWarn --> Updated["Update Row, KPIs & Drawer ('Save changes' stays enabled)"]
```

### 4.2 Payroll State Machine (`stateDiagram-v2`)

```mermaid
stateDiagram-v2
    [*] --> PlanLocked : Plan < Growth
    PlanLocked --> PayrollOff : Upgrade Plan
    PayrollOff --> Enabled : Enable payroll (unverified)
    Enabled --> PayrollOff : Turn off payroll (unverified)

    state Enabled {
        [*] --> NotGenerated : Month has no run
        NotGenerated --> Draft_InProgress : Run payroll (current month, inferred)
        NotGenerated --> Draft_Completed : Run payroll (past month, unverified)

        Draft_InProgress --> Draft_InProgress : Save adjustment / Recalculate (Approve disabled)
        Draft_InProgress --> Draft_Completed : Calendar month ends (1st of next month)

        Draft_Completed --> Draft_Completed : Save adjustment (updatePayslip) / Recalculate / Export CSV
        Draft_Completed --> Approved_Locked : Approve and send payslips (HARD STOP - unverified)

        state "Approved / Locked (Inferred from UI copy)" as Approved_Locked
        state "Partially Paid (Inferred from '0 of 6 staff' KPI)" as PartiallyPaid
        state "Paid (Inferred from progress bar)" as Paid

        Approved_Locked --> PartiallyPaid : Record partial payout (unverified)
        Approved_Locked --> Paid : Record full payout (unverified)
        PartiallyPaid --> Paid : Record remaining payout (unverified)
        Paid --> [*]
    }
```

### 4.3 Sequence Diagrams (`sequenceDiagram`)

#### A. Initial Load, Branch/Plan Gating & Period Switching
```mermaid
sequenceDiagram
    actor User
    participant UI as Browser UI (/staff/payroll)
    participant Auth as Firebase Auth
    participant FS as Firestore Listen Channel

    User->>UI: Open https://scorefit-dev.web.app/staff/payroll
    UI->>Auth: accounts:lookup (verify session)
    alt Not signed in
        Auth-->>UI: Unauthenticated
        UI-->>User: Redirect to /signin?callbackUrl=%2Fstaff%2Fpayroll
    else Signed in
        Auth-->>UI: 200 OK (User token)
        UI->>FS: Subscribe branch plan, payrollEnabled, active month
        FS-->>UI: Stream docs
        alt Plan < Growth (somapp / basic branch)
            UI-->>User: Render "This feature requires the Growth plan"
        else Plan Eligible & payrollEnabled = false (max branch)
            UI-->>User: Render "Payroll is off" + "Enable payroll"
        else Enabled (Main Branch)
            UI-->>User: Render November 2026 Draft KPIs & 6-row Grid
        end
        User->>UI: Click "< Previous month"
        UI->>FS: Update route to ?month=2026-10 & subscribe
        FS-->>UI: No payroll run doc
        UI-->>User: Render "Not Generated" + "Before you run" checklist
        User->>UI: Click "Next month >" twice
        UI->>FS: Update route to ?month=2026-12
        UI-->>User: Render "Draft" + "Month in progress" ("Approve & send" & "Next" disabled)
    end
```

#### B. Applying a Payslip Adjustment (`updatePayslip` + Bugs Observed)
```mermaid
sequenceDiagram
    actor User
    participant Drawer as Payslip Drawer UI
    participant CF as Cloud Function (updatePayslip)
    participant Grid as Table & Branch KPIs

    User->>Drawer: Click staff row (Entazul Ali khan)
    Drawer-->>User: Open drawer (Bonus=0, Deductions=None, Net=₹1,007)
    User->>Drawer: Enter Bonus=100, Note="AUDIT-TEST" & click "Save changes"
    Drawer->>Drawer: Validate HTML5/schema (Bonus>=0, AbsentFix range)
    alt Invalid (e.g., Bonus=-100 or AbsentFix=-50)
        Drawer-->>User: Show inline "Invalid input" (no network request)
    else Valid
        Drawer-->>User: Disable button -> "Saving…" (optimistic update on Deductions only)
        Drawer->>CF: POST /updatePayslip
        CF-->>Drawer: 200 OK (recomputed totals + attendance!)
        Note over CF,Drawer: Bug PR-01 — Server also recomputed Before joining (30 to 9), Holiday (0 to 2), Absent (0 to 19), jumping Base pay ₹0 to ₹667!
        Drawer-->>User: Update Net pay to ₹1,774 ("Save changes" stays enabled)
        Drawer->>Grid: Sync updated row & KPI card totals
    end
    User->>Drawer: Clear Note to "" & click "Save changes"
    Drawer->>CF: POST /updatePayslip
    CF-->>Drawer: 200 OK (Note="AUDIT-TEST" NOT cleared!)
    User->>Drawer: Close & reopen drawer
    Drawer-->>User: BUG: "Note: AUDIT-TEST" reappears
```

#### C. Generating Printable Payslip & Silent CSV Export
```mermaid
sequenceDiagram
    actor User
    participant UI as Payroll UI
    participant Tab as New Tab (Payslip HTML)

    User->>UI: Open staff row -> Click "Print payslip"
    UI->>Tab: Open new tab "Payslip for November 2026 · Maidul Ali Mondol"
    Tab-->>User: Render formatted payslip (No. PS-2026-11-BPET, INR words, 7 stats)
    Note over Tab: Defects — No DRAFT watermark, missing header logo, 9.9 h rounded to 10, 2 PT sessions omitted.

    User->>UI: Click "More payroll actions" -> "Export CSV"
    UI-->>User: Trigger silent browser download (no toast confirmation)
```

#### D. Hard-Stopped Lifecycle Actions (Documented from UI — Not Executed)
```mermaid
sequenceDiagram
    actor Admin
    participant UI as Payroll UI
    participant Backend as Payroll Backend (Inferred)

    Note over Admin,Backend: All actions below paused at HARD STOP for live dev safety
    Admin->>UI: Click "Run October payroll" (on Not Generated month)
    UI-->>Backend: Expected: generate draft run from attendance/leaves/PT/sales
    Admin->>UI: Click "More -> Recalculate" (on Draft month)
    UI-->>Backend: Expected: recount attendance/PT/sales, preserve adjustments
    Admin->>UI: Click "Approve and send payslips" (completed Draft only)
    UI-->>Backend: Expected: lock numbers, email PDF payslips, enable payouts
    Admin->>UI: Click "More -> Turn off payroll"
    UI-->>Backend: Expected: hide payroll module for branch (keep salaries/payslips)
```

---

## 5. Gap, Bug & Edge-Case Register

| ID | Severity | Category | Title & Verified Evidence |
|---|---|---|---|
| **PR-01** | **Blocker / Critical** | Calculation / Data Integrity | **Saving a `Bonus`/`Note` triggers unexpected attendance/holiday recalculation:** On `Entazul Ali khan` (Nov 2026), adding only `Bonus=100` + `Note="AUDIT-TEST"` silently changed `Before joining 30→9`, `Holiday 0→2`, `Absent 0→19`, jumping Base salary `₹0 → ₹667` and Net pay `₹1,007 → ₹1,774` (`+₹767` instead of `+₹100`). |
| **PR-02** | **High** | Validation / Financial | **Negative `Net pay` allowed with zero warning and drags down branch KPIs:** Setting `Other deduction=5000` produced `Net pay = -₹2,942` on `Entazul` and pulled branch KPI `Net pay` / `Still to pay` down from `₹9,274` to `₹4,658` (offsetting other staff members' payable salaries). |
| **PR-03** | **High** | Functional / Persistence | **Clearing `Note on payslip` does not persist:** Saving `Note=""` returned `200`, left `Note: AUDIT-TEST` visible, and reopening the drawer restored `AUDIT-TEST` in the textbox. |
| **PR-04** | **High** | Data Consistency | **`Salary setup` contradicts Payroll drafts & `Before you run` checklist:** `Salary setup` shows **only 1 staff** (`Somenath Chakraborty`, `PAY TO: Cash`, `1 staff · all set`), while `November 2026` has **6 staff**, `December 2026` has **5 staff + `1 not in this draft`**, and `October 2026` warns `"1 have no payment details"`. |
| **PR-05** | **Mid** | UI / Overlapping | **Carousel arrows (`<` / `>`) overlap module cards and clip `1 not in this draft`:** On `Main Branch` (before resize) and `somapp`, circular `<` / `>` buttons overlap the `Staff` card, hide the `Payroll` card, and clip `"1 not in this draft"` into `"th > ft"`. |
| **PR-06** | **Mid** | Data Display / Transparency | **PT sessions missing from Payslip Earnings when rate is 0 / unset:** Both `Maidul` (`2 PT`) and `Staff EDEP` (`2 PT`) show PT counts in the main table and KPI (`4`), yet show **no PT line item** in the drawer or printable payslip (unlike `Entazul`, who shows `0 sessions × ₹48 = ₹0`). |
| **PR-07** | **Mid** | Payslip / Compliance | **Unapproved `Draft` payslip prints without `"DRAFT"` watermark:** Clicking `Print payslip` on a `Draft` month renders an official numbered slip (`No. PS-2026-11-BPET`) stating *"This is a computer-generated payslip and does not need a signature"*, with no `DRAFT` indicator. |
| **PR-08** | **Mid** | Validation / UX | **Generic `"Invalid input"` validation error:** `Bonus = -100` and `Absent days fix = -50` both display only `"Invalid input"` with no explanation of valid min/max bounds. |
| **PR-09** | **Mid** | UX / Data Safety | **No unsaved-changes guard when closing Payslip drawer:** Closing with dirty/invalid inputs (`absentAdjust=-50`) discards changes silently with no confirmation dialog. |
| **PR-10** | **Mid** | UX / Optimistic UI | **Mixed optimistic vs server state during `Saving…`:** Deductions update immediately (`−₹50`, `−₹5,000`) while `Gross`, `Bonus`, and `Net pay` remain stale until `updatePayslip` responds, showing temporarily inconsistent math. |
| **PR-11** | **Mid** | Routing / Multi-Branch | **Branch switcher redirects away from `/staff/payroll` to `/`:** Switching from `Main Branch` to `basic branch` bounced the URL to `/` (and failed to refresh context immediately until reload/navigation). |
| **PR-12** | **Low** | Functional / Missing UX | **No staff search, role/status filters, bulk actions, or dirty-state reset:** Top bar only searches members/sales; Payroll lacks search/filter/checkboxes; `Save changes` remains enabled after a successful save. |
| **PR-13** | **Low** | Payslip / Visual & Rounding | **Printable payslip polish defects:** `9.9 h on the floor` rounds to `10 Hours on the floor`; gym logo image fails to render visibly next to `Demogym`; redundant `"INR Two Thousand Four Hundred Rupees Only"`. |
| **PR-14** | **Low** | Copy / Accuracy | **Grammar & wording mismatches:** Pre-flight says **`"1 have no payment details"`** (should be `"1 has"`); payslip footnote labels `Before joining` days as **`"30 unpaid days"`** (`"28 unpaid days"` after recalc). |
| **PR-15** | **Low** | UX / Feedback | **`Export CSV` gives zero feedback:** No toast, spinner, or download confirmation; `Approve & send` visual label differs from accessible name `"Approve and send payslips"`. |
| **PR-16** | **Low** | Console / A11y Hygiene | **18 React Router wildcard warnings** (`plans*`, `fees*`, …) on load, plus 2 DevTools form/autocomplete issues and no dynamic `<title>` (`ScoreFit Business` on all views). |

---

## 6. Cleanup Summary & Audit Boundaries

### Test Edits Made & Revert Status (`Demogym` · `Main Branch` · `November 2026` · `Entazul Ali khan`)
| Field | Initial Value | Max Test Value Used | Final Value After Cleanup | Reverted? |
|---|---|---|---|---|
| `Bonus (₹)` | Blank (`0`) | `100`, `250`, `-100` (blocked), `100.5` | `0` (blank on reopen) | **Yes** |
| `Salary advance (₹)` | Blank (`0`) | `50` | `0` (blank on reopen) | **Yes** |
| `Other deduction (₹)` | Blank (`0`) | `30`, `5000` | `0` (blank on reopen) | **Yes** |
| `Absent days fix` | Blank (`0`) | `-1`, `-50` (blocked), `+0.5` | `0` (blank on reopen) | **Yes** |
| `Note on payslip` | Blank | `"AUDIT-TEST"` | **`"AUDIT-TEST"` (stuck!)** | **No — Bug `PR-03`** (clearing to `""` fails on backend) |
| Attendance / Base Pay | `0/30` (`Before joining: 30`, `Base ₹0`) | — | **`2/30` (`Holiday: 2, Absent: 19, Before: 9`, `Base ₹667`)** | **No — Bug `PR-01`** (spontaneously recomputed by `updatePayslip`; branch KPI shifted `₹8,607 → ₹9,274`) |

*No edits were made to any other staff row, `October 2026`, `December 2026`, `Salary setup`, `basic branch`, `max branch`, or `somapp`.*

### Not Executed / Interrupted (Requires User Confirmation or Follow-Up)
- **HARD STOP (not clicked):** `Approve and send payslips`, `Run October payroll`, `Recalculate`, `Turn off payroll` (`Main Branch`), `Enable payroll` (`max branch`), and post-approval states (`Approved`, `Partially Paid`, `Paid`, payment recording, payslip emailing, locking/reversals).
- **Interrupted by server restart (18 Dec 2026):** Final snapshot of direct future-month URL `?month=2027-01`, malformed `?month=invalid`, mobile `360 × 640` viewport check of `/staff/payroll`, and confirming the branch selector settled cleanly back on `Main Branch`.
