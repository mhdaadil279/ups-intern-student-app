import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../services/employee.service';
import { DEPARTMENTS, Employee } from '../models/employee';

type SortKey = 'name' | 'department' | 'hireDate' | 'salary';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [RouterLink, FormsModule, CurrencyPipe, DatePipe],
  template: `
    <section class="summary">
      <div>
        <h1>{{ active() }} people working here</h1>
        <p class="muted">{{ total() }} on record across {{ departmentCount() }} departments.</p>
      </div>
      <div class="payroll">
        <span class="muted">Yearly payroll, active staff</span>
        <strong>{{ payroll() | currency: 'USD' : 'symbol' : '1.0-0' }}</strong>
      </div>
    </section>

    <section class="toolbar">
      <input type="search" placeholder="Search by name, email or title"
             aria-label="Search employees"
             [ngModel]="search()" (ngModelChange)="search.set($event)">
      <select aria-label="Filter by department" [ngModel]="department()" (ngModelChange)="department.set($event)">
        <option value="">All departments</option>
        @for (d of departments; track d) { <option [value]="d">{{ d }}</option> }
      </select>
      <select aria-label="Sort by" [ngModel]="sortKey()" (ngModelChange)="sortKey.set($event)">
        <option value="name">Sort: name</option>
        <option value="department">Sort: department</option>
        <option value="hireDate">Sort: newest hires</option>
        <option value="salary">Sort: salary, high to low</option>
      </select>
    </section>

    @if (filtered().length === 0) {
      <div class="empty">
        <p>No employees match these filters.</p>
        <button class="btn" (click)="clearFilters()">Clear filters</button>
      </div>
    } @else {
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Employee</th><th>Department</th><th>Hired</th>
              <th class="num">Salary</th><th>Status</th><th><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            @for (e of filtered(); track e.id) {
              <tr>
                <td>
                  <div class="person">
                    <span class="avatar" aria-hidden="true">{{ e.firstName[0] }}{{ e.lastName[0] }}</span>
                    <div>
                      <div class="name">{{ e.firstName }} {{ e.lastName }}</div>
                      <div class="muted small">{{ e.jobTitle }} · {{ e.email }}</div>
                    </div>
                  </div>
                </td>
                <td>{{ e.department }}</td>
                <td>{{ e.hireDate | date: 'mediumDate' }}</td>
                <td class="num">{{ e.salary | currency: 'USD' : 'symbol' : '1.0-0' }}</td>
                <td><span class="badge" [class]="statusClass(e)">{{ e.status }}</span></td>
                <td class="actions">
                  @if (pendingDelete() === e.id) {
                    <span class="small">Delete {{ e.firstName }}?</span>
                    <button class="btn btn-danger btn-sm" (click)="confirmDelete(e)">Delete</button>
                    <button class="btn btn-sm" (click)="pendingDelete.set(null)">Keep</button>
                  } @else {
                    <a class="btn btn-sm" [routerLink]="['/employees', e.id, 'edit']">Edit</a>
                    <button class="btn btn-sm" (click)="pendingDelete.set(e.id)">Delete</button>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `
})
export class EmployeeListComponent {
  private readonly service = inject(EmployeeService);
  readonly departments = DEPARTMENTS;

  readonly search = signal('');
  readonly department = signal('');
  readonly sortKey = signal<SortKey>('name');
  readonly pendingDelete = signal<string | null>(null);

  readonly total = computed(() => this.service.employees().length);
  readonly active = computed(() => this.service.employees().filter(e => e.status === 'Active').length);
  readonly departmentCount = computed(() => new Set(this.service.employees().map(e => e.department)).size);
  readonly payroll = computed(() =>
    this.service.employees().filter(e => e.status !== 'Left').reduce((sum, e) => sum + e.salary, 0));

  readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const dept = this.department();
    const list = this.service.employees().filter(e =>
      (!dept || e.department === dept) &&
      (!q || `${e.firstName} ${e.lastName} ${e.email} ${e.jobTitle}`.toLowerCase().includes(q)));

    switch (this.sortKey()) {
      case 'department': return [...list].sort((a, b) => a.department.localeCompare(b.department) || a.lastName.localeCompare(b.lastName));
      case 'hireDate': return [...list].sort((a, b) => b.hireDate.localeCompare(a.hireDate));
      case 'salary': return [...list].sort((a, b) => b.salary - a.salary);
      default: return [...list].sort((a, b) => a.lastName.localeCompare(b.lastName));
    }
  });

  statusClass(e: Employee): string {
    return 'badge status-' + e.status.toLowerCase().replace(' ', '-');
  }

  clearFilters(): void {
    this.search.set('');
    this.department.set('');
  }

  confirmDelete(e: Employee): void {
    this.service.remove(e.id);
    this.pendingDelete.set(null);
  }
}
