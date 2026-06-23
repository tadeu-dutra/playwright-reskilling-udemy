---
name: generate-readme
description: >
  Analyzes a project codebase and generates a comprehensive, well-structured
  README.md file. Scans package manifests (package.json, pyproject.toml,
  Cargo.toml, pom.xml, etc.), source structure, test files, configuration files,
  and existing docs to produce a README with sections for project overview,
  badges, tech stack, features, prerequisites, installation, usage, configuration,
  testing, project structure, contributing, and license. Supports BUILD (fresh
  README) and REPAIR (update specific sections of an existing README) modes.
  Output is a single README.md written to the project root (or output_path).
license: Proprietary
metadata:
  author: aipods-team
  version: 1.0.0
  category: documentation
  tags: readme, documentation, codebase-analysis, developer-experience
---

# Generate README — Codebase-Driven README Generator

## Quick Start

Scan a project's source tree, package manifests, and config files, then produce a
production-quality README.md. Zero invention: every claim in the README traces to
evidence found in the codebase.

## Output

```
{output_path}/
└── README.md     ← Generated or repaired README
```

## Parameters

| Parameter            | Type   | Required | Default        | Description                                                          |
|----------------------|--------|----------|----------------|----------------------------------------------------------------------|
| `project_root`       | string | Yes      | —              | Absolute path to the project root directory                          |
| `output_path`        | string | No       | `project_root` | Where to write README.md (defaults to project root)                  |
| `project_name`       | string | No       | auto-detected  | Override project name (auto-detected from manifest if omitted)       |
| `badge_style`        | enum   | No       | `flat`         | shields.io style: `flat`, `flat-square`, `for-the-badge`, `plastic`  |
| `sections`           | string | No       | all            | Comma-separated list of sections to generate (omit = all)            |
| `failure_feedback`   | string | No       | —              | REPAIR mode: directives describing what to fix in an existing README  |

**If `project_root` is not provided or does not exist, ABORT EXECUTION.**

---

## README_INDEX — Carry-Forward Contract

Initialize at Step 1. Update after each step. Only IDs, paths, and status flags
are carried — never raw file content.

```
README_INDEX = {
  session_id: string,
  mode: "BUILD" | "REPAIR",
  project_root: string,
  output_path: string,
  manifest_type: "npm" | "python" | "rust" | "java" | "ruby" | "go" | "unknown",
  extracted: {
    project_name: string | null,
    version: string | null,
    description: string | null,
    license: string | null,
    main_language: string | null,
    test_command: string | null,
    start_command: string | null,
    install_command: string | null,
    dependencies: [string],
    dev_dependencies: [string],
    scripts: { [key: string]: string },
    env_vars: [{ name, required, description }],
    ci_platform: string | null,
    has_docker: boolean,
    has_contributing_file: boolean,
    has_license_file: boolean,
    entry_points: [string],
    test_framework: string | null,
    framework: string | null
  },
  sections_requested: [string],
  sections_completed: [string],
  repair_directives: [{ target_section, instruction, reason }],
  files_read: [string],
  readme_path: string,
  blockers: [],
  open_questions: []
}
```

---

## Workflow

### Step 1: Initialize

**FIRST ACTION — MANDATORY:** Write `_progress.json` to output_path before any other file.

```json
{
  "skill": "generate-readme",
  "session_id": "[Extract from EXECUTION METADATA]",
  "status": "RUNNING",
  "started_at": "<ISO timestamp>",
  "completed_at": null,
  "skeleton_written": false,
  "sections": {
    "project_overview": "pending",
    "badges": "pending",
    "tech_stack": "pending",
    "features": "pending",
    "prerequisites": "pending",
    "installation": "pending",
    "usage": "pending",
    "configuration": "pending",
    "testing": "pending",
    "project_structure": "pending",
    "contributing": "pending",
    "license": "pending"
  }
}
```

**REPAIR detection:**

```
IF failure_feedback is non-empty:
  MODE = REPAIR
  LOAD existing README.md from output_path
  PARSE failure_feedback → repair_directives [{ target_section, instruction, reason }]
  NOTE: output_path MUST already contain a README.md. Do not regenerate untouched sections.
ELSE:
  MODE = BUILD
  IF sections param is non-empty: sections_requested = sections.split(",")
  ELSE: sections_requested = all 12 default sections (see section list below)
```

**STOP-GATE:**
- If `project_root` does not exist → ABORT: "project_root directory not found: {path}"
- If MODE == REPAIR and no README.md exists at output_path → ABORT: "No existing README.md found for REPAIR. Run in BUILD mode first."

Initialize README_INDEX. Log: "Step 1 COMPLETE. Mode: {MODE}."

---

### Step 2: Explore Codebase

**Delegated-exploration callout (§12 — capability-gated):**
> If running inside a Stepwise harness with §12 support, delegate the broad codebase
> sweep to the harness before proceeding. Skill-specific exploration targets:
> "reading all package manifests and config files at the project root",
> "scanning the top-level directory tree (2 levels deep) to infer source layout".
> The harness returns a file-list + content map. Verify the returned map is non-empty
> before use. If §12 is unavailable, perform the sweep inline using the steps below.

