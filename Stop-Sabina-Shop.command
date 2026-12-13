#!/bin/bash

if [ -f "$HOME/Desktop/Sabina APP/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/Sabina APP"
elif [ -f "$HOME/Desktop/SCMicrosservices/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/SCMicrosservices"
elif [ -f "$HOME/Desktop/SabinaShop/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/SabinaShop"
elif [ -f "$HOME/Desktop/sabina-repo/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/sabina-repo"
else
echo "ERROR: Could not find Sabina Shop folder on Desktop."
read -p "Press Enter to close..."
exit 1
fi

cd "$SHOP_DIR" || exit 1
echo "Safely stopping Sabina Shop (all database data is kept)..."
docker compose stop
echo "Sabina Shop is stopped. You can close this window."
sleep 3
