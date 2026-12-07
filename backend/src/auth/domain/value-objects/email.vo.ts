import { InvalidEmailException } from "@/auth/domain/exceptions/invalid.email.exception";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


export class Email {
  public readonly value: string;


  constructor(rawValue: string) {
    const normalized = rawValue.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalized)) {
      throw new InvalidEmailException();
    }

    this.value = normalized;
  }

  public toString(): string {
    return this.value;
  }

  public equals(other: Email): boolean {
    return this.value === other.value;
  }
}
