# pacific-erp

## Pacific Academy ERP
A working pilot for language training, visa services, staff and campus operations. The interface is in English. Dates use Asia/Dhaka. Prices are whole BDT. The sample people, marks, amounts and stock are fictional.

## Run
Use Node.js 24. The prebuilt UI in public/ works with node server.mjs without installing dependencies. Visit http://localhost:3000. Set PORT and DB to change the port or SQLite filename. A new database automatically receives sample data. Never use real student photos, passwords, financial records or employee details in demo mode.

Use npm ci and npm run build to change the UI. Run npm test for isolated API checks. The tests use port 3217 and an in-memory database.

## Walkthrough
1. Open the top-right account menu to try 11 demo roles. The menu also offers Sign in. Ctrl+K or Cmd+K opens role-specific search. Scroll the sidebar to Campus and Administration, or use the mobile drawer.
2. Settings controls institute text, pass threshold, ID accent and expiry, sender address, payment text and device reference. The latter settings do not connect a provider.
3. Add a student or employee with a JPEG, PNG or WebP portrait. The browser prepares a cropped JPEG for the card. After saving, the printable ID opens automatically. The ID stays tied to the stable PA or E record number. Reopen from the directory. People registered without a photo can add one by editing their profile. Changes to settings affect reprints. Use 100% scale for the 86 mm wide layout. Verify dimensions with the printer before ordering cards.
4. Create a class and section in Learning, assign its instructor and set the weekly routine. Assign students in Students. Post a syllabus, study link, live class link, assessment or assignment. A linked student can submit a short answer or document link by the inclusive deadline. Classes supports attendance and one latest test score per student. Record reports supports date and status filters. Certificates are printable drafts based on that score and the current pass threshold, without exam history, signatures or external verification.
5. In Library the first N5 issue and first N4 issue are each free per student across all titles. Later issues at that level create a full fee invoice even after a return. Other levels are billed from the start. Returns restore inventory without cancelling charges. E-books use HTTPS links.
6. Hostel allocation creates one current-month invoice. Use Bill month for each subsequent month. No proration. The unique month rule applies per stay. Check out releases the bed. Transfers and refunds need accounting review.
7. The Accountant issues invoices, records collections, prepares salary and submits operating expenses. Managing Director approves or declines. Accountant records the actual external payment with a unique reference. Salaries are basic plus allowances and bonus less deductions. Paid salaries are counted only once. Cash flow is collections less paid costs, not profit. Reports shows receivables and outstanding obligations separately. Employees use My workspace for leave and paid payslips.
8. Notices includes dated holidays and announcements. Guardian feedback is visible to operations and the linked guardian profile. Holidays are informational. Transport stores route, vehicle, driver and schedule.
9. Users creates or disables accounts linked to one staff member or one student. A guardian currently links to one student per account. The managing director can grant all roles. Administrators cannot grant or disable managing directors. Demo roles use fixed fictional identities. To test account-only access, create a managing director account first, verify sign-in, then restart with DEMO=off and the same DB. This disables the role header for unauthenticated requests. The server uses salted scrypt password hashes and eight-hour in-memory cookie sessions. Restart invalidates sessions. The stock demo grants unauthenticated role switching by design.

## Source
- src/main.jsx contains React screens, the form workflows and role navigation.
- src/ui contains shadcn/ui components from the official new-york-v4 registry, using Radix UI. src/theme.css defines the academy palette and responsive and print styles. The logo is from https://pacificacademyjp.com/wp-content/uploads/2025/07/pacific-logo-scaled.png.
- build.mjs builds Tailwind CSS and bundles React, Lucide and local Inter fonts. public/ is the deployable frontend served by server.mjs.
- server.mjs handles GET /api/state, POST /api/action, /api/login and /api/logout. The API checks access by role and linked record, and writes changes and audit events within one SQLite transaction. schema.sql creates the relational tables and indexes. test.mjs covers roles, arithmetic, repeat issues, hostel billing, class scope, account links and rollback.

## Production boundary
Keep the demo private. This build has no live payment, email, biometric device, video hosting or bank integration. Review roles and separation of duties, including self-approval and privileged account creation. Add rate limiting, managed MFA, forced HTTPS, session revocation, credential recovery, data retention, protected media storage and backup restore tests. Plan indexed paginated queries instead of full state downloads and a migration strategy before scaling. Confirm local payroll, tax, fee and certificate policies. The pilot does not provide double-entry accounting or controlled reversals.
