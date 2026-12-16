import { MigrationInterface, QueryRunner } from "typeorm";

export class AddPhoneToUsers1795979785978 implements MigrationInterface {
    name = 'AddPhoneToUsers1795979785978'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX \`IDX_e131e569c75b7d1aa8a73ffa83\` ON \`session\``);
        await queryRunner.query(`ALTER TABLE \`users\` ADD \`phone\` varchar(255) NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`users\` DROP COLUMN \`phone\``);
        await queryRunner.query(`CREATE UNIQUE INDEX \`IDX_e131e569c75b7d1aa8a73ffa83\` ON \`session\` (\`refresh_token_hash\`)`);
    }

}