**Inline exploration (fallback when §12 is unavailable):**

Read `references/phase-a-codebase-analysis.md` before executing.

```
SCAN project_root for package manifests (priority order):
  1. package.json          → npm/Node project
  2. pyproject.toml        → Python (Poetry/uv/setuptools)
  3. Cargo.toml            → Rust
  4. pom.xml / build.gradle → Java/Kotlin
  5. go.mod               → Go
  6. Gemfile              → Ruby
  7. Makefile             → generic
  If none found → manifest_type = "unknown", continue with directory scan

READ manifest file(s) — extract to README_INDEX.extracted:
  - project_name, version, description, license
  - dependencies (top-level), dev_dependencies
  - scripts map (npm) / tool.poetry.scripts / bin entries
  - test_command: first matching key in scripts: test, test:unit, pytest, jest, mocha
  - start_command: first matching key in scripts: start, dev, serve, run
  - install_command: derived from manifest_type
      npm  → "npm install"  |  yarn lock exists → "yarn install"  |  pnpm-lock → "pnpm install"
      python uv → "uv sync" | poetry → "poetry install" | pip → "pip install -r requirements.txt"
      rust → "cargo build" | go → "go mod download"

SCAN project_root (1-2 levels deep):
  - Detect framework: playwright.config.*, jest.config.*, cypress.*, vitest.config.*,
      angular.json, next.config.*, vite.config.*, fastapi, django, flask, express, etc.
  - Detect CI: .github/workflows/*.yml → ci_platform = "GitHub Actions"
              .gitlab-ci.yml → "GitLab CI"  |  Jenkinsfile → "Jenkins"
  - Detect: Dockerfile / docker-compose.yml → has_docker = true
  - Detect: CONTRIBUTING.md → has_contributing_file = true
  - Detect: LICENSE / LICENSE.md / LICENSE.txt → has_license_file = true, read license type
  - Detect: .env.example / .env.sample → read for env_var inventory
  - Detect: test directory names (tests/, test/, __tests__/, spec/, cypress/)

READ .env.example or .env.sample if present → extract env_var list:
  For each line matching KEY=... or KEY= or # KEY=:
    { name: KEY, required: (no default after =), description: (inline comment if any) }

LOG all reads to README_INDEX.files_read
UPDATE README_INDEX.extracted with all findings
LOG: "Step 2 COMPLETE. Manifest: {manifest_type}. Framework: {framework}. {N} files read."
```

---

### Step 3: Generate README Skeleton

Apply execution-protocol.md §10 Phase A (skeleton-first within 5 tool calls).

```
WRITE README.md skeleton — a single Write tool call containing all section headers
and placeholder markers. Skeleton only; no content yet.

Section list in template order:
  1. project_overview  (H1 title + description paragraph)
  2. badges            (shields.io badge row)
  3. tech_stack        (table of main technologies + versions)
  4. features          (bulleted feature list inferred from dependencies/scripts)
  5. prerequisites     (runtime/tooling requirements)
  6. installation      (step-by-step install commands)
  7. usage             (run/start commands + examples)
  8. configuration     (env vars table + config file descriptions)
  9. testing           (how to run tests)
  10. project_structure (annotated directory tree)
  11. contributing      (how to contribute / link to CONTRIBUTING.md)
  12. license           (license name + link)

Skeleton template:
  # {project_name}

  <!-- SECTION:project_overview -->
  <!-- SECTION:badges -->
  ## Tech Stack
  <!-- SECTION:tech_stack -->
  ## Features
  <!-- SECTION:features -->
  ## Prerequisites
  <!-- SECTION:prerequisites -->
  ## Installation
  <!-- SECTION:installation -->
  ## Usage
  <!-- SECTION:usage -->
  ## Configuration
  <!-- SECTION:configuration -->
  ## Testing
  <!-- SECTION:testing -->
  ## Project Structure
  <!-- SECTION:project_structure -->
  ## Contributing
  <!-- SECTION:contributing -->
  ## License
  <!-- SECTION:license -->

UPDATE _progress.json: skeleton_written = true
LOG: "Step 3 COMPLETE. README.md skeleton written."
```

Cross-section dependency graph:
- `badges` reads `project_overview` (needs project_name, version, license)
- `features` reads `tech_stack` (avoids duplicating technology names)
- `contributing` reads all prior sections (links back to testing/install)
- `license` reads `project_overview` (needs license type from extraction)

---

### Step 4: Populate README Sections

Apply execution-protocol.md §10 Phase B (one section per Edit call).
Read `references/phase-b-section-templates.md` before executing.

**Tool discipline:** Use `Edit` for every section fill-in. NEVER use Bash + sed/awk/python3/cat to mutate README.md.

