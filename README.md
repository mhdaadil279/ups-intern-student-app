# Staffroom – Employee Management (Angular 18)

A small employee directory built with standalone components, signals and reactive forms.

## Features
- List employees with search, department filter and sorting
- Headcount and payroll summary
- Add and edit employees (reactive form with validation)
- Delete with inline confirmation
- Data persists in the browser's localStorage (seeded with sample data on first run)

## Run it
```bash
npm install
npm start        # http://localhost:4200
npm run build    # production build in dist/
```
Requires Node 18.19+ or 20+.

## Structure
```
src/app/
  models/employee.ts            Employee types, departments, statuses
  services/employee.service.ts  Signal-based store + localStorage persistence
  employees/employee-list.component.ts
  employees/employee-form.component.ts   Used for both add and edit
  app.routes.ts, app.config.ts, app.component.ts
```

## Next steps
Swap `EmployeeService` internals for `HttpClient` calls to connect a real API; the components only use its public methods.
