# Sabina Shop — Fresh Offline Setup From Start

## Step 1: Create a Clean Folder and Clone `sabina-repo` (With Wi-Fi ON)

```
mkdir -p "$HOME/Desktop/Sabina APP"
cd "$HOME/Desktop/Sabina APP"
git clone https://github.com/freedoma415/sabina-repo.git .

```

Make sure `docker-compose.yml` and `config-repo/` are sitting right inside `$HOME/Desktop/Sabina APP`.

## Step 2: Compile Java `.jar` Files, Pull Base Images & Build Local Images (With Wi-Fi ON)

Because `target/` is excluded from Git, compile all 7 Java microservices first so `target/*.jar` exists for `Dockerfile.java`:

```
cd "$HOME/Desktop/Sabina APP"
for dir in EurekaServer config-server AuthService Product InventoryService order-service ApiGateway; do
  echo "Building $dir..."
  (cd "$dir" && if [ -f ./mvnw ]; then chmod +x ./mvnw && ./mvnw clean package -DskipTests; else mvn clean package -DskipTests; fi) || break
done

```

Then pull the base images (if not already pulled) and build all Docker images:

```
cd "$HOME/Desktop/Sabina APP"
docker compose pull mysql zookeeper kafka
docker compose build

```

## Step 3: Save Your Offline Image Archive (Optional Backup / USB)

```
cd "$HOME/Desktop/Sabina APP"
docker save -o sabina-shop-images.tar \
  mysql:8.0 \
  confluentinc/cp-zookeeper:7.6.0 \
  confluentinc/cp-kafka:7.6.0 \
  sabina-eureka:latest \
  sabina-config:latest \
  sabina-auth:latest \
  sabina-product:latest \
  sabina-inventory:latest \
  sabina-order:latest \
  sabina-gateway:latest \
  sabina-ui:latest

```

If moving to another offline machine later, copy `docker-compose.yml`, `config-repo/`, and `sabina-shop-images.tar`, then run `docker load -i sabina-shop-images.tar` once there.

## Step 4: Turn Wi-Fi OFF and Start Everything in Order

Clear any leftover container names from earlier runs (this keeps your Docker volumes intact), then start each layer in sequence with `--no-build --pull never`:

```
cd "$HOME/Desktop/Sabina APP"

docker rm -f sabina-mysql sabina-zookeeper sabina-kafka sabina-eureka \
  sabina-config sabina-auth sabina-product sabina-inventory \
  sabina-order sabina-gateway sabina-ui 2>/dev/null || true

docker compose up -d --no-build --pull never mysql zookeeper kafka eureka-server
sleep 15
docker compose up -d --no-build --pull never config-server
sleep 12
docker compose up -d --no-build --pull never auth-service
sleep 8
docker compose up -d --no-build --pull never inventory-service
sleep 8
docker compose up -d --no-build --pull never order-service
sleep 8
docker compose up -d --no-build --pull never product-service
sleep 8
docker compose up -d --no-build --pull never api-gateway
sleep 8
docker compose up -d --no-build --pull never sabina-ui
sleep 3

docker compose ps
open http://localhost:3001

```

## Step 5: Stop Safely at the End of the Day

```
cd "$HOME/Desktop/Sabina APP"
docker compose stop

```

Do not pass `-v` to `docker compose down`, because `-v` deletes the `mysql_data` volume.
## Step 5: Stop Safely at the End of the Day

~~~bash
cd "$HOME/Desktop/Sabina APP"
docker compose stop
~~~

Do not pass `-v` to `docker compose down`, because `-v` deletes the `mysql_data` volume.

## Step 6: Create One-Click Desktop Start & Stop Icons (Mac)

Run this once in Terminal to place **`Start-Sabina-Shop.command`** (ON) and **`Stop-Sabina-Shop.command`** (OFF) directly on your Desktop:

~~~bash
cat << 'EOF' > "$HOME/Desktop/Start-Sabina-Shop.command"
#!/bin/bash

SHOP_DIR="$HOME/Desktop/Sabina APP"
if [ ! -f "$SHOP_DIR/docker-compose.yml" ]; then
  echo "ERROR: Could not find docker-compose.yml in $SHOP_DIR"
  read -p "Press Enter to close..."
  exit 1
fi

cd "$SHOP_DIR" || exit 1

# Auto-start Docker Desktop if it is not running
if ! docker info >/dev/null 2>&1; then
  echo "Starting Docker Desktop..."
  open -a Docker
  while ! docker info >/dev/null 2>&1; do
    sleep 2
  done
  echo "Docker Desktop is ready!"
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

echo "Sabina Shop is ready! Opening browser..."
open http://localhost:3001
EOF

cat << 'EOF' > "$HOME/Desktop/Stop-Sabina-Shop.command"
#!/bin/bash

SHOP_DIR="$HOME/Desktop/Sabina APP"
cd "$SHOP_DIR" || exit 1

echo "Safely stopping Sabina Shop (all database data is kept)..."
docker compose stop
echo "Sabina Shop is stopped. You can close this window."
sleep 3
EOF

chmod +x "$HOME/Desktop/Start-Sabina-Shop.command" "$HOME/Desktop/Stop-Sabina-Shop.command"
echo "Done! Start-Sabina-Shop.command and Stop-Sabina-Shop.command are now on your Desktop."
~~~

Now you can simply:
- Double-click **`Start-Sabina-Shop.command`** to turn the shop **ON** (100% offline, waits for MySQL health, and opens `http://localhost:3001`).
- Double-click **`Stop-Sabina-Shop.command`** to turn the shop **OFF** safely without losing any data.