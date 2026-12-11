import {
    Column,
    CreateDateColumn,
    Entity,
    JoinTable,
    ManyToMany,
    OneToMany,
    PrimaryColumn,
    UpdateDateColumn,
} from 'typeorm';
import {Uuid} from '@/common/domain/value-objects/uuid.vo';
import {Email} from '../value-objects/email.vo';
import {Session} from "@/auth/domain/entities/session.entity";
import {randomBytes} from "crypto";
import {NetworkUser} from "@/auth/domain/value-objects/network-user.vo";
import {Role} from "@/auth/domain/entities/role.entity";
import {InvalidUserNameException} from "@/auth/domain/exceptions/user/invalid-user-name.exception";
import {VerificationEmailTokenException} from "@/auth/domain/exceptions/verification_email_token.exception";
import {EmailVerificationTokenExpiredException} from "@/auth/domain/exceptions/email-verification-token-expired.exception";

const EMAIL_VERIFICATION_TTL_MINUTES = 60;
const MS_PER_MINUTE = 60_000;
const SUPER_ADMIN_SLUG = "super-admin";

@Entity('users')
export class User {
    @PrimaryColumn({
        type: 'varchar',
        length: 36,
    })
    id: string;

    @Column({
        type:"varchar",
        nullable:true
    })
    firstName: string | null;

    @Column({
        type:"varchar",
        nullable:true
    })
    lastName: string | null;


    @Column({
        unique: true,
        type: 'varchar',
        transformer: {
            to: (email: Email) => email.value,
            from: (value: string | Email) =>
                value instanceof Email ? value : new Email(value),
        },
    })
    email: Email;

    @Column({
        type:"varchar",
        nullable:true
    })
    phone:string | null

    @Column({
        type:"varchar",
        nullable:true
    })
    password: string | null;

    @Column({
        name: 'password_reset_token',
        type: 'varchar',
        length: 255,
        nullable: true
    })
    passwordResetToken: string | null

    @Column({
        name:'email_verification_token',
        type:'varchar',
        length:255,
        nullable:true
    })
    emailVerificationToken: string | null

    @Column({
        name:'email_verification_token_expires_at',
        type:'timestamp',
        nullable:true
    })
    emailVerificationTokenExpiresAt: Date | null

    @Column({
        name:'email_verified_at',
        type:'timestamp',
        nullable:true
    })
    emailVerifiedAt: Date | null


    @CreateDateColumn({
        name:'created_at'
    })

    createdAt: Date;

    @UpdateDateColumn({
        name:'updated_at'
    })
    updatedAt: Date;


    @Column({
        name: 'last_login_at',
        type: 'timestamp',
        nullable: true
    })
    lastLoginAt: Date | null = null;

    @Column({ name: 'last_login_ip',
        type: 'varchar',
        length: 45, nullable: true
    })
    lastLoginIp: string | null = null;

    @Column({
        name: 'login_count',
        type: 'int',
        unsigned: true,
        default: 0
    })
    loginCount: number = 0;

    @Column({ name: 'password_changed_at',
        type: 'timestamp',
        nullable: true
    })
    passwordChangedAt: Date | null = null;



    @OneToMany(() => Session, (session) => session.user)
    sessions: Session[]

    @ManyToMany(() => Role)
    @JoinTable({
        name:'user_roles',
        joinColumn:{
            name:'user_id',
            referencedColumnName:'id'
        },
        inverseJoinColumn:{
            name:'role_id',
            referencedColumnName:'id'
        }
    })
    role:Role[]




    public static createUserByEmail(
        email: Email,
        password: string,
        firstName: string,
        lastName: string,
        role:Role[],
        id: Uuid
    ): User {
        const user = new User()
        user.firstName = firstName;
        user.lastName = lastName;
        user.email = email;
        user.password = password
        user.role = role;
        user.id = id.toString();
        return user
    }

    public  static  createByNetwork(
       networkUser:NetworkUser,

    ):User {
        const user = new User()
        user.id = networkUser.id.toString();
        user.email = networkUser.email
        user.emailVerifiedAt = new Date()

        return user
    }


    public static loginByMail(
        email: Email,
        password: string
    ) {
        const user = new User()
        user.email = email;
        user.password = password
        return user
    }



    public rename(firstName: string | undefined, lastName: string | undefined): void {
        const nextFirstName = firstName === undefined ? this.firstName : User.normalizeName(firstName);
        const nextLastName = lastName === undefined ? this.lastName : User.normalizeName(lastName);

        this.firstName = nextFirstName;
        this.lastName = nextLastName;
    }

    private static normalizeName(name: string): string {
        const trimmed = name.trim();
        if (trimmed === "") {
            throw new InvalidUserNameException();
        }

        return trimmed;
    }


    public changeEmail(newEmail: Email): boolean {
        if (this.email.equals(newEmail)) {
            return false;
        }

        this.email = newEmail;

        return true;
    }


    /** Супер-админ защищён от изменений и удаления со стороны других администраторов. */
    public isSuperAdmin(): boolean {
        return this.role.some((role) => role.slug === SUPER_ADMIN_SLUG);
    }


    public generateToken(): this {
        const token = randomBytes(30).toString('base64')
        this.passwordResetToken = token
        return this
    }

 
    public setEmailVerificationToken(
        tokenHash: string,
        ttlMinutes: number = EMAIL_VERIFICATION_TTL_MINUTES,
    ): void {
        this.emailVerificationToken = tokenHash;
        this.emailVerificationTokenExpiresAt = new Date(Date.now() + ttlMinutes * MS_PER_MINUTE);
    }


    public markEmailVerified(): void {
        const expiresAt = this.emailVerificationTokenExpiresAt;
        if (!expiresAt) {
            throw new VerificationEmailTokenException();
        }

        if (expiresAt < new Date()) {
            throw new EmailVerificationTokenExpiredException();
        }

        this.emailVerifiedAt = new Date();
        this.emailVerificationToken = null;
        this.emailVerificationTokenExpiresAt = null;
    }


    public registerSuccessfulLogin(ip: string | null): void {
        this.lastLoginAt = new Date();
        this.lastLoginIp = ip;
        this.loginCount += 1;
    }


}
