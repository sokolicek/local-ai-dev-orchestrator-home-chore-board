# Local AI Development Orchestrator

Uceleny lokalny balik pre domaci AI-assisted development na jednom PC. Projekt obsahuje:

- pravidla pre Codex workflow v `AGENTS.md`,
- dokumentacne sablony pre plan-first vyvoj,
- Docker Compose lokalne prostredie,
- Makefile rozhranie,
- helper skripty,
- sablony novych projektov,
- hotovu ukazkovu aplikaciu `my-first-app`.

Ukazkova aplikacia je Home Chore Board: lokalny webovy dashboard pre tasky, pripomienky, napady, konfiguraciu, PostgreSQL databazu a opakovane ulohy.

## Rychly start

```powershell
cd my-first-app
copy .env.example .env
make up
make migrate
make seed
```

Potom otvor:

```text
http://localhost:3000
```

## Dokumentacia

- `docs/INSTALL.md` - instalacia na novom PC alebo v novom priecinku.
- `docs/USAGE.md` - ako pouzivat workflow, Makefile a aplikaciu.
- `docs/PUBLICATION-GITHUB.md` - priprava a publikovanie na GitHub.
- `docs/PUBLICATION-CHECKLIST.md` - checklist pred verejnym zverejnenim.
- `docs/PROJECT-CLOSEOUT.md` - finalny stav projektu.
- `docs/workflow.md` - roly agentov v Codex workflow.
- `my-first-app/docs/` - technicka dokumentacia hotovej aplikacie.

## Public Repository

Odporucany verejny host je GitHub.

Odporucany nazov repozitara:

```text
local-ai-dev-orchestrator-home-chore-board
```

Pred publikovanim spusti:

```powershell
.\scripts\prepare-publication.ps1
cd .\my-first-app
make ci-local
```

Automatizovane publikovanie cez GitHub CLI:

```powershell
gh auth login
.\scripts\publish-github.ps1
```

## Finalny balik

Release archiv sa vytvara prikazom:

```powershell
.\scripts\package-release.ps1
```

Archiv sa ulozi do `dist/`.
