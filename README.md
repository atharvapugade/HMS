# Stirox HMS — Hospital Management System

**Stirox HMS** by **Stirox Technologies Pvt Ltd** is a frontend-only prototype built for Indian hospitals, pre-loaded with realistic clinical and operational data for **Shree Sai Multispeciality Hospital, Pune**.

---

## Tech Stack

- **Framework**: Next.js (App Router) + TypeScript
- **Styling**: Tailwind CSS with custom CSS variables (`app/globals.css`)
- **Icons**: `lucide-react`
- **Charts**: `recharts`
- **Session State**: `zustand` (`lib/store/hmsStore.ts`)
- **Data & Services**: Typed mock datasets in `/data` accessed exclusively through Promise-based functions in `/lib/services`

---

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You will land on `/login`, where you can sign in or click any demo role:

- **Admin** — Full hospital overview, reports, and settings
- **Doctor** — OPD queue, consultation, prescription builder, IPD beds, and lab orders
- **Receptionist** — Patient registration, appointments, OPD queue, billing, and bed admissions
- **Pharmacist** — Medicine inventory, low-stock & expiry alerts, prescription dispensing, and purchase entry
- **Lab Technician** — Sample collection, test result entry, and printable diagnostic reports

### Production Build Check

```bash
npm run build
npm run lint
```

---

## Folder Structure

```text
├── app/
│   ├── login/                 # Split-layout login & demo role switcher
│   └── (hms)/                 # Authenticated AppShell layout & all 13 clinical modules
│       ├── dashboard/
│       ├── patients/          # Directory, New Registration (/new), Profile (/[id])
│       ├── appointments/
│       ├── queue/             # Doctor-wise OPD queue + Waiting Room TV Display Mode
│       ├── consultation/      # Vitals, Rx builder with autocomplete, Printable Rx
│       ├── ipd/               # Visual 40-bed ward map (General, Semi-private, Private, ICU)
│       ├── billing/           # GST-compliant invoicing & printable receipts
│       ├── pharmacy/          # 120 medicines, dispense & purchase entry
│       ├── laboratory/        # Sample tracking, result entry & printable lab reports
│       ├── staff/             # 12 doctors directory & availability status
│       ├── reports/           # Collection, department OPD, and doctor revenue summaries
│       └── settings/          # Hospital profile, logo upload preview, and fee structure
├── components/
│   ├── layout/                # AppShell, collapsible sidebar, topbar, role/language toggles
│   └── ui/                    # DataTable, StatCard, StatusBadge, PageHeader, EmptyState, ConfirmDialog, Stepper, Modal, ToastContainer
├── data/                      # Typed Indian mock datasets (60 patients, 12 doctors, 9 depts, 80 appointments, 40 beds, 120 meds, 35 lab tests, 50 invoices)
├── lib/
│   ├── services/              # Promise-based service layer (swap for MongoDB API calls later)
│   ├── store/                 # Zustand in-memory store for live session persistence
│   ├── i18n/                  # English / हिंदी / मराठी navigation & dashboard labels
│   └── utils/                 # ₹ Indian currency, dd MMM yyyy date, +91 phone, UHID formatters
└── types/                     # Shared TypeScript interfaces
```

---

## Replacing `/lib/services` with MongoDB API Routes

All UI components read and mutate data through `/lib/services/*` (`getPatients`, `createPatient`, `createAppointment`, `saveConsultation`, `admitPatientToBed`, `createInvoice`, `dispenseMedicines`, `updateLabTestStatus`, etc.), and every function already returns a `Promise`.

To connect a MongoDB backend later without changing any UI screens:

1. **Add Next.js Route Handlers** under `app/api/` (for example `app/api/patients/route.ts`, `app/api/appointments/route.ts`, etc.) connected to MongoDB via `mongoose` or the official `mongodb` driver.
2. **Replace the body of each function in `/lib/services/*.ts`** with a `fetch()` call to the corresponding `/api/*` endpoint:
   ```ts
   // Before (in-memory mock + Zustand)
   export async function getPatients(): Promise<Patient[]> {
     await simulateLatency();
     return useHmsStore.getState().patients;
   }

   // After (MongoDB-backed API route)
   export async function getPatients(): Promise<Patient[]> {
     const res = await fetch('/api/patients', { cache: 'no-store' });
     if (!res.ok) throw new Error('Failed to load patients');
     const data = await res.json();
     useHmsStore.getState().setPatients(data);
     return data;
   }
   ```
3. Keep `useHmsStore.getState().set...()` updated after `POST`/`PATCH` responses (or migrate reads to React Query / SWR) so the UI stays reactive.
