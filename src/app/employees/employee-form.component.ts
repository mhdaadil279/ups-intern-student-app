import { Component, OnInit, inject, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EmployeeService } from '../services/employee.service';
import { DEPARTMENTS, EmployeeInput, EmployeeStatus, STATUSES } from '../models/employee';

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <a routerLink="/employees" class="back">Back to employees</a>
    <h1>{{ id() ? 'Edit employee' : 'Add employee' }}</h1>

    @if (notFound) {
      <div class="empty"><p>This employee no longer exists.</p></div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="save()" class="form" novalidate>
        <div class="field">
          <label for="firstName">First name</label>
          <input id="firstName" formControlName="firstName" autocomplete="given-name">
          @if (invalid('firstName')) { <small class="error">Enter a first name.</small> }
        </div>
        <div class="field">
          <label for="lastName">Last name</label>
          <input id="lastName" formControlName="lastName" autocomplete="family-name">
          @if (invalid('lastName')) { <small class="error">Enter a last name.</small> }
        </div>
        <div class="field">
          <label for="email">Work email</label>
          <input id="email" type="email" formControlName="email" autocomplete="email">
          @if (invalid('email')) { <small class="error">Enter a valid email, like name&#64;company.com.</small> }
        </div>
        <div class="field">
          <label for="phone">Phone</label>
          <input id="phone" type="tel" formControlName="phone" autocomplete="tel">
        </div>
        <div class="field">
          <label for="department">Department</label>
          <select id="department" formControlName="department">
            @for (d of departments; track d) { <option [value]="d">{{ d }}</option> }
          </select>
        </div>
        <div class="field">
          <label for="jobTitle">Job title</label>
          <input id="jobTitle" formControlName="jobTitle">
          @if (invalid('jobTitle')) { <small class="error">Enter a job title.</small> }
        </div>
        <div class="field">
          <label for="salary">Yearly salary (USD)</label>
          <input id="salary" type="number" min="0" step="1000" formControlName="salary">
          @if (invalid('salary')) { <small class="error">Enter a salary of 0 or more.</small> }
        </div>
        <div class="field">
          <label for="hireDate">Hire date</label>
          <input id="hireDate" type="date" formControlName="hireDate">
          @if (invalid('hireDate')) { <small class="error">Pick a hire date.</small> }
        </div>
        <div class="field">
          <label for="status">Status</label>
          <select id="status" formControlName="status">
            @for (s of statuses; track s) { <option [value]="s">{{ s }}</option> }
          </select>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary">{{ id() ? 'Save changes' : 'Add employee' }}</button>
          <a routerLink="/employees" class="btn">Cancel</a>
        </div>
      </form>
    }
  `
})
export class EmployeeFormComponent implements OnInit {
  /** Bound from the :id route param via withComponentInputBinding(). */
  readonly id = input<string>();

  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(EmployeeService);
  private readonly router = inject(Router);

  readonly departments = DEPARTMENTS;
  readonly statuses = STATUSES;
  notFound = false;

  readonly form = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    department: [DEPARTMENTS[0], Validators.required],
    jobTitle: ['', Validators.required],
    salary: [0, [Validators.required, Validators.min(0)]],
    hireDate: [new Date().toISOString().slice(0, 10), Validators.required],
    status: ['Active' as EmployeeStatus, Validators.required]
  });

  ngOnInit(): void {
    const id = this.id();
    if (!id) return;
    const existing = this.service.getById(id);
    if (!existing) {
      this.notFound = true;
      return;
    }
    const { id: _ignored, ...values } = existing;
    this.form.setValue(values);
  }

  invalid(name: keyof EmployeeInput): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const value: EmployeeInput = this.form.getRawValue();
    const id = this.id();
    if (id) this.service.edit(id, value);
    else this.service.add(value);
    this.router.navigate(['/employees']);
  }
}
