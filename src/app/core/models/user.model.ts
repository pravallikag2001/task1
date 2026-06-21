export type UserRole = "admin" | "user";

export interface User {
  id: number;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
}

export interface AuthSession {
  id :number;
  name : string;
  email : string;
  role : UserRole
}