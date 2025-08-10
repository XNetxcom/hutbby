#!/bin/bash

# RevShare Token Tracker - Setup Script
# Configuración automática del tracker de tokens

echo "🚀 RevShare Token Tracker - Setup"
echo "=================================="

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado. Por favor instálalo desde https://nodejs.org/"
    exit 1
fi

# Verificar si npm está instalado
if ! command -v npm &> /dev/null; then
    echo "❌ npm no está instalado. Por favor instálalo junto con Node.js"
    exit 1
fi

# Mostrar versiones
echo "✅ Node.js version: $(node --version)"
echo "✅ npm version: $(npm --version)"
echo ""

# Instalar dependencias
echo "📦 Instalando dependencias..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencias instaladas correctamente"
else
    echo "❌ Error instalando dependencias"
    exit 1
fi

# Hacer el script ejecutable
chmod +x token_tracker.js

echo ""
echo "🎉 ¡Instalación completada!"
echo ""
echo "📋 Comandos disponibles:"
echo "  npm run track           - Rastrear tokens una vez"
echo "  npm run track-continuous - Rastrear continuamente"
echo "  npm run show            - Mostrar últimos datos"
echo "  npm run dev             - Modo desarrollo (1 min intervals)"
echo ""
echo "🔧 Comando personalizado:"
echo "  node token_tracker.js --help"
echo ""

# Preguntar si quiere ejecutar una prueba
read -p "¿Quieres ejecutar una prueba ahora? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "🧪 Ejecutando prueba..."
    node token_tracker.js --mode once
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ ¡Prueba completada! Revisa los archivos generados:"
        echo "   - latest_tokens.json (datos de tokens)"
        echo "   - token_tracker.log (logs)"
    else
        echo "❌ La prueba falló. Revisa los logs para más detalles."
    fi
fi

echo ""
echo "📚 Para más información, consulta el README.md"
echo "🔗 RevShare: https://revshare.dev/" 