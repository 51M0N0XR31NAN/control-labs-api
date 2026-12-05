export type UserRole =
  | 'INSTRUCTOR'
  | 'GUARDA'
  | 'ADMIN';

export interface ICreateUserDTO {
  email: string;
  nombre: string;
  rol: UserRole;
  activo?: boolean;
}

export interface IUpdateUserDTO {
  email?: string;
  nombre?: string;
  rol?: UserRole;
  activo?: boolean;
}