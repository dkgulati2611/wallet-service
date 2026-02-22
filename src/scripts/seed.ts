import { AppDataSource } from "../data-source";
import { Asset } from "../entities/Asset";
import { User } from "../entities/User";
import { Wallet, WalletType } from "../entities/Wallet";
import { WalletService } from "../services/WalletService";

async function seed() {
    await AppDataSource.initialize();
    console.log("Seeding started...");

    const walletService = new WalletService();

    // 1. Create Assets
    const assetRepo = AppDataSource.getRepository(Asset);
    const gold = await assetRepo.save({ code: "GOLD", name: "Gold Coins" });
    const diamond = await assetRepo.save({ code: "DIAMOND", name: "Diamonds" });
    const points = await assetRepo.save({ code: "POINTS", name: "Loyalty Points" });

    // 2. Create System Wallets
    const walletRepo = AppDataSource.getRepository(Wallet);

    const systems = ["TREASURY", "MARKETING", "REVENUE"];
    const assets = [gold, diamond, points];

    const systemWallets: Record<string, Wallet> = {};

    for (const s of systems) {
        for (const a of assets) {
            const w = await walletRepo.save({
                asset: a,
                type: WalletType.SYSTEM,
                system_name: s,
                balance: s === "TREASURY" ? 1000000000 : 0
            });
            systemWallets[`${s}_${a.code}`] = w;
        }
    }

    // 3. Create Users
    const userRepo = AppDataSource.getRepository(User);
    const user1 = await userRepo.save({ username: "alice", email: "alice@example.com" });
    const user2 = await userRepo.save({ username: "bob", email: "bob@example.com" });

    // 4. Create User Wallets and Initial Balances
    const aliceGoldWallet = await walletRepo.save({
        user: user1,
        asset: gold,
        type: WalletType.USER,
        balance: 0
    });

    const bobGoldWallet = await walletRepo.save({
        user: user2,
        asset: gold,
        type: WalletType.USER,
        balance: 0
    });

    // Top up initial balance for Alice and Bob from Treasury
    await walletService.topUp(aliceGoldWallet.id, systemWallets["TREASURY_GOLD"]!.id, 500, "initial_alice_gold");
    await walletService.topUp(bobGoldWallet.id, systemWallets["TREASURY_GOLD"]!.id, 200, "initial_bob_gold");

    console.log("Seeding complete!");
    process.exit(0);
}

seed().catch(err => {
    console.error("Seeding failed:", err);
    process.exit(1);
});
