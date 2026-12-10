import { Injectable, signal } from '@angular/core';
import { Employee, EmployeeInput } from '../models/employee';

const STORAGE_KEY = 'staffroom.employees.v1';

const SEED: Employee[] = [
  { id: 'e1', firstName: 'Amara', lastName: 'Okafor', email: 'amara.okafor@example.com', phone: '555-0101', department: 'Engineering', jobTitle: 'Staff Engineer', salary: 142000, hireDate: '2019-03-11', status: 'Active' },
  { id: 'e2', firstName: 'Lucas', lastName: 'Moreau', email: 'lucas.moreau@example.com', phone: '555-0102', department: 'Design', jobTitle: 'Product Designer', salary: 96000, hireDate: '2021-07-05', status: 'Active' },
  { id: 'e3', firstName: 'Priya', lastName: 'Raman', email: 'priya.raman@example.com', phone: '555-0103', department: 'Finance', jobTitle: 'Financial Controller', salary: 118000, hireDate: '2018-01-22', status: 'On leave' },
  { id: 'e4', firstName: 'Tomás', lastName: 'Herrera', email: 'tomas.herrera@example.com', phone: '555-0104', department: 'Sales', jobTitle: 'Account Executive', salary: 88000, hireDate: '2022-09-12', status: 'Active' },
  { id: 'e5', firstName: 'Hannah', lastName: 'Berg', email: 'hannah.berg@example.com', phone: '555-0105', department: 'People', jobTitle: 'HR Business Partner', salary: 91000, hireDate: '2020-02-17', status: 'Active' },
  { id: 'e6', firstName: 'Kenji', lastName: 'Watanabe', email: 'kenji.watanabe@example.com', phone: '555-0106', department: 'Operations', jobTitle: 'Operations Lead', salary: 99000, hireDate: '2017-11-30', status: 'Left' }
];

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private readonly _employees = signal<Employee[]>(this.load());
  readonly employees = this._employees.asReadonly();

  getById(id: string): Employee | undefined {
    return this._employees().find(e => e.id === id);
  }

  add(input: EmployeeInput): Employee {
    const employee: Employee = { ...input, id: crypto.randomUUID() };
    this.update(list => [...list, employee]);
    return employee;
  }

  edit(id: string, input: EmployeeInput): void {
    this.update(list => list.map(e => (e.id === id ? { ...input, id } : e)));
  }

  remove(id: string): void {
    this.update(list => list.filter(e => e.id !== id));
  }

  private update(fn: (list: Employee[]) => Employee[]): void {
    this._employees.update(fn);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._employees()));
    } catch {
      /* storage unavailable: keep working in memory */
    }
  }

  private load(): Employee[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as Employee[];
    } catch {
      /* fall through to seed data */
    }
    return SEED;
  }
}
