#!/bin/bash
# Database Restore Script
if [ -z "$1" ]; then
  echo "Usage: ./restore.sh <backup_file.sql>"
  exit 1
fi

docker exec -i dmerms_db mysql -u root -proot dmerms_db < "$1"
echo "Database restored from $1"
