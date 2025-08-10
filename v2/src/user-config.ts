// ========================================
// 🎯 CONFIGURACIÓN PERSONAL DEL SNIPER
// ========================================

export const USER_CONFIG = {
    // 💰 MONTO DE COMPRA
    BUY_AMOUNT_SOL: 0.10,        // ⚠️ Cuánto SOL quieres usar por snipe
    
    // ⚡ CONFIGURACIÓN DE VELOCIDAD
    JITO_TIP_SOL: 0.01,        // ⚠️ Tip para Jito validators (más alto = más rápido)
    COMPUTE_UNIT_PRICE: 10000000, // ⚠️ Priority fee (más alto = más rápido)
    COMPUTE_UNIT_LIMIT: 100000,   // Compute units limit
    
    // 📱 TELEGRAM BOT
    BOT_ADMIN_ID: 1129007507,   // ⚠️ Tu Telegram user ID
    ENABLE_TELEGRAM: true,      // ⚠️ true/false para activar notificaciones
    
    // ⚙️ CONFIGURACIÓN AVANZADA
    MIN_SOL_RESERVE: 0.03,      // SOL mínimo a dejar para fees
    MAX_RETRIES: 5,             // Número de transacciones Jito paralelas
    
    // 🛡️ SEGURIDAD
    ENABLE_BALANCE_CHECK: true, // Verificar balance antes de cada snipe
};

// ========================================
// 📝 NOTAS DE CONFIGURACIÓN:
// ========================================
/*
BUY_AMOUNT_SOL: 
- 0.05 = Snipe conservador
- 0.1 = Snipe moderado  
- 0.2+ = Snipe agresivo

JITO_TIP_SOL:
- 0.01 = Tip bajo (más lento)
- 0.015 = Tip medio (recomendado)
- 0.02+ = Tip alto (más rápido pero caro)

COMPUTE_UNIT_PRICE:
- 5000000 = Priority fee bajo
- 10000000 = Priority fee medio (recomendado)
- 20000000+ = Priority fee alto (más rápido)
*/ 