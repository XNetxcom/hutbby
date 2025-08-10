import { NATIVE_MINT } from "@solana/spl-token";
import { connection, init_config, payer, pk } from "./config";
import { Raydium, BN_1000 } from "@raydium-io/raydium-sdk-v2";
import { sniperByHelius, subscribe } from "./helius";
import { init_bot } from "./bot";
import { init_constant } from "./constant";
import { sniperByShyft } from "./shyft";
import { USER_CONFIG } from "./user-config";

// export let raydium: Raydium;
// const initSdk = async () => {
//     raydium = await Raydium.load({
//         connection,
//         owner: payer
//     });
// }


const main = async () => {
    console.log('🚀 INICIANDO SNIPER OPTIMIZADO v2.0');
    
    // await initSdk();
    await init_config();
    init_constant();
    
    // Inicializar bot de Telegram solo si está habilitado
    if (USER_CONFIG.ENABLE_TELEGRAM) {
        console.log('📱 Activando notificaciones de Telegram...');
        init_bot();
    } else {
        console.log('📱 Telegram deshabilitado en configuración');
    }
    
    // getLatestBlockhash();
    console.log('🎯 Iniciando sniper...');
    sniperByHelius();
    // sniperByShyft();
}

main();