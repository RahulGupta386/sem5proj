# PostgreSQL Installation Guide for Windows

## Option 1: Install PostgreSQL using Chocolatey (Recommended)

1. **Install Chocolatey** (if not already installed):
   ```powershell
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   ```

2. **Install PostgreSQL**:
   ```powershell
   choco install postgresql --version=15.8
   ```

## Option 2: Install PostgreSQL directly

1. **Download PostgreSQL**:
   - Go to https://www.postgresql.org/download/windows/
   - Download the installer for PostgreSQL 15

2. **Run the installer**:
   - Follow the installation wizard
   - Set a password for the postgres user (remember this!)
   - Note the port (default is 5432)

## Option 3: Use PostgreSQL with Docker (Alternative)

1. **Install Docker Desktop**: Download from https://www.docker.com/products/docker-desktop

2. **Run PostgreSQL container**:
   ```bash
   docker run --name envreport-postgres -e POSTGRES_PASSWORD=password -e POSTGRES_DB=envreport_db -p 5432:5432 -d postgres:15
   ```

## After Installation

### With Chocolatey/Direct Install:
- PostgreSQL should be available as `psql` command
- Service should start automatically

### With Docker:
- PostgreSQL will be available at localhost:5432
- Username: postgres
- Password: password
- Database: envreport_db

## Troubleshooting

If `psql` command is not found:
1. Add PostgreSQL to PATH:
   - Find PostgreSQL installation directory (usually `C:\Program Files\Postgresql\15\bin`)
   - Add to Windows PATH environment variable

2. Restart your terminal/PowerShell after installation

## Verify Installation
```bash
psql --version
```
