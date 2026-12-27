import { MigrationInterface, QueryRunner } from "typeorm";

export class AddActorToSessions1798118707335 implements MigrationInterface {
    name = 'AddActorToSessions1798118707335'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` ADD \`actor_id\` varchar(36) NULL`);
        await queryRunner.query(`ALTER TABLE \`session\` ADD CONSTRAINT \`FK_aedb265bc48ca7bd22265ef1c25\` FOREIGN KEY (\`actor_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE CASCADE`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`session\` DROP FOREIGN KEY \`FK_aedb265bc48ca7bd22265ef1c25\``);
        await queryRunner.query(`ALTER TABLE \`session\` DROP COLUMN \`actor_id\``);
    }

}
