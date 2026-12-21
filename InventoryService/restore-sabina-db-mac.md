#!/bin/bash set -u

# ==============================================================================

# Sabina Shop - One-Click Offline Database Restore (macOS)

# Restores product_db, inventory_db, and order_db into sabina-mysql

# from a .sql file in ./Backups or any plugged-in USB /Volumes/\*/Sabina-Backups.

# ==============================================================================

SCRIPT_DIR="$(cd "$(dirname "\$0")" && pwd)" cd "\$SCRIPT_DIR" || exit 1

echo "==================================================" echo "  Sabina Shop - Offline MySQL Database Restore" echo "==================================================" echo ""

if ! docker info >/dev/null 2>&1; then echo "\[ERROR\] Docker Desktop is not running." echo "Please run Start-Sabina-Shop.command first, then try again." echo "" read -p "Press Enter to close..." exit 1 fi

if ! docker ps --filter "name=^/sabina-mysql\$" --format "{{.Names}}" | grep -Fxq "sabina-mysql"; then echo "\[ERROR\] The sabina-mysql container is not running." echo "Please run Start-Sabina-Shop.command first, then try again." echo "" read -p "Press Enter to close..." exit 1 fi

FILES=() LABELS=()

if \[ -d "\$SCRIPT_DIR/Backups" \]; then while IFS= read -r f; do FILES+=("\$f") LABELS+=("\[Local\] \$(basename "\$f")") done < <(ls -1t "\$SCRIPT_DIR/Backups"/\*.sql 2>/dev/null || true) fi

for vol in /Volumes/*; do \[ -d "\$vol" \] || continue \[ -L "\$vol" \] && continue VOL_NAME="\$(basename "\$vol")" case "\$VOL_NAME" in "Macintosh HD"|"Macintosh HD - Data"|"Recovery"|"Preboot"|"VM"|"Time Machine"*) continue ;; esac if \[ -d "\$vol/Sabina-Backups" \]; then while IFS= read -r f; do FILES+=("\$f") LABELS+=("\[USB \$VOL_NAME\] \$(basename "\$f")") done < <(ls -1t "\$vol/Sabina-Backups"/\*.sql 2>/dev/null || true) fi done

if \[ "\${#FILES\[@\]}" -eq 0 \]; then echo "\[ERROR\] No .sql backup files found in Backups/ or any USB Sabina-Backups/ folder." echo "" read -p "Press Enter to close..." exit 1 fi

echo "Available backups (newest first):" for i in "\${!LABELS\[@\]}"; do num=\$((i + 1)) echo "  \[\$num\] \${LABELS\[\$i\]}" done

echo "" read -p "Enter backup number to restore (1-\${#FILES\[@\]}, or Enter for \[1\]): " CHOICE CHOICE="\${CHOICE:-1}"

if ! \[\[ "$CHOICE" =~ ^[0-9]+$ \]\] || \[ "\$CHOICE" -lt 1 \] || \[ "$CHOICE" -gt "${#FILES\[@\]}" \]; then echo "\[ERROR\] Invalid selection." read -p "Press Enter to close..." exit 1 fi

SELECTED_FILE="${FILES[$((CHOICE - 1))\]}"

echo "" echo "WARNING: This will overwrite current product_db, inventory_db, and order_db data with:" echo "  \$SELECTED_FILE" echo "" read -p "Type YES to continue (anything else cancels): " CONFIRM if \[ "\$CONFIRM" != "YES" \]; then echo "Restore cancelled." read -p "Press Enter to close..." exit 0 fi

echo "" echo "Restoring database from backup..." if ! docker exec -i -e MYSQL_PWD=root sabina-mysql mysql -uroot < "\$SELECTED_FILE"; then echo "\[ERROR\] Restore failed. Check that the .sql file is valid and MySQL is healthy." echo "" read -p "Press Enter to close..." exit 1 fi

echo "" echo "\[OK\] Database restore complete!" echo "     Refresh http://localhost:3001 to see the restored data." echo "" read -p "Press Enter to close..."