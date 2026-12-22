CARELINK Role-Based UX Rebuild
- Replace frontend/src/app/carelink/page.tsx with this file.
- Includes role switcher for demo preview: Center Admin / Visiting Nurse / Patient-Guardian.
- Each role has distinct menus and workspaces.
- Family view is scoped to one linked patient (Kim Jeong-suk).
- Nurse view shows own assigned patients, personal schedule, recruitment board and applications.
- Center view separates workforce management from recruitment.
- Nursing visit record includes vitals, intervention, action plan, next visit and explicit demo-image placeholders.
- Brand click returns to the active role's home dashboard.
- All data in this UI is demo-only local sample data. No real patient data, uploaded clinical photos, actual payment, or secure production authorization is implemented.
Run `npm run build` from frontend to type-check before replacing the running demo.
