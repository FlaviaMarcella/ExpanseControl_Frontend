// Tipos espelhando exatamente os DTOs (records) do backend C#.
// Mantenha isso sincronizado manualmente sempre que um DTO mudar na API —
// não existe geração automática aqui (diferente de OpenAPI codegen), então
// é responsabilidade sua manter os dois lados alinhados.

export type Relationship =
  | 'Father'
  | 'Mother'
  | 'Child'
  | 'Sibling'
  | 'Grandparent'
  | 'UncleAunt'
  | 'Cousin'
  | 'Friend'
  | 'Other';

export const RELATIONSHIP_LABELS: Record<Relationship, string> = {
  Father: 'Pai',
  Mother: 'Mãe',
  Child: 'Filho(a)',
  Sibling: 'Irmão(ã)',
  Grandparent: 'Avô(ó)',
  UncleAunt: 'Tio(a)',
  Cousin: 'Primo(a)',
  Friend: 'Amigo(a)',
  Other: 'Outro',
};

export type TypeTransaction = 'Receive' | 'Expense';

export const TRANSACTION_TYPE_LABELS: Record<TypeTransaction, string> = {
  Receive: 'Receita',
  Expense: 'Despesa',
};

/** Espelha ExpenseControl.Api.Dto.PeopleDto */
export interface PeopleDto {
  id: number;
  name: string;
  lastName: string;
  dateOfBirth: string; // formato ISO "yyyy-MM-dd" (DateOnly do C#)
  age: number;
  relationship: Relationship;
  email: string;
  phone: string;
}

/** DTO de entrada para criar/atualizar uma pessoa (sem id/age, calculados no backend) */
export type UpsertPeopleDto = Omit<PeopleDto, 'id' | 'age'>;

/** Espelha ExpenseControl.Api.Dto.TransactionDto */
export interface TransactionDto {
  id: number;
  description: string;
  amount: number;
  date: string; // ISO date
  type: TypeTransaction;
  people: PeopleDto;
}

/** DTO de entrada para criar/atualizar uma transação */
export interface UpsertTransactionDto {
  description: string;
  amount: number;
  date: string;
  type: TypeTransaction;
  people: { id: number };
}

/** Espelha ExpenseControl.Api.Dto.UserDto (resposta da API — nunca contém senha) */
export interface UserDto {
  id: number;
  username: string;
  people: PeopleDto | null;
}

/** Espelha ExpenseControl.Api.Dto.RegisterUserDto */
export interface RegisterUserDto {
  username: string;
  password: string;
  peopleId: number | null;
}

/** Espelha ExpenseControl.Api.Dto.LoginDto */
export interface LoginDto {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
}

/** Espelha ExpenseControl.Api.Dto.PersonTotalsDto */
export interface PersonTotalsDto {
  peopleId: number;
  name: string;
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

/** Espelha ExpenseControl.Api.Dto.TotalsResponseDto */
export interface TotalsResponseDto {
  people: PersonTotalsDto[];
  grandTotalIncome: number;
  grandTotalExpense: number;
  grandBalance: number;
}

/** Formato padrão do ProblemDetails devolvido pelo middleware de exceções do backend */
export interface ProblemDetails {
  status: number;
  title: string;
  detail?: string;
}
