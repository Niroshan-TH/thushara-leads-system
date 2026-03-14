## Thushara Enterprises – Sales Lead Management System

Monorepo:

- `backend/`: Node.js + Express REST API + MySQL
- `frontend/`: React + Bootstrap (Vite)

### Quick start (local)

1. Create MySQL database (example: `thushara_leads`) and run schema:

```sql
SOURCE backend/db/schema.sql;
```

2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

3. Frontend

```bash
cd frontend
npm install
npm run dev
```

