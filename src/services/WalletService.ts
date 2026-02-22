import { AppDataSource } from "../data-source";
import { Wallet, WalletType } from "../entities/Wallet";
import { Transaction, TransactionType } from "../entities/Transaction";
import { LedgerEntry } from "../entities/LedgerEntry";
import { EntityManager } from "typeorm";

export class WalletService {
    async getBalance(userId: string) {
        const walletRepository = AppDataSource.getRepository(Wallet);
        return await walletRepository.find({
            where: { user: { id: userId } },
            relations: ["asset"],
        });
    }

    async executeTransfer(
        fromWalletId: string | null, // null for minting/creation if we don't use a treasury wallet (but we should use a treasury wallet)
        toWalletId: string | null,
        amount: number,
        type: TransactionType,
        referenceId: string,
        description?: string,
        metadata?: any
    ) {
        if (amount <= 0) {
            throw new Error("Amount must be positive");
        }

        return await AppDataSource.transaction(async (manager: EntityManager) => {
            // 1. Idempotency Check
            const existingTx = await manager.findOne(Transaction, {
                where: { reference_id: referenceId },
            });
            if (existingTx) {
                return existingTx;
            }

            // 2. Create Transaction record
            const transaction = new Transaction();
            transaction.reference_id = referenceId;
            transaction.type = type;
            transaction.description = description;
            transaction.metadata = metadata;
            await manager.save(transaction);

            // 3. Lock Wallets and update balances
            // We sort the IDs to avoid deadlocks: always lock the wallet with the smaller ID first.
            const walletIds = [fromWalletId, toWalletId].filter(Boolean) as string[];
            walletIds.sort();

            const wallets: Record<string, Wallet> = {};
            for (const id of walletIds) {
                const wallet = await manager
                    .createQueryBuilder(Wallet, "wallet")
                    .setLock("pessimistic_write")
                    .where("wallet.id = :id", { id })
                    .getOne();

                if (!wallet) {
                    throw new Error(`Wallet ${id} not found`);
                }
                wallets[id] = wallet;
            }

            // 4. Validate sufficient funds if debiting a user wallet
            if (fromWalletId) {
                const fromWallet = wallets[fromWalletId]!;
                if (fromWallet.type === WalletType.USER && fromWallet.balance < amount) {
                    throw new Error("Insufficient funds");
                }
            }

            // 5. Create Ledger Entries and Update Balances
            if (fromWalletId) {
                const fromWallet = wallets[fromWalletId]!;
                fromWallet.balance -= amount;
                await manager.save(fromWallet);

                const entry = new LedgerEntry();
                entry.transaction = transaction;
                entry.wallet = fromWallet;
                entry.amount = -amount;
                entry.balance_after = fromWallet.balance;
                await manager.save(entry);
            }

            if (toWalletId) {
                const toWallet = wallets[toWalletId]!;
                toWallet.balance += amount;
                await manager.save(toWallet);

                const entry = new LedgerEntry();
                entry.transaction = transaction;
                entry.wallet = toWallet;
                entry.amount = amount;
                entry.balance_after = toWallet.balance;
                await manager.save(entry);
            }

            return transaction;
        });
    }

    // Simplified wrappers for common flows
    async topUp(userWalletId: string, treasuryWalletId: string, amount: number, referenceId: string) {
        return this.executeTransfer(
            treasuryWalletId,
            userWalletId,
            amount,
            TransactionType.PURCHASE,
            referenceId,
            "Wallet Top-up (Purchase)"
        );
    }

    async giveBonus(userWalletId: string, marketingWalletId: string, amount: number, referenceId: string) {
        return this.executeTransfer(
            marketingWalletId,
            userWalletId,
            amount,
            TransactionType.BONUS,
            referenceId,
            "Referral Bonus / Incentive"
        );
    }

    async spend(userWalletId: string, revenueWalletId: string, amount: number, referenceId: string) {
        return this.executeTransfer(
            userWalletId,
            revenueWalletId,
            amount,
            TransactionType.SPEND,
            referenceId,
            "In-game purchase / Service spend"
        );
    }
}
