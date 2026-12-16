import { MigrationInterface, QueryRunner } from "typeorm";

/**
 * Добавляет срок жизни токена сброса пароля. Старые токены хранились открытым текстом и после
 * перехода на хеши всё равно не совпадут ни с одной ссылкой, поэтому они обнуляются.
 */
export class AddPasswordResetTokenExpiresAtToUsers1797324223124 implements MigrationInterface {
  name = "AddPasswordResetTokenExpiresAtToUsers1797324223124";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`users\` ADD \`password_reset_token_expires_at\` timestamp NULL`,
    );
    await queryRunner.query(`UPDATE \`users\` SET \`password_reset_token\` = NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`password_reset_token_expires_at\``);
  }
}
