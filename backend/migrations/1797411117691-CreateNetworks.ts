import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateNetworks1797411117691 implements MigrationInterface {
    name = 'CreateNetworks1797411117691'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`networks\` (\`id\` varchar(36) NOT NULL, \`provider\` enum ('google', 'github', 'linkedin') NOT NULL, \`provider_id\` varchar(255) NULL, \`email\` varchar(255) NOT NULL, \`connected_at\` datetime NOT NULL, \`user_id\` varchar(36) NOT NULL, UNIQUE INDEX \`IDX_8ae96385f2a510c464845da149\` (\`email\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`networks\` ADD CONSTRAINT \`FK_a6cda23b501a7d1ddc48c5851dd\` FOREIGN KEY (\`user_id\`) REFERENCES \`users\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`networks\` DROP FOREIGN KEY \`FK_a6cda23b501a7d1ddc48c5851dd\``);
        await queryRunner.query(`DROP INDEX \`IDX_8ae96385f2a510c464845da149\` ON \`networks\``);
        await queryRunner.query(`DROP TABLE \`networks\``);
    }

}
