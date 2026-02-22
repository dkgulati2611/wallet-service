import { Request, Response } from "express";
import { WalletService } from "../services/WalletService";
import { Wallet } from "../entities/Wallet";
import { AppDataSource } from "../data-source";

const walletService = new WalletService();

export class WalletController {

    static async getBalance(req: Request, res: Response) {
        try {
            const userId = req.params.userId as string;
            const balances = await walletService.getBalance(userId);
            return res.json({ success: true, data: balances });
        } catch (error: any) {
            return res.status(500).json({ success: false, error: error.message });
        }
    }

    static async topUp(req: Request, res: Response) {
        try {
            const { userWalletId, amount, referenceId, assetCode } = req.body;

            // Find asset and treasury wallet
            const treasuryWallet = await AppDataSource.getRepository(Wallet).findOne({
                where: { system_name: "TREASURY", asset: { code: assetCode } }
            });

            if (!treasuryWallet) throw new Error(`Treasury wallet for ${assetCode} not found`);

            const result = await walletService.topUp(userWalletId, treasuryWallet.id, amount, referenceId);
            return res.json({ success: true, data: result });
        } catch (error: any) {
            return res.status(400).json({ success: false, error: error.message });
        }
    }

    static async giveBonus(req: Request, res: Response) {
        try {
            const { userWalletId, amount, referenceId, assetCode } = req.body;

            const marketingWallet = await AppDataSource.getRepository(Wallet).findOne({
                where: { system_name: "MARKETING", asset: { code: assetCode } }
            });

            if (!marketingWallet) throw new Error(`Marketing wallet for ${assetCode} not found`);

            const result = await walletService.giveBonus(userWalletId, marketingWallet.id, amount, referenceId);
            return res.json({ success: true, data: result });
        } catch (error: any) {
            return res.status(400).json({ success: false, error: error.message });
        }
    }

    static async spend(req: Request, res: Response) {
        try {
            const { userWalletId, amount, referenceId, assetCode } = req.body;

            const revenueWallet = await AppDataSource.getRepository(Wallet).findOne({
                where: { system_name: "REVENUE", asset: { code: assetCode } }
            });

            if (!revenueWallet) throw new Error(`Revenue wallet for ${assetCode} not found`);

            const result = await walletService.spend(userWalletId, revenueWallet.id, amount, referenceId);
            return res.json({ success: true, data: result });
        } catch (error: any) {
            return res.status(400).json({ success: false, error: error.message });
        }
    }
}
