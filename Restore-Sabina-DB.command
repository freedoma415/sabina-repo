#!/bin/bash
set -u
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR" || exit 1
echo "=================================================="
echo "  Sabina Shop - Offline MySQL Database Restore"
echo "=================================================="
echo ""
if ! docker info >/dev/null 2>&1; then
  echo "[ERROR] Docker Desktop is not running."
  read -p "Press Enter to close..."
  exit 1
fi
if ! docker ps --filter "name=^/sabina-mysql$" --format "{{.Names}}" | grep -Fxq "sabina-mysql"; then
  echo "[ERROR] The sabina-mysql container is not running."
  read -p "Press Enter to close..."
  exit 1
fi
FILES=()
LABELS=()
if [ -d "$SCRIPT_DIR/Backups" ]; then
  while IFS= read -r f; do FILES+=("$f"); LABELS+=("[Local] $(basename "$f")"); done < <(ls -1t "$SCRIPT_DIR/Backups"/*.sql 2>/dev/null || true)
fi
for vol in /Volumes/*; do
  [ -d "$vol" ] || continue; [ -L "$vol" ] && continue
  VOL_NAME="$(basename "$vol")"
  case "$VOL_NAME" in "Macintosh HD"|"Macintosh HD - Data"|"Recovery"|"Preboot"|"VM"|"Time Machine"*) continue;; esac
  if [ -d "$vol/Sabina-Backups" ]; then
    while IFS= read -r f; do FILES+=("$f"); LABELS+=("[USB $VOL_NAME] $(basename "$f")"); done < <(ls -1t "$vol/Sabina-Backups"/*.sql 2>/dev/null || true)
  fi
done
if [ "${#FILES[@]}" -eq 0 ]; then
  echo "[ERROR] No .sql backup files found in Backups/ or any USB Sabina-Backups/ folder."
  read -p "Press Enter to close..."
  exit 1
fi
for i in "${!LABELS[@]}"; do echo "  [$((i+1))] ${LABELS[$i]}"; done
read -p "Enter backup number (1-${#FILES[@]}, Enter for [1]): " CHOICE
CHOICE="${CHOICE:-1}"
SELECTED_FILE="${FILES[$((CHOICE-1))]}"
read -p "Type YES to overwrite product_db, inventory_db, and order_db: " CONFIRM
[ "$CONFIRM" = "YES" ] || { echo "Cancelled."; read -p "Press Enter..."; exit 0; }
docker exec -i -e MYSQL_PWD=root sabina-mysql mysql -uroot < "$SELECTED_FILE" && echo "[OK] Restore complete!" || echo "[ERROR] Restore failed."
read -p "Press Enter to close..."
