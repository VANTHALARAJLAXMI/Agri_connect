# Contributing Guide | సహకార మార్గదర్శకాలు

## Branch Ownership

- Create one branch per feature or bug fix.
- Use names such as `frontend/auth`, `backend/crop-api`, or `fix/weather-validation`.
- Do not commit directly to `main`.
- Pull the latest `main` before starting work.

## Before a Pull Request

```powershell
npm --prefix backend install
npm --prefix frontend install
npm --prefix frontend run build
```

- Keep secrets in `backend/.env`.
- Update API documentation when endpoints change.
- Update Telugu and English text together.
- Test the frontend and backend locally.

## Pull Request Checklist

- [ ] The change works locally.
- [ ] No passwords, database URLs, or tokens are committed.
- [ ] English and Telugu labels are both present.
- [ ] API routes and request/response formats are documented.
- [ ] No generated `node_modules` or `build` files are included.

