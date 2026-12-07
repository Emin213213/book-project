import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Приводит существующие email к каноническому виду, который теперь задаёт `Email` VO, чтобы данные
 * в БД не расходились с тем, что пишет приложение, и поиск не зависел от collation таблицы.
 * Откат невозможен: исходный регистр не сохраняется.
 */
export class LowercaseUserEmails1796577010104 implements MigrationInterface {
  name = "LowercaseUserEmails1796577010104";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`UPDATE \`users\` SET \`email\` = LOWER(TRIM(\`email\`))`);
  }

  public async down(): Promise<void> {
    // Исходный регистр не сохранялся, восстанавливать нечего.
  }
}
