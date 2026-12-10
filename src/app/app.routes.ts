import { Routes } from '@angular/router';
import { EmployeeListComponent } from './employees/employee-list.component';
import { EmployeeFormComponent } from './employees/employee-form.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'employees' },
  { path: 'employees', component: EmployeeListComponent, title: 'Employees' },
  { path: 'employees/new', component: EmployeeFormComponent, title: 'Add employee' },
  { path: 'employees/:id/edit', component: EmployeeFormComponent, title: 'Edit employee' },
  { path: '**', redirectTo: 'employees' }
];
