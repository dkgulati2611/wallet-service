import { Router } from "express";
import { WalletController } from "../controllers/WalletController";

const router = Router();

/**
 * @swagger
 * /wallets/{userId}/balance:
 *   get:
 *     summary: Retrieve wallet balances for a user
 *     tags: [Wallets]
 *     parameters:
 *       - in: path
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         description: The user ID
 *     responses:
 *       200:
 *         description: A list of balances for the user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Wallet' }
 */
router.get("/:userId/balance", WalletController.getBalance);

/**
 * @swagger
 * /wallets/top-up:
 *   post:
 *     summary: Top up a user's wallet
 *     tags: [Wallets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userWalletId, amount, referenceId, assetCode]
 *             properties:
 *               userWalletId: { type: string }
 *               amount: { type: number }
 *               referenceId: { type: string }
 *               assetCode: { type: string }
 *     responses:
 *       200:
 *         description: Transaction successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data: { $ref: '#/components/schemas/Transaction' }
 */
router.post("/top-up", WalletController.topUp);

/**
 * @swagger
 * /wallets/bonus:
 *   post:
 *     summary: Issue a bonus to a user
 *     tags: [Wallets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userWalletId, amount, referenceId, assetCode]
 *             properties:
 *               userWalletId: { type: string }
 *               amount: { type: number }
 *               referenceId: { type: string }
 *               assetCode: { type: string }
 *     responses:
 *       200:
 *         description: Transaction successful
 */
router.post("/bonus", WalletController.giveBonus);

/**
 * @swagger
 * /wallets/spend:
 *   post:
 *     summary: Record a purchase or spend activity
 *     tags: [Wallets]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userWalletId, amount, referenceId, assetCode]
 *             properties:
 *               userWalletId: { type: string }
 *               amount: { type: number }
 *               referenceId: { type: string }
 *               assetCode: { type: string }
 *     responses:
 *       200:
 *         description: Transaction successful
 */
router.post("/spend", WalletController.spend);

export default router;
