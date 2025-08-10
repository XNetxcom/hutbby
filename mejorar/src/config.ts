import bs58 from "bs58";
import { ComputeBudgetProgram, Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, TransactionInstruction } from "@solana/web3.js";
import BN from "bn.js";
import { wrapSol } from "./utils";

export let GRPC_URL: string;
export let X_TOKEN: string;
export let rpc: string;
export let wss: string;
export let connection: Connection;
export let pk: string;
export let payer: Keypair;
export let wallet: PublicKey;
export let bot_token: string = "7520003594:AAH5N5XliZHb017tduvr5FnPfL_pOoEdaiY";
export let bot_admin: number;
export let wSolAccount: PublicKey; // = new PublicKey("4XyXpT6wppRArzwf3W5J89iEP5rqW1XAuyYjvnUSYPEi");
export let buyAmount: number;
export let amountIn: BN;
export let amountOutMin: BN;
export let jitoTip: number;
export let computeUnitLimitIx: TransactionInstruction;
export let computeUnitPriceIx: TransactionInstruction;

export const init_config = async () => {
    GRPC_URL = "https://grpc.fra.shyft.to";
    X_TOKEN = "58f71223-39bd-42cc-be06-9d15642ee336";
    rpc = "https://mainnet.helius-rpc.com/?api-key=a7315e60-8936-4c8a-a044-88a06dc79974";
    wss = "wss://atlas-mainnet.helius-rpc.com/?api-key=a7315e60-8936-4c8a-a044-88a06dc79974";
    connection = new Connection(rpc, { commitment: "processed" });
    payer = Keypair.fromSecretKey(bs58.decode("3TfuHSzhgrwRENSr9ntDUJrBZ8NzfLfDenJZYgNa3cbCwJh38G3xA44idseusAsAFkPJWG87cFS3GB79pUQPoUCL"));
    wallet = payer.publicKey;
    
    bot_admin = 1129007507;
    // bot_admin = 7286035328;

    wSolAccount = await wrapSol(connection, payer, 0.001);
    console.log('init config: wSolAccount: ', wSolAccount);
    buyAmount = 0.001 * LAMPORTS_PER_SOL;
    amountIn = new BN(buyAmount);
    amountOutMin = new BN(0);

    //// fee 
    jitoTip = 0.001 * LAMPORTS_PER_SOL;
    computeUnitLimitIx = ComputeBudgetProgram.setComputeUnitLimit({
        units: 100000,
    })
    computeUnitPriceIx = ComputeBudgetProgram.setComputeUnitPrice({
        microLamports: 10000000,
    });
}