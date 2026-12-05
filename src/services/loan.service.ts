import { ICreateLoanDTO } from '../dtos/loan.dto';
import { DomainError } from '../errors/domain.error';
import {
  Loan,
  LoanFilters,
  LoanRepository
} from '../repositories/loan.repository';

const MAX_BIGINT_ID = 9223372036854775807n;

export class LoanService {
  constructor(private readonly loanRepository: LoanRepository) {}

  public async createLoan(input: ICreateLoanDTO): Promise<Loan> {
    if (!Number.isInteger(input.numeroPc) || input.numeroPc <= 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El número de PCs debe ser un entero positivo.'
      );
    }

    if (!this.isUuid(input.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El roomId debe ser un UUID válido.'
      );
    }

    if (!this.isUuid(input.instructorId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El instructorId debe ser un UUID válido.'
      );
    }

    if (!this.isUuid(input.guardaId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El guardaId debe ser un UUID válido.'
      );
    }

    return this.loanRepository.create({
      roomId: input.roomId.toLowerCase(),
      instructorId: input.instructorId.toLowerCase(),
      guardaId: input.guardaId.toLowerCase(),
      numeroPc: input.numeroPc
    });
  }

  public async getLoans(filters: LoanFilters = {}): Promise<Loan[]> {
    if (filters.roomId !== undefined && !this.isUuid(filters.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un UUID válido.'
      );
    }

    return this.loanRepository.findAll({
      roomId: filters.roomId?.toLowerCase()
    });
  }

  public async getLoanDetail(id: string): Promise<Loan> {
    this.validateId(id);

    const loan = await this.loanRepository.findById(id);

    if (!loan) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un préstamo con identificador ${id}.`
      );
    }

    return loan;
  }

  public async acceptLoan(id: string): Promise<Loan> {
    this.validateId(id);

    const updatedLoan = await this.loanRepository.updateStatus(
      id,
      'PENDIENTE_APROBACION',
      'APROBADO_Y_FIRMADO'
    );

    if (updatedLoan) {
      return updatedLoan;
    }

    const currentLoan = await this.loanRepository.findById(id);

    if (!currentLoan) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un préstamo con identificador ${id}.`
      );
    }

    throw new DomainError(
      'CONFLICT',
      'El préstamo ya fue aceptado y no puede aceptarse nuevamente.'
    );
  }

  private validateId(id: string): void {
    if (
      !/^[1-9]\d*$/.test(id) ||
      id.length > 19 ||
      BigInt(id) > MAX_BIGINT_ID
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo debe ser un entero positivo válido.'
      );
    }
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    );
  }
}