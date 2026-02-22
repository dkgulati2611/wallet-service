import "reflect-metadata";
import { DataSource } from "typeorm";
import { Asset } from "./entities/Asset";
import { User } from "./entities/User";
import { Wallet } from "./entities/Wallet";
import { Transaction } from "./entities/Transaction";
import { LedgerEntry } from "./entities/LedgerEntry";
import dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "postgres",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "5432"),
    username: process.env.DB_USER || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    database: process.env.DB_NAME || "wallet_db",
    synchronize: true, // Set to false in production and use migrations
    logging: false,
    entities: [Asset, User, Wallet, Transaction, LedgerEntry],
    migrations: [],
    subscribers: [],
});
