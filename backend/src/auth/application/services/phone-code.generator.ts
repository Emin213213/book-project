import { Injectable } from "@nestjs/common";
import { randomInt } from "node:crypto";

const MIN_CODE = 100_000;
const MAX_CODE_EXCLUSIVE = 1_000_000;
const CODE_PATTERN = /(\d{3})(\d{3})/;

@Injectable()
export class PhoneCodeGenerator {
  public generate(): string {
    return randomInt(MIN_CODE, MAX_CODE_EXCLUSIVE)
      .toString()
      .replace(CODE_PATTERN, "$1-$2");
  }
}
