import {
  ICreateUserDTO,
  IUpdateUserDTO
} from '../dtos/user.dto';

export interface User {
  id: string;
  email: string;
  nombre: string;
  rol: string;
  activo: boolean;
  createdAt: Date;
}

export interface UserFilters {
  rol?: string;
  activo?: boolean;
}

export interface UserWithPasswordHash extends User {
  passwordHash: string | null;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  findByEmail(email: string): Promise<User | null>;
  findCredentialByEmail(
    email: string
  ): Promise<UserWithPasswordHash | null>;
  update(id: string, input: IUpdateUserDTO): Promise<User | null>;
  countActiveLoans(userId: string): Promise<number>;
  countActiveIncidents(userId: string): Promise<number>;
}