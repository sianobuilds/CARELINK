# CARELINK UI/Workflow Upgrade

## What changed
- Replaced the shared placeholder-like secondary portals with role-specific workflows for family/guardian, nurse, recruitment, scheduling, subscription, and platform administration.
- Added separate navigation groups and role-specific dashboard metrics, workflows, and detail screens.
- Added richer seeded demo records for patient profiles, nurse profiles, visits, documents, job postings, applications, plans, and centers.
- Added create-item forms, inline status transitions, detail panels, document previews, text downloads, print actions, inquiry submission, and localStorage persistence per role.
- Added responsive earth-tone / ivory styles for the expanded screens.

## Routes
- `/` role selection
- `/carelink` center operations workspace
- `/guardian` family / guardian portal
- `/nurse-portal` nurse portal
- `/recruitment` center recruitment
- `/schedule` visit scheduling
- `/subscription` center subscription
- `/admin` platform administration

## Demo data notice
All names, patient details, nurse credentials, visits, and financial figures are synthetic demonstration data. Document downloads are plain-text demo copies, not legally effective documents. No real payment, identity verification, medical record, or government system integration is implemented.

## Run
```bash
cd "$HOME/CARELINK/frontend"
npm install
npm run build
npm run dev
```
