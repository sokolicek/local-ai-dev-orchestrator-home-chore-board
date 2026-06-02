# Pouzitie Balika

Tento balik ma dve casti:

- lokalny Codex orchestration workflow,
- hotovu ukazkovu aplikaciu `my-first-app`.

## 1. Ako pracovat s Codex workflow

Pred kazdou vacsou zmenou zacni citanim:

```text
AGENTS.md
docs/spec.md
docs/architecture.md
docs/tasks.md
docs/test-plan.md
```

Standardny cyklus:

1. Spec Writer spresni poziadavku.
2. Critic najde rizika a zjednodusenia.
3. Architect upravi architekturu iba po schvaleni.
4. Planner rozdeli pracu na male ulohy.
5. Test Designer urci validaciu.
6. Coder implementuje malu cast.
7. Reviewer hlada chyby a regresie.
8. Fixer opravuje zistenia.
9. Final Verifier spusta validacie.
10. Human Approval Gate uzatvara vysledok.

Codex ma dodrziavat `AGENTS.md`: plan-first, male iteracie, ziadne realne secrety, ziadne Kubernetes, ziadne destruktivne kroky bez schvalenia.

## 2. Hlavne prikazy v hotovej aplikacii

V priecinku `my-first-app`:

```powershell
make up
make down
make logs
make migrate
make seed
make lint
make test
make smoke
make audit
make ci-local
make reset-db
```

Vyklad:

- `make up` spusti app a PostgreSQL.
- `make down` zastavi kontajnery.
- `make logs` zobrazi logy.
- `make migrate` aplikuje Prisma migracie.
- `make seed` vlozi demo data bez mazania existujucich dat.
- `make lint` overi TypeScript.
- `make test` spusti API testy.
- `make smoke` overi zive `/health`.
- `make audit` spusti npm audit.
- `make ci-local` spusti lokalny CI tok.
- `make reset-db` resetuje databazu a je destruktivny.

## 3. Pouzitie Home Chore Board

Otvor:

```text
http://localhost:3000
```

Funkcie:

- vytvaranie zoznamov,
- premenovanie a mazanie zoznamov,
- vytvaranie taskov,
- editovanie taskov,
- priority,
- due date,
- recurrence: none, daily, weekly, monthly,
- dokoncenie a znovuotvorenie taskov,
- automaticke vytvorenie dalsieho recurring tasku po dokonceni,
- `Skip` pre posunutie otvoreneho recurring tasku na dalsi termin,
- dashboard grafy,
- Tasker panel s vyhladavanim a filtrami,
- pripomienky s browser alertom/notifikaciou,
- denne napady,
- lokalne news a pocasie poznamky,
- konfiguracia farby, pisma a jazyka.

## 4. Praca s databazou

PostgreSQL bezi ako samostatna Docker Compose sluzba `db`.

Data su v Docker volume, nie v repozitari.

Migracie su v:

```text
my-first-app/prisma/migrations
```

Schema je v:

```text
my-first-app/prisma/schema.prisma
```

## 5. Vytvorenie noveho projektu zo sablony

V koreni balika:

```powershell
.\scripts\new-project.ps1 -Template web-app -Name my-web-app
.\scripts\new-project.ps1 -Template web-postgres-app -Name my-db-app
```

Potom:

```powershell
cd .\my-db-app
copy .env.example .env
make up
make migrate
make smoke
```

## 6. Pred finalnym odovzdanim zmien

V app projekte spusti:

```powershell
make ci-local
```

Ak mas nainstalovane volitelne nastroje:

```powershell
make audit
pre-commit run --all-files
act
```

## 7. Bezpecnostne pravidla

- Nikdy necommituj `.env`.
- Pouzivaj `.env.example` pre dokumentovane hodnoty.
- Reset databazy rob iba po schvaleni.
- Nove dependency dopln az po vysvetleni dovodu.
- Secrets scan a security scan spust pred serioznym publikovanim balika.
