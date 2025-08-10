import bs58 from "bs58";
import { ComputeBudgetProgram, Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, TransactionInstruction } from "@solana/web3.js";
import BN from "bn.js";
import { wrapSol } from "./utils";
import { BlockHashCache } from "./blockHashCache";
import { USER_CONFIG } from "./user-config";

export let GRPC_URL: string;
export let X_TOKEN: string;
export let rpc: string;
export let wss: string;
export let connection: Connection;
export let pk: string;
export let payer: Keypair;
export let wallet: PublicKey;
export let bot_token: string = "8167026849:AAGBohGiO_WlYsnULrza8um6sNZRVNqN7xg";
export let bot_admin: number;
export let wSolAccount: PublicKey; // = new PublicKey("4XyXpT6wppRArzwf3W5J89iEP5rqW1XAuyYjvnUSYPEi");
export let buyAmount: number;
export let amountIn: BN;
export let amountOutMin: BN;
export let jitoTip: number;
export let computeUnitLimitIx: TransactionInstruction;
export let computeUnitPriceIx: TransactionInstruction;
export let blockHashCache: BlockHashCache;

export const init_config = async () => {
    GRPC_URL = "https://grpc.fra.shyft.to";
    X_TOKEN = "58f71223-39bd-42cc-be06-9d15642ee336";
    rpc = "https://mainnet.helius-rpc.com/?api-key=990f5d2e-ec70-47d0-8629-d6bc1c8d4856";
    wss = "wss://atlas-mainnet.helius-rpc.com/?api-key=990f5d2e-ec70-47d0-8629-d6bc1c8d4856";
    
    // Conexión optimizada para velocidad máxima
    connection = new Connection(rpc, { 
        commitment: "processed",
        confirmTransactionInitialTimeout: 60000,
        httpHeaders: {
            "Content-Type": "application/json",
        }
    });
    
    payer = Keypair.fromSecretKey(bs58.decode("3TfuHSzhgrwRENSr9ntDUJrBZ8NzfLfDenJZYgNa3cbCwJh38G3xA44idseusAsAFkPJWG87cFS3GB79pUQPoUCL"));
    wallet = payer.publicKey;
    
    bot_admin = USER_CONFIG.BOT_ADMIN_ID;
    // bot_admin = 7286035328;

    // ========================================
    // 🎯 CONFIGURACIÓN DESDE USER-CONFIG
    // ========================================
    console.log(`📊 CONFIGURACIÓN DEL SNIPER:`);
    console.log(`💰 Buy Amount: ${USER_CONFIG.BUY_AMOUNT_SOL} SOL`);
    console.log(`⚡ Jito Tip: ${USER_CONFIG.JITO_TIP_SOL} SOL`);
    console.log(`🔥 Priority Fee: ${USER_CONFIG.COMPUTE_UNIT_PRICE} microLamports`);
    
    // Verificar balance antes de wrap
    const balance = await connection.getBalance(payer.publicKey);
    console.log(`💼 Wallet balance: ${balance / LAMPORTS_PER_SOL} SOL`);
    
    // Usar balance disponible menos fees de reserva
    const maxWrapAmount = Math.max(0, (balance - USER_CONFIG.MIN_SOL_RESERVE * LAMPORTS_PER_SOL) / LAMPORTS_PER_SOL);
    const wrapAmount = Math.min(USER_CONFIG.BUY_AMOUNT_SOL, maxWrapAmount);
    
    if (wrapAmount <= 0) {
        throw new Error(`❌ Insufficient SOL balance. Need at least ${USER_CONFIG.BUY_AMOUNT_SOL + USER_CONFIG.MIN_SOL_RESERVE} SOL, have ${balance / LAMPORTS_PER_SOL} SOL`);
    }
    
    if (wrapAmount < USER_CONFIG.BUY_AMOUNT_SOL) {
        console.log(`⚠️  WARNING: Using ${wrapAmount} SOL instead of desired ${USER_CONFIG.BUY_AMOUNT_SOL} SOL due to balance`);
    }
    
    console.log(`✅ Wrapping ${wrapAmount} SOL for sniping`);
    wSolAccount = await wrapSol(connection, payer, wrapAmount);
    console.log('✅ wSOL Account created:', wSolAccount.toBase58());
    buyAmount = wrapAmount * LAMPORTS_PER_SOL;
    amountIn = new BN(buyAmount);
    amountOutMin = new BN(0);

    //// Fees desde configuración de usuario
    jitoTip = USER_CONFIG.JITO_TIP_SOL * LAMPORTS_PER_SOL;
    
    // Pre-construir instrucciones estáticas para máxima velocidad
    computeUnitLimitIx = ComputeBudgetProgram.setComputeUnitLimit({
        units: USER_CONFIG.COMPUTE_UNIT_LIMIT,
    });
    computeUnitPriceIx = ComputeBudgetProgram.setComputeUnitPrice({
        microLamports: USER_CONFIG.COMPUTE_UNIT_PRICE,
    });
    
    // Inicializar cache de blockhash
    blockHashCache = new BlockHashCache(connection);
}