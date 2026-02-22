import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";

@Entity("assets")
export class Asset {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({ unique: true })
    code!: string; // e.g., 'GOLD', 'DIAMOND'

    @Column()
    name!: string; // e.g., 'Gold Coins'

    @CreateDateColumn()
    created_at!: Date;
}
