import { NATIVE_MINT, TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { PublicKey } from "@solana/web3.js";

export let RAYDIUM_CPMM_PROGRAM_ID: string;
export let RAYDIUM_CPMM_FEE_ID: string;
export let RAYDIUM_LAUNCHLAB_ID: string;
export let CPMM_POOL_ID: PublicKey;
export let AUTHORITY_ID: PublicKey;
export let INPUT_TOKEN_PROGRAM: PublicKey;
export let OUTPUT_TOKEN_PROGRAM: PublicKey;
export let INPUT_MINT: PublicKey;

export const init_constant = () => {
    RAYDIUM_CPMM_PROGRAM_ID = "CPMMoo8L3F4NbTegBCKVNunggL7H1ZpdTHKxQB5qKP1C";
    RAYDIUM_CPMM_FEE_ID = "DNXgeM9EiiaAbaWvwjHj9fQQLAX5ZsfHyvmYUNRAdNC8";
    RAYDIUM_LAUNCHLAB_ID = "LanMV9sAd7wArD4vJFi2qDdfnVhFxYSUg6eADduJ3uj";
    CPMM_POOL_ID = new PublicKey(RAYDIUM_CPMM_PROGRAM_ID);
    AUTHORITY_ID = new PublicKey("GpMZbSM2GgvTKHJirzeGfMFoaZ8UR2X7F4v8vHTvxFbL");
    INPUT_TOKEN_PROGRAM = TOKEN_PROGRAM_ID;
    OUTPUT_TOKEN_PROGRAM = TOKEN_2022_PROGRAM_ID;
    INPUT_MINT = NATIVE_MINT;
}