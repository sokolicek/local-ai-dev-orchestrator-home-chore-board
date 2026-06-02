# Instalacia Balika

Tento navod popisuje instalaciu celeho lokalneho balika na jednom Windows PC.

## 1. Potrebne programy

Povinne:

- Docker Desktop
- Docker Compose, sucast Docker Desktop
- Make pre Windows
- PowerShell

Odporucane:

- Git
- pre-commit
- act na lokalne spustanie GitHub Actions
- gitleaks na secrets scan
- Trivy na security scan

## 2. Rucna instalacia programov

### Docker Desktop

1. Nainstaluj Docker Desktop pre Windows.
2. Zapni WSL2 backend, ak sa Docker pyta.
3. Over:

```powershell
docker --version
docker compose version
```

### Make cez Chocolatey

```powershell
choco install make -y
```

Over:

```powershell
make --version
```

Ak `make` nie je v PATH, pouzi priamo:

```powershell
C:\ProgramData\chocolatey\bin\make.exe --version
```

### pre-commit

```powershell
pip install pre-commit
```

Over:

```powershell
pre-commit --version
```

### act

```powershell
choco install act-cli -y
```

Over:

```powershell
act --version
```

### gitleaks

```powershell
choco install gitleaks -y
```

Over:

```powershell
gitleaks version
```

### Trivy

```powershell
choco install trivy -y
```

Over:

```powershell
trivy --version
```

## 3. Rozbalenie balika

Rozbal release ZIP do cieloveho priecinka, napriklad:

```powershell
C:\Users\swift\Documents\Codex\local-ai-dev-orchestrator
```

Prejdi do priecinka:

```powershell
cd C:\Users\swift\Documents\Codex\local-ai-dev-orchestrator
```

## 4. Kontrola prostredia

V koreni balika spusti:

```powershell
.\scripts\check-env.cmd
```

Povinne musia prejst:

- Docker
- Docker Compose
- Make

Volitelne nastroje mozu byt oznacene ako `SKIP`, ale pre finalne kontroly sa odporucaju.

## 5. Spustenie hotovej aplikacie

```powershell
cd .\my-first-app
copy .env.example .env
make up
make migrate
make seed
```

Otvor:

```text
http://localhost:3000
```

## 6. Overenie instalacie

```powershell
make lint
make test
make smoke
make ci-local
```

Ak vsetko prejde, instalacia je hotova.

## 7. Vypnutie

```powershell
make down
```

Databazove data ostavaju ulozene v Docker volume. Reset databazy rob iba vedome:

```powershell
make reset-db
```

## 8. Caste problemy

### `make` sa nenasiel

Pouzi plnu cestu:

```powershell
C:\ProgramData\chocolatey\bin\make.exe up
```

Alebo oprav PATH a otvor novy PowerShell.

### Docker nebezi

Spusti Docker Desktop a pockaj, kym je engine ready.

### Port 3000 je obsadeny

Zastav iny proces alebo zmen mapovanie portu v `my-first-app/compose.yaml`.

### Prisma klient je stary

Spusti:

```powershell
make migrate
make lint
```

Makefile generuje Prisma klienta automaticky pri validaciach.
