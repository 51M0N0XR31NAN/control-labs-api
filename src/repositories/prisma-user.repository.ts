import {
  Prisma,
  PrismaClient,
  User as PrismaUser
} from '@prisma/client';

import {
  ICreateUserDTO,
  IUpdateUserDTO
} from '../dtos/user.dto';

import { DomainError } from '../errors/domain.error';

import {
  User,
  UserFilters,
  UserRepository,
  UserWithPasswordHash
} from './user.repository';

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateUserDTO): Promise<User> {
    try {
      const user = await this.database.user.create({
        data: {
          email: input.email,
          nombre: input.nombre,
          rol: input.rol,
          activo: input.activo ?? true
        }
      });

      return this.toDomain(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un usuario con ese correo.'
        );
      }

      throw error;
    }
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    const users = await this.database.user.findMany({
      where: {
        ...(filters.rol !== undefined
          ? { rol: filters.rol }
          : {}),
        ...(filters.activo !== undefined
          ? { activo: filters.activo }
          : {})
      },
      orderBy: [
        { nombre: 'asc' },
        { email: 'asc' }
      ]
    });

    return users.map((user) => this.toDomain(user));
  }

  public async findById(id: string): Promise<User | null> {
    const user = await this.database.user.findUnique({
      where: { id }
    });

    return user ? this.toDomain(user) : null;
  }

  public async findByEmail(email: string): Promise<User | null> {
    const user = await this.database.user.findUnique({
      where: { email }
    });

    return user ? this.toDomain(user) : null;
  }
  public async findCredentialByEmail(
    email: string
  ): Promise<UserWithPasswordHash | null> {
    const user = await this.database.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        nombre: true,
        rol: true,
        activo: true,
        passwordHash: true,
        createdAt: true
      }
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      passwordHash: user.passwordHash,
      createdAt: user.createdAt
    };
  }

  public async update(
    id: string,
    input: IUpdateUserDTO
  ): Promise<User | null> {
    try {
      const user = await this.database.user.update({
        where: { id },
        data: {
          ...(input.email !== undefined
            ? { email: input.email }
            : {}),
          ...(input.nombre !== undefined
            ? { nombre: input.nombre }
            : {}),
          ...(input.rol !== undefined
            ? { rol: input.rol }
            : {}),
          ...(input.activo !== undefined
            ? { activo: input.activo }
            : {})
        }
      });

      return this.toDomain(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        return null;
      }

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Ya existe un usuario con ese correo.'
        );
      }

      throw error;
    }
  }

  public async countActiveLoans(userId: string): Promise<number> {
    return this.database.loan.count({
      where: {
        OR: [
          { instructorId: userId },
          { guardaId: userId }
        ],
        estado: 'PENDIENTE_APROBACION'
      }
    });
  }

  public async countActiveIncidents(
    userId: string
  ): Promise<number> {
    return this.database.incident.count({
      where: {
        reportedBy: userId,
        estado: 'PENDIENTE'
      }
    });
  }

  private toDomain(user: PrismaUser): User {
    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol,
      activo: user.activo,
      createdAt: user.createdAt
    };
  }
}