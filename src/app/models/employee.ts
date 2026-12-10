export type EmployeeStatus = 'Active' | 'On leave' | 'Left';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  jobTitle: string;
  salary: number;
  hireDate: string; // yyyy-MM-dd
  status: EmployeeStatus;
}

export type EmployeeInput = Omit<Employee, 'id'>;

export const DEPARTMENTS = ['Engineering', 'Design', 'Sales', 'Marketing', 'Finance', 'People', 'Operations'];
export const STATUSES: EmployeeStatus[] = ['Active', 'On leave', 'Left'];
