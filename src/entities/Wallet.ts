import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn, Unique } from "typeorm";
import { User } from "./User";
import { Asset } from "./Asset";

export enum WalletType {
    USER = "USER",
    SYSTEM = "SYSTEM",
}

@Entity("wallets")
@Unique(["user", "asset"]) // One wallet per user per asset type
export class Wallet {
    @PrimaryGeneratedColumn("uuid")
    id!: string;

    @ManyToOne(() => User, { nullable: true })
    user?: User; // Nullable for system wallets

    @ManyToOne(() => Asset, { nullable: false })
    asset!: Asset;

    @Column({
        type: "numeric",
        precision: 20,
        scale: 0,
        default: "0",
        transformer: {
            to: (value: number) => value.toString(),
            from: (value: string) => parseInt(value),
        },
    })
    balance!: number;

    @Column({
        type: "enum",
        enum: WalletType,
        default: WalletType.USER,
    })
    type!: WalletType;

    @Column({ nullable: true })
    system_name?: string; // e.g., 'TREASURY', 'REVENUE'

    @CreateDateColumn()
    created_at!: Date;

    @UpdateDateColumn()
    updated_at!: Date;
}
