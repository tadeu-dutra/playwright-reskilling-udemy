# Phase D — REPAIR Mode Reference

## Context Contract

- **Inputs:** failure_feedback string, existing README.md on disk, README_INDEX
- **Outputs:** README.md with targeted sections updated
- **Carries Forward:** README_INDEX.repair_directives, README_INDEX.sections_completed
- **Flush After:** Each Edit call
- **Dependency:** Must run instead of Step 3+4 in REPAIR mode (Step 5 still runs)

---

## REPAIR Mode Entry Conditions

REPAIR mode is activated when `failure_feedback` is non-empty.

**Pre-conditions:**
- README.md MUST already exist at `output_path`. If not: ABORT with message
  "REPAIR mode requires an existing README.md. Run in BUILD mode first."
- `failure_feedback` must describe at least one specific section or issue.

---

## Parsing failure_feedback into repair_directives

Parse `failure_feedback` as free-form text. Extract directives using these patterns:

| Pattern in feedback                        | Resulting directive                              |
|--------------------------------------------|--------------------------------------------------|
| "update {section} section"                 | target_section={section}, instruction="regenerate from current codebase" |
| "fix {section}: {description}"             | target_section={section}, instruction={description} |
| "add {thing} to {section}"                 | target_section={section}, instruction="add {thing}" |
| "{section} is wrong/incorrect/outdated"    | target_section={section}, instruction="regenerate from current codebase" |
| "missing {section}"                        | target_section={section}, instruction="generate this section (was absent)" |
| General/unspecific feedback               | target_section="all", instruction=full feedback text |

**If target_section = "all":** Re-run Step 4 for all sections (full regeneration of content, preserving skeleton).

**Section name normalization:**
Map common aliases to canonical section names:
- "overview", "intro", "description" → `project_overview`
- "install", "setup", "getting started" → `installation`
- "run", "start", "how to use" → `usage`
- "env", "environment", "env vars", "variables" → `configuration`
- "test", "tests", "testing guide" → `testing`
- "folder structure", "directory", "file structure" → `project_structure`

---

## Surgical REPAIR Procedure

```
FOR EACH directive in repair_directives:
  DO NOT touch sections not in this directive's target_section

  1. LOAD the target section's current content from README.md (disk read)
  2. LOAD relevant extracted data from README_INDEX.extracted
     (re-run extraction for this section only if instruction says "regenerate")
  3. APPLY the instruction:
     - "regenerate": produce fresh content per phase-b-section-templates.md
     - "add {X}": append {X} to the section following existing format
     - "fix {description}": apply the described fix surgically
  4. SOURCE FIDELITY CHECK:
     - New/changed content traces to README_INDEX.extracted or codebase evidence
     - No invented data introduced
  5. APPLY Edit tool to replace ONLY the affected section content
  6. UPDATE README_INDEX.sections_completed (mark section as re-processed)
  7. LOG: "REPAIR: {target_section} updated per directive: {instruction}"

Do NOT regenerate the README skeleton.
Do NOT touch unaffected sections.
```

---

## CONTINUE Mode (distinct from REPAIR)

If `_progress.json` shows:
- `status: "RUNNING"`
- `skeleton_written: true`
- One or more sections with `"pending"` status

Then the previous run was interrupted mid-generation. Resume from the first `"pending"` section:

```
LOAD _progress.json
FIND first section where status == "pending"
RESUME Step 4 from that section
Process all remaining pending sections in template order
Run Step 5 (quality gate) after all sections complete
```

This is NOT REPAIR — do not load failure_feedback. Do not skip non-pending sections.

---

## Common REPAIR Scenarios

### Scenario: "The installation section has the wrong package manager"

```
directive: { target_section: "installation", instruction: "re-detect package manager and regenerate" }
action:
  1. Re-scan project_root for pnpm-lock.yaml, yarn.lock, package-lock.json
  2. Update README_INDEX.extracted.install_command
  3. Regenerate installation section per phase-b-section-templates.md
  4. Edit README.md installation section
```

### Scenario: "Add a Docker section to usage"

```
directive: { target_section: "usage", instruction: "add Docker usage instructions" }
action:
  1. Verify has_docker == true in README_INDEX.extracted
     If false: scan project_root again for Dockerfile/docker-compose.yml
  2. Append Docker subsection to usage section
  3. Edit README.md usage section
```

### Scenario: "The configuration table is empty but there is an .env.example"

```
directive: { target_section: "configuration", instruction: "re-read .env.example and populate table" }
action:
  1. Re-read {project_root}/.env.example
  2. Re-extract env_vars per phase-a-codebase-analysis.md rules
  3. Update README_INDEX.extracted.env_vars
  4. Regenerate configuration section per phase-b-section-templates.md
  5. Edit README.md configuration section
```

### Scenario: "The features list is too generic"

```
directive: { target_section: "features", instruction: "make features more specific to this project" }
action:
  1. Re-read README_INDEX.extracted.dependencies and .scripts
  2. Apply framework → feature mapping table (phase-a-codebase-analysis.md) more strictly
  3. Remove any bullet that cannot be traced to a specific dependency or script
  4. Edit README.md features section
```

---

## Post-REPAIR: Quality Gate

Always re-run Step 5 (quality gates) after REPAIR completes.
Focus quality checks on the repaired sections only for efficiency,
but run QG-5 (project name) and QG-8 (minimum content) globally.
