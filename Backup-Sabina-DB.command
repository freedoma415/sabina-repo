#!/bin/bash
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR" || exit 1
echo "=================================================="
echo "  Sabina Shop - Offline MySQL Database Backup"
echo "=================================================="
echo ""
if ! docker info >/dev/null 2>&1; then
echo "[ERROR] Docker Desktop is not running."
echo "Please start Sabina Shop first, then double-click this backup again."
echo ""
read -p "Press Enter to close..."
exit 1
fi
if ! docker ps --filter "name=^/sabina-mysql$" --format "{{.Names}}" | grep -Fxq "sabina-mysql"; then
echo "[ERROR] The sabina-mysql container is not running."
echo "Please run Start-Sabina-Shop.command first, then try again."
echo ""
read -p "Press Enter to close..."
exit 1
fi
TIMESTAMP="$(date +"%Y-%m-%d_%H-%M-%S")"
BACKUP_DIR="$SCRIPT_DIR/Backups"
mkdir -p "$BACKUP_DIR"
BACKUP_FILE="$BACKUP_DIR/sabina_backup_${TIMESTAMP}.sql"
echo "Backing up product_db, inventory_db, and order_db..."
if ! docker exec -e MYSQL_PWD=root sabina-mysql mysqldump -uroot --databases product_db inventory_db order_db --single-transaction --routines --triggers > "$BACKUP_FILE"; then
echo "[ERROR] Database backup failed. Please check that MySQL is healthy."
rm -f "$BACKUP_FILE"
echo ""
read -p "Press Enter to close..."
exit 1
fi
if [ ! -s "$BACKUP_FILE" ]; then
echo "[ERROR] Backup file was created but is empty."
rm -f "$BACKUP_FILE"
echo ""
read -p "Press Enter to close..."
exit 1
fi
FILE_SIZE="$(wc -c < "$BACKUP_FILE" | tr -d ' ')"
echo "[OK] Local backup saved:"
echo "     $BACKUP_FILE (${FILE_SIZE} bytes)"
echo ""
USB_COPIED=0
for vol in /Volumes/; do
[ -d "$vol" ] || continue
[ -L "$vol" ] && continue
VOL_NAME="$(basename "$vol")"
case "$VOL_NAME" in
"Macintosh HD"|"Macintosh HD - Data"|"Recovery"|"Preboot"|"VM"|"Time Machine")
continue
;;
esac
if [ -w "$vol" ]; then
USB_DIR="$vol/Sabina-Backups"
mkdir -p "$USB_DIR" 2>/dev/null
if cp "$BACKUP_FILE" "$USB_DIR/sabina_backup_${TIMESTAMP}.sql" 2>/dev/null; then
echo "[OK] USB backup copied to:"
echo "     $USB_DIR/sabina_backup_${TIMESTAMP}.sql"
USB_COPIED=1
fi
fi
done
if [ "$USB_COPIED" -eq 0 ]; then
echo "[INFO] No writable USB drive detected. Backup is saved locally in Backups/."
echo "       Plug in a USB stick next time to auto-copy your backup onto it!"
fi
echo ""
echo "Backup complete!"
read -p "Press Enter to close..."
