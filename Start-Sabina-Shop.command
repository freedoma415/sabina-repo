#!/bin/bash

Auto-detect where docker-compose.yml is located

if [ -f "$HOME/Desktop/Sabina APP/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/Sabina APP"
elif [ -f "$HOME/Desktop/SCMicrosservices/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/SCMicrosservices"
elif [ -f "$HOME/Desktop/SabinaShop/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/SabinaShop"
elif [ -f "$HOME/Desktop/sabina-repo/docker-compose.yml" ]; then
SHOP_DIR="$HOME/Desktop/sabina-repo"
else
echo "ERROR: Could not find docker-compose.yml in Sabina APP, SCMicrosservices, SabinaShop, or sabina-repo."
read -p "Press Enter to close..."
exit 1
fi

cd "$SHOP_DIR" || exit 1
echo "Using project folder: $SHOP_DIR"

Auto-start Docker Desktop if it is not running

if ! docker info >/dev/null 2>&1; then
echo "Starting Docker Desktop..."
open -a Docker
while ! docker info >/dev/null 2>&1; do
sleep 2
done
echo "Docker Desktop is ready."
fi

echo "1/8 Starting MySQL, Zookeeper, Kafka and Eureka..."
docker compose up -d --no-build --pull never mysql zookeeper kafka eureka-server

echo "Waiting for MySQL to be healthy..."
until [ "$(docker inspect --format='{{if .State.Health}}{{.State.Health.Status}}{{else}}healthy{{end}}' sabina-mysql 2>/dev/null)" = "healthy" ]; do
sleep 2
done
sleep 5

echo "2/8 Starting Config Server..."
docker compose up -d --no-build --pull never config-server
sleep 12

echo "3/8 Starting Auth Service..."
docker compose up -d --no-build --pull never auth-service
sleep 8

echo "4/8 Starting Inventory Service..."
docker compose up -d --no-build --pull never inventory-service
sleep 8

echo "5/8 Starting Order Service..."
docker compose up -d --no-build --pull never order-service
sleep 8

echo "6/8 Starting Product Service..."
docker compose up -d --no-build --pull never product-service
sleep 8

echo "7/8 Starting API Gateway..."
docker compose up -d --no-build --pull never api-gateway
sleep 8

echo "8/8 Starting Sabina Shop UI..."
docker compose up -d --no-build --pull never sabina-ui
sleep 3

echo "Sabina Shop is ready. Opening browser..."
open http://localhost:3001
