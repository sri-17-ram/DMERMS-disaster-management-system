# DMERMS - Disaster Management & Emergency Response System

An enterprise-grade, real-time disaster management platform built with Spring Boot, React, Leaflet, WebSockets, and AI (Google Gemini).

## 🚀 Features

- **Live GIS Command Center**: Real-time map displaying disasters, safe zones, and rescue teams.
- **AI Emergency Assistant**: Context-aware AI for disaster prediction and triage.
- **AI Damage Assessment**: Analyze uploaded disaster images to estimate damage.
- **SOS Dispatch System**: Real-time SOS alerts with offline sync.
- **Advanced RBAC**: Role-based access control (Super Admin, Admin, Rescue Team, Volunteer, Citizen).
- **Progressive Web App (PWA)**: Offline-first capable with background sync.
- **Real-Time Dashboards**: Powered by WebSockets.
- **Enterprise Reporting**: Heatmaps, Analytics, and Excel/PDF exports.

## 🏗 Architecture

- **Frontend**: React.js, Leaflet, Axios, Context API.
- **Backend**: Java 17, Spring Boot 3, Spring Security, Spring AI, WebSocket (STOMP).
- **Database**: MySQL 8.
- **Reverse Proxy**: NGINX.

## 🐳 Docker Production Setup

1. Copy `.env.example` to `.env` and fill the variables:
```bash
GEMINI_API_KEY=your_key
OPENWEATHER_API_KEY=your_key
TWILIO_ACCOUNT_SID=your_sid
TWILIO_AUTH_TOKEN=your_token
JWT_SECRET=long_secure_random_string
```

2. Build and start the cluster:
```bash
docker-compose up -d --build
```
Access the application at `http://localhost`.

## 📦 Database Backup & Restore

Backup script generates `.sql` dumps and automatically clears backups older than 7 days.
```bash
./scripts/backup.sh
```

Restore a database dump:
```bash
./scripts/restore.sh ./db_backups/dmerms_backup_20260714.sql
```

## 🔒 Security Hardening

- **JWT Auth**: Stateless token authentication.
- **CORS/CSP**: strict NGINX Content-Security-Policies.
- **Rate Limiting**: Enforced on Auth and SMS endpoints.
- **Offline Storage**: Encrypted IndexedDB payloads.

## 📊 Monitoring

- **Spring Actuator**: `http://localhost:8080/actuator/health`
- **Prometheus Metrics**: `http://localhost:8080/actuator/prometheus`

## 👥 User Roles

- **SUPER_ADMIN**: Full system control.
- **ADMIN**: Manage incidents and users.
- **DISTRICT_OFFICER**: Monitor localized alerts.
- **RESCUE_TEAM**: Dispatch and SOS handling.
- **VOLUNTEER**: Resource delivery.
- **CITIZEN**: Generate SOS and view safety zones.