```
FOR EACH section in sections_requested (in template order):
  IF MODE == REPAIR AND section NOT IN repair_directives[*].target_section: SKIP

  LOAD README_INDEX from memory (carry-forward index — do NOT re-read README.md for state)
  LOAD relevant extracted data for this section from README_INDEX.extracted

  SOURCE FIDELITY PRE-WRITE CHECK:
    - Every statement in the section traces to README_INDEX.extracted or a file in README_INDEX.files_read
    - No placeholder text (TODO, FIXME, <insert here>, example.com/yourproject)
    - No invented dependency names, commands, or version numbers
    - If a piece of information cannot be found → use a clearly marked placeholder:
        `<!-- TODO: add {field} -->` and add to README_INDEX.open_questions

  GENERATE section content per template (see references/phase-b-section-templates.md)
  APPLY Edit tool to replace <!-- SECTION:{name} --> with generated content
  UPDATE _progress.json: sections[section] = "complete"
  UPDATE README_INDEX: sections_completed += section
  LOG: "Section {section} written."

Do NOT stop until all sections in sections_requested are processed.
```

**Section generation rules (summary — full templates in phase-b-section-templates.md):**

| Section           | Primary source                       | Rule                                              |
|-------------------|--------------------------------------|---------------------------------------------------|
| project_overview  | manifest description + README_INDEX  | 2-4 sentence summary; no marketing fluff          |
| badges            | manifest + CI + license              | shields.io URLs only; skip badge if data missing  |
| tech_stack        | dependencies + framework detection   | Table: Technology \| Version \| Purpose           |
| features          | scripts + dependencies + source scan | 4-8 bullet points; inferred, not invented         |
| prerequisites     | manifest engines + runtime           | Node ≥ X, Python ≥ Y, etc. from manifest         |
| installation      | install_command + manifest scripts   | Numbered steps; code blocks for every command     |
| usage             | start_command + scripts              | Code block for run command; brief description      |
| configuration     | env_vars list + config files         | Table: Variable \| Required \| Default \| Desc    |
| testing           | test_command + test framework        | Code block for test command; framework name        |
| project_structure | directory scan (2 levels)            | Tree format with one-line annotation per entry    |
| contributing      | has_contributing_file flag           | Link to CONTRIBUTING.md if present, else short guide |
| license           | license field + has_license_file     | License name + link to LICENSE file               |

LOG: "Step 4 COMPLETE. {N} sections populated."

---

### Step 5: Quality Gate & Finalize

Read `references/phase-c-quality-gates.md` before executing.

```
LOAD README.md from disk (do NOT use memory).

APPLY quality checks:
  [ ] No <!-- SECTION:* --> placeholders remain (all replaced)
  [ ] No <!-- TODO: --> markers for required fields (project_name, install_command, test_command)
  [ ] All code blocks specify a language (```bash, ```js, ```python, etc.)
  [ ] No broken badge URLs (check shields.io pattern: https://img.shields.io/*)
  [ ] project_name is not "undefined", "null", or empty
  [ ] All links to local files (LICENSE, CONTRIBUTING.md) verified to exist in project_root
  [ ] If has_docker == true: Docker usage is mentioned in usage or installation
  [ ] If has_contributing_file == true: CONTRIBUTING.md is linked in contributing section
  [ ] Minimum section count: at least 6 of 12 sections have real content

FOR EACH failed check:
  FIX inline (Edit tool on README.md)
  LOG: "Fixed: {check} in README.md"

UPDATE _progress.json:
  { "status": "COMPLETED", "completed_at": "<ISO timestamp>", "skeleton_written": true,
    all sections: "complete" }

LOG: "Step 5 COMPLETE. README.md finalized at {readme_path}."
```

**Memory Bank — MANDATORY session-end writes:**
- Overwrite `context-pack/active-context.md` with: session_id, project_name, readme_path, sections_completed, open_questions
- Append to `context-pack/progress.md`: `| {session_id} | generate-readme | 1 README.md | {timestamp} |`
- Reference execution-protocol.md Section 4 for schema

**LAST ACTION — MANDATORY:** Update `_progress.json` status to `"COMPLETED"` with `completed_at` timestamp.

---

## REPAIR Mode

```
REPAIR applies only the sections listed in repair_directives.

FOR EACH directive in repair_directives:
  LOAD README_INDEX from memory
  LOAD the target section content from README.md (disk)
  APPLY the instruction from directive
  SOURCE FIDELITY CHECK (same rules as Step 4)
  APPLY Edit tool to update the section
  LOG: "Repaired section: {target_section} per directive: {instruction}"

Re-run Step 5 quality gate after all repairs.
```

If `_progress.json` shows `status: RUNNING` + `skeleton_written: true` + partial sections,
resume from the first pending section (CONTINUE mode — distinct from REPAIR).

---

## Open Questions Registry

All unresolvable gaps are appended here during execution. Do NOT invent data to fill gaps.

| ID   | Section     | Missing Data              | Impact                          |
|------|-------------|---------------------------|---------------------------------|
| OQ-1 | (example)   | No description in manifest| project_overview will be sparse |

---

## Reference Files

- `references/phase-a-codebase-analysis.md` — Manifest parsing rules, framework detection, env-var extraction
- `references/phase-b-section-templates.md` — Per-section content templates and generation rules
- `references/phase-c-quality-gates.md` — Quality checklist, validation rules, auto-fix procedures
- `references/phase-d-repair.md` — REPAIR mode procedures, directive parsing, surgical edit protocol
