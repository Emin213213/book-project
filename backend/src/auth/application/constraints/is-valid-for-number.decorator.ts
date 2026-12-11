import {
  isPhoneNumber,
  ValidateBy,
  ValidatorConstraint,
  type ValidationArguments,
  type ValidationOptions,
  type ValidatorConstraintInterface,
} from "class-validator";
import type { CountryCode } from "libphonenumber-js";

@ValidatorConstraint({ name: "isPhoneNumberInRegions", async: false })
export class IsValidForNumberConstraint implements ValidatorConstraintInterface {
  validate(value: string, args?: ValidationArguments): boolean {
    const [regions] = args?.constraints ?? [];

    return regions.some((el) => isPhoneNumber(value, el));
  }

  defaultMessage(args?: ValidationArguments): string {
    const [regions] = args?.constraints ?? [];

    return `${args?.property ?? "value"} must be a valid phone number of: ${regions.join(", ")}`;
  }
}

export function isPhoneNumberInRegions(
  regions: readonly CountryCode[],
  options?: ValidationOptions,
): PropertyDecorator {
  return ValidateBy(
    {
      name: "isValidPhoneNumber",
      validator: IsValidForNumberConstraint,
      constraints: [regions],
    },
    options,
  );
}
