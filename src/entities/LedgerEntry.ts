import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from "typeorm";
import { Transaction } from "./Transaction";
import { Wallet } from "./Wallet";

@Entity("ledger_entries")
export class LedgerEntry {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => Transaction, { nullable: false })
    transaction!: Transaction;

    @ManyToOne(() => Wallet, { nullable: false })
    wallet!: Wallet;

    @Column({
        type: "numeric",
        precision: 20,
        scale: 0,
        transformer: {
            to: (value: number) => value.toString(),
            from: (value: string) => parseInt(value),
        },
    })
    amount!: number; // Positive for credit, negative for debit

    @Column({
        type: "numeric",
        precision: 20,
        scale: 0,
        transformer: {
            to: (value: number) => value.toString(),
            from: (value: string) => parseInt(value),
        },
    })
    balance_after!: number; // Audit trail: balance of the wallet after this entry

    @CreateDateColumn()
    created_at!: Date;
}
