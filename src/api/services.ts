import { api } from './client';
import type {
  LoginDto,
  LoginResponse,
  PeopleDto,
  RegisterUserDto,
  TotalsResponseDto,
  TransactionDto,
  UpsertPeopleDto,
  UpsertTransactionDto,
  UserDto,
} from './types';

// ----- Auth -----
export const authApi = {
  login: (dto: LoginDto) => api.post<LoginResponse>('/auth/login', dto).then((r) => r.data),
};

// ----- Users (gestão interna, requer estar logado) -----
export const usersApi = {
  getAll: () => api.get<UserDto[]>('/auth/users').then((r) => r.data),
  create: (dto: RegisterUserDto) => api.post<UserDto>('/auth/register', dto).then((r) => r.data),
  remove: (id: number) => api.delete(`/auth/users/${id}`),
};

// ----- People -----
export const peopleApi = {
  getAll: () => api.get<PeopleDto[]>('/people').then((r) => r.data),
  getById: (id: number) => api.get<PeopleDto>(`/people/${id}`).then((r) => r.data),
  create: (dto: UpsertPeopleDto) => api.post<PeopleDto>('/people', dto).then((r) => r.data),
  update: (id: number, dto: UpsertPeopleDto) => api.put<PeopleDto>(`/people/${id}`, dto).then((r) => r.data),
  remove: (id: number) => api.delete(`/people/${id}`),
};

// ----- Transactions -----
export const transactionApi = {
  getAll: () => api.get<TransactionDto[]>('/transaction').then((r) => r.data),
  getByPeopleId: (peopleId: number) =>
    api.get<TransactionDto[]>(`/transaction/people/${peopleId}`).then((r) => r.data),
  getById: (id: number) => api.get<TransactionDto>(`/transaction/${id}`).then((r) => r.data),
  create: (dto: UpsertTransactionDto) => api.post<TransactionDto>('/transaction', dto).then((r) => r.data),
  update: (id: number, dto: UpsertTransactionDto) =>
    api.put<TransactionDto>(`/transaction/${id}`, dto).then((r) => r.data),
  remove: (id: number) => api.delete(`/transaction/${id}`),
  /** Consulta de totais: totais por pessoa + total geral (GET /api/transaction/totals) */
  getTotals: () => api.get<TotalsResponseDto>('/transaction/totals').then((r) => r.data),
};
