import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, Index } from "typeorm";

export enum TransactionType {
    PURCHASE = "PURCHASE",
    BONUS = "BONUS",
    SPEND = "SPEND",
    SYSTEM_TRANSFER = "SYSTEM_TRANSFER",
}

@Entity("transactions")
export class Transaction {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @Index({ unique: true })
    @Column()
    reference_id!: string; // Idempotency key from the client/external system

    @Column({
        type: "enum",
        enum: TransactionType,
    })
    type!: TransactionType;

    @Column({ nullable: true })
    description?: string;

    @Column("jsonb", { nullable: true })
    metadata?: any;

    @CreateDateColumn()
    created_at!: Date;
}
