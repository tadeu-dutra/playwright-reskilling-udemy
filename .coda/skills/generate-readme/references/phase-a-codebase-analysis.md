# Phase A — Codebase Analysis Reference

## Context Contract

- **Inputs:** project_root path, README_INDEX (initialized)
- **Outputs:** README_INDEX.extracted populated, README_INDEX.files_read populated
- **Carries Forward:** README_INDEX (updated)
- **Flush After:** Full extraction complete
- **Dependency:** Must complete before Step 3 (skeleton generation)

---

## Manifest Detection & Parsing

### Priority Order

| Priority | File              | Ecosystem        | manifest_type |
|----------|-------------------|------------------|---------------|
| 1        | package.json      | Node.js / npm    | npm           |
| 2        | pyproject.toml    | Python           | python        |
| 3        | Cargo.toml        | Rust             | rust          |
| 4        | pom.xml           | Java/Maven       | java          |
| 5        | build.gradle      | Java/Gradle      | java          |
| 6        | go.mod            | Go               | go            |
| 7        | Gemfile           | Ruby             | ruby          |
| 8        | Makefile          | Generic          | unknown       |

If multiple manifest files exist, read all of them. The highest-priority one determines `manifest_type`.

---

## Extraction Schema (per-input distillation)

For each file read during Step 2, record in `_extractions/` (if §10.2 is active):

```
file: {filename}
line: {N}
extracted_fields:
  - project_name: {value}     line: {N}
  - version: {value}          line: {N}
  - description: {value}      line: {N}
  - license: {value}          line: {N}
  - test_command: {value}     line: {N}
  - start_command: {value}    line: {N}
  - framework: {value}        line: {N}  (inferred from dependency name)
  - dependencies: [{name, version}]
  - dev_dependencies: [{name, version}]
```

---

## package.json Parsing Rules

```
project_name  → .name  (strip @scope/ prefix for display name)
version       → .version
description   → .description
license       → .license
test_command  → .scripts.test  OR first of: .scripts["test:unit"], .scripts.jest, .scripts.vitest, .scripts.mocha
start_command → first of: .scripts.dev, .scripts.start, .scripts.serve
install_command:
  IF pnpm-lock.yaml exists → "pnpm install"
  ELIF yarn.lock exists    → "yarn install"
  ELSE                     → "npm install"
main_language → "JavaScript" if no .ts files; "TypeScript" if tsconfig.json or .ts files found
framework:
  dependencies includes "next"        → "Next.js"
  dependencies includes "react"       → "React"
  dependencies includes "vue"         → "Vue.js"
  dependencies includes "@angular/core" → "Angular"
  dependencies includes "express"     → "Express.js"
  dependencies includes "fastify"     → "Fastify"
  dependencies includes "playwright"  → "Playwright"
  dependencies includes "jest"        → test_framework = "Jest"
  devDependencies includes "@playwright/test" → test_framework = "Playwright Test"
  devDependencies includes "vitest"   → test_framework = "Vitest"
  devDependencies includes "cypress"  → test_framework = "Cypress"
```

## pyproject.toml Parsing Rules

```
project_name    → [project].name  OR [tool.poetry].name
version         → [project].version  OR [tool.poetry].version
description     → [project].description  OR [tool.poetry].description
license         → [project].license  OR [tool.poetry].license
test_command    → [tool.pytest.ini_options] presence → "pytest"
                  OR scripts key starting with "test"
install_command → "uv sync" if uv.lock exists
                  "poetry install" if poetry.lock exists
                  "pip install -r requirements.txt" fallback
framework:
  dependencies includes "fastapi"  → "FastAPI"
  dependencies includes "django"   → "Django"
  dependencies includes "flask"    → "Flask"
  dependencies includes "pytest"   → test_framework = "pytest"
```

---

## Directory Scan Rules

Scan `project_root` up to 2 directory levels deep. Collect:

| Pattern                                  | Infers                          |
|------------------------------------------|---------------------------------|
| `.github/workflows/*.yml`                | ci_platform = "GitHub Actions"  |
| `.gitlab-ci.yml`                         | ci_platform = "GitLab CI"       |
| `Jenkinsfile`                            | ci_platform = "Jenkins"         |
| `Dockerfile` or `docker-compose.yml`     | has_docker = true               |
| `CONTRIBUTING.md`                        | has_contributing_file = true    |
| `LICENSE` / `LICENSE.md` / `LICENSE.txt` | has_license_file = true         |
| `.env.example` / `.env.sample`           | read for env_var inventory      |
| `tsconfig.json` / `*.ts` files           | main_language = "TypeScript"    |
| `tests/` / `test/` / `__tests__/` / `spec/` | test directory detected      |

---

## Environment Variable Extraction

Parse `.env.example` or `.env.sample` line by line:

```
Rules:
  Skip blank lines and comment-only lines (lines starting with # but no KEY= on the line)
  Pattern: KEY=default_value   # optional inline comment
  required = (default_value is empty or missing)
  description = inline comment stripped of leading #
  Add { name: KEY, required, description } to README_INDEX.extracted.env_vars
```

---

## Framework / Library → Feature Mapping

Use this table to infer "Features" bullets when no explicit feature list exists:

| Dependency            | Inferred Feature                            |
|-----------------------|---------------------------------------------|
| @playwright/test      | End-to-end browser automation with Playwright |
| jest / vitest         | Unit and integration testing                |
| cypress               | End-to-end testing with Cypress             |
| express / fastify     | REST API server                             |
| next                  | Server-side rendering and static site gen   |
| react                 | Component-based UI with React               |
| prisma                | Type-safe database access with Prisma ORM   |
| dotenv                | Environment-based configuration             |
| winston / pino        | Structured application logging              |
| eslint / prettier     | Code linting and formatting                 |
| docker-compose        | Containerized local development stack       |

---

## Source Fidelity Check (pre-extraction gate)

Before writing README_INDEX.extracted:
- [ ] Every field traces to a line number in a read file
- [ ] No field value is "undefined", "null", or empty string unless genuinely absent
- [ ] Framework detection is based on dependency name match, not assumption
- [ ] If a required field is absent: set to `null` and add to README_INDEX.open_questions
