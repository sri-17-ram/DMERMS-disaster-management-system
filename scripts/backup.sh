#!/bin/bash
# Database Backup Script
BACKUP_DIR="./db_backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILENAME="dmerms_backup_$TIMESTAMP.sql"

mkdir -p $BACKUP_DIR
docker exec dmerms_db mysqldump -u root -proot dmerms_db > "$BACKUP_DIR/$FILENAME"

echo "Backup completed: $BACKUP_DIR/$FILENAME"
# Delete backups older than 7 days
find $BACKUP_DIR -type f -name "*.sql" -mtime +7 -exec rm {} \;
