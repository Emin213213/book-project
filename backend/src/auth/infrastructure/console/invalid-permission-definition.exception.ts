/** Сообщает, что файл модуля не экспортирует по умолчанию массив разрешений. */
export class InvalidPermissionDefinitionException extends Error {
  constructor(file: string) {
    super(`'${file}' does not export a valid list of permission definitions`);
    this.name = this.constructor.name;
  }
}
