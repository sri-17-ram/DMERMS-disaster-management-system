#!/bin/bash
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="/backups/mysql"
DB_NAME="dmerms"
DB_USER="root"
DB_PASS="${DB_PASSWORD:-root}"

mkdir -p "$BACKUP_DIR"
docker exec dmerms-mysql mysqldump -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" > "$BACKUP_DIR/dmerms_backup_$TIMESTAMP.sql"

# Keep last 7 days of backups
find "$BACKUP_DIR" -type f -name "*.sql" -mtime +7 -exec rm {} \;
