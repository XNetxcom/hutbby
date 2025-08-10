# RevShare Token Tracker

Un script en Node.js que rastrea y monitorea los tokens más recientes de la sección "Latest Tokens" de [RevShare.dev](https://revshare.dev/).

## 🚀 Características

- ✅ **Scraping automatizado** de la sección "Latest Tokens"
- 📊 **Almacenamiento en JSON** con historial de seguimiento
- ⏰ **Monitoreo continuo** con intervalos personalizables
- 📝 **Logging detallado** con timestamps
- 🔄 **Múltiples modos** de ejecución (única vez, continuo, mostrar datos)
- 🛡️ **Headers de navegador** para evitar bloqueos
- 💾 **Gestión automática** del tamaño del archivo de datos

## 📋 Requisitos

- Node.js >= 14.0.0
- npm

## ⚡ Instalación Rápida

```bash
# 1. Navegar a la carpeta naval
cd naval

# 2. Instalar dependencias
npm install

# 3. Hacer el script ejecutable (opcional en Linux/Mac)
chmod +x token_tracker.js
```

## 🎯 Uso

### Comandos básicos usando npm scripts:

```bash
# Rastrear tokens una sola vez
npm run track

# Rastrear tokens de forma continua (cada 5 minutos)
npm run track-continuous

# Mostrar los últimos tokens rastreados
npm run show

# Modo desarrollo (cada 1 minuto)
npm run dev
```

### Comandos usando Node.js directamente:

```bash
# Rastrear una sola vez
node token_tracker.js

# Rastrear continuamente cada 5 minutos
node token_tracker.js --mode continuous --interval 300

# Mostrar últimos datos
node token_tracker.js --mode show

# Personalizar archivo de salida
node token_tracker.js --output my_tokens.json
```

### Opciones disponibles:

- `--mode, -m`: Modo de operación
  - `once` (defecto): Ejecutar una sola vez
  - `continuous`: Monitoreo continuo
  - `show`: Mostrar últimos datos rastreados

- `--interval, -i`: Intervalo en segundos para modo continuo (defecto: 300)

- `--output, -o`: Archivo de salida para los datos (defecto: latest_tokens.json)

## 📊 Estructura de Datos

El script guarda los tokens en formato JSON con la siguiente estructura:

```json
[
  {
    "timestamp": "2024-01-20T15:30:00.000Z",
    "tokens_count": 5,
    "tokens": [
      {
        "timestamp": "2024-01-20T15:30:00.000Z",
        "name": "Nombre del Token",
        "symbol": "TKN",
        "address": "dirección_del_contrato",
        "description": "Descripción del token",
        "image_url": "https://revshare.dev/path/to/image.png",
        "url": "https://revshare.dev/token/details",
        "creation_time": "",
        "market_cap": "",
        "price": "",
        "volume_24h": ""
      }
    ]
  }
]
```

## 📁 Archivos Generados

- `latest_tokens.json`: Datos de tokens rastreados
- `token_tracker.log`: Log de eventos y errores

## 🔧 Personalización

### Modificar la frecuencia de rastreo:

```bash
# Cada 30 segundos
node token_tracker.js --mode continuous --interval 30

# Cada 10 minutos
node token_tracker.js --mode continuous --interval 600
```

### Usar un archivo de salida personalizado:

```bash
node token_tracker.js --output tokens_$(date +%Y%m%d).json
```

## 🐛 Solución de Problemas

### Error de conexión:
```
Error fetching page: connect ECONNREFUSED
```
**Solución**: Verificar conexión a internet y que https://revshare.dev/ esté accesible.

### No se encuentran tokens:
```
WARNING - No tokens found
```
**Solución**: La estructura de la página puede haber cambiado. El script intentará métodos alternativos de extracción.

### Permisos de archivo:
```
Error writing to log file: EACCES
```
**Solución**: Verificar permisos de escritura en el directorio.

## 📈 Monitoreo en Producción

Para ejecutar en producción usando PM2:

```bash
# Instalar PM2 globalmente
npm install -g pm2

# Iniciar el tracker
pm2 start token_tracker.js --name "revshare-tracker" -- --mode continuous --interval 300

# Ver logs
pm2 logs revshare-tracker

# Detener
pm2 stop revshare-tracker
```

## 🔄 Automatización con Cron

Para ejecutar automáticamente cada 5 minutos:

```bash
# Editar crontab
crontab -e

# Agregar línea (ajustar ruta):
*/5 * * * * cd /ruta/a/naval && node token_tracker.js >> cron.log 2>&1
```

## 📝 Ejemplo de Salida

```
2024-01-20 15:30:00 - INFO - Starting token tracking...
2024-01-20 15:30:01 - INFO - Fetching data from https://revshare.dev
2024-01-20 15:30:02 - INFO - Found 8 tokens
2024-01-20 15:30:02 - INFO - Saved 8 tokens to latest_tokens.json
```

## 🤝 Contribuir

1. Fork el proyecto
2. Crear rama para nueva feature (`git checkout -b feature/nueva-feature`)
3. Commit cambios (`git commit -am 'Agregar nueva feature'`)
4. Push a la rama (`git push origin feature/nueva-feature`)
5. Crear Pull Request

## ⚠️ Disclaimer

Este script es para fines educativos y de investigación. Respeta los términos de servicio de RevShare.dev y no hagas demasiadas solicitudes para evitar ser bloqueado.

## 📄 Licencia

MIT License 