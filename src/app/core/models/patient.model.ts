export interface Patient {
  id: string;
  tcNo: string;
  firstName: string;
  lastName: string;
  fullName: string;
  birthDate: string;
  age: number;
  gender: Gender;
  phone?: string;
  email?: string;
  address?: string;
}

export interface CreatePatientDto {
  tcNo: string;
  firstName: string;
  lastName: string;
  birthDate: string;
  gender: Gender;
  phone?: string;
  email?: string;
}

export interface UpdatePatientDto {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  address?: string;
}

export enum Gender {
  Male = 0,
  Female = 1,
  Other = 2
}

export const GenderLabel: Record<Gender, string> = {
  [Gender.Male]: 'Erkek',
  [Gender.Female]: 'Kadın',
  [Gender.Other]: 'Diğer'
};
