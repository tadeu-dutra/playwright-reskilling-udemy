# Engineering Audit — generate-readme

## Session Metadata

| Field          | Value                                         |
|----------------|-----------------------------------------------|
| session_id     | ENGINEERING-GENERATEREADME-20260623           |
| mode           | BUILD                                         |
| skill_name     | generate-readme                               |
| date           | 2026-06-23                                    |
| generation_shape | section-shape                               |
| output_path    | .coda/skills/generate-readme/                 |
| sdlc_phase     | maintenance / documentation                   |
| stepwise_invoked | false (standalone skill)                    |
| exploration_heavy | true                                       |

---

## Pattern Compliance

| Pattern ID | Pattern Name                    | Applicability | Status  | Evidence                                                              |
|------------|---------------------------------|---------------|---------|-----------------------------------------------------------------------|
| P1         | Write-Flush-Forget              | Universal     | present | Each section written via Edit + flushed; reference files written once |
| P2         | Carry-Forward Index             | Universal     | present | README_INDEX defined; sole contract between steps                     |
| P3         | REPAIR Folder Reuse             | Universal     | present | SESSION_ID in audit filename only; output folder path is stable       |
| P4         | Surgical REPAIR                 | Universal     | present | REPAIR mode parses repair_directives; only targeted sections modified |
| P5         | Mandatory Source Loading        | Universal     | present | Step 2 loads manifest + files before any extraction; Step 4 loads README_INDEX per section |
| P6         | Source Fidelity Gate            | Universal     | present | Pre-write check defined in Step 4 and in phase-a and phase-c         |
| P7         | Living Progress Tracker         | Universal     | present | _progress.json written in Step 1 (FIRST ACTION), updated each section, finalized in Step 5 |
| P8         | Section-Shape Protocol          | Gated (shape=section-shape) | present | Step 3 writes skeleton via Write; Step 4 fills via Edit; §10 cited; section list declared |
| P9         | Harness Output Sidecar          | Gated (stepwise_invoked=false) | n/a | Skill is standalone; no Stepwise sidecar needed |
| P10        | Delegated-Exploration Callout   | Gated (exploration_heavy=true) | present | Step 2 has §12 callout with skill-specific examples |

**Pattern Score: 9/10 applicable (P9 not applicable — standalone skill)**

---

## Anti-Patterns Report

| ID     | Name                               | Severity | Found In | Fixed |
|--------|------------------------------------|----------|----------|-------|
| AP-14  | Shell-mutation instructions check  | HIGH     | SKILL.md | ✅ — "NEVER use Bash + sed/awk/python3/cat" explicitly stated in Step 4 |
| AP-18  | Mechanics duplication check        | MEDIUM   | SKILL.md | ✅ — §10 and §12 are cited by reference only; mechanics not inlined |
| AP-11  | _progress.json schema shape check  | HIGH     | _progress.json | ✅ — section-shape variant used (skeleton_written + sections{}) |
| AP-12  | Skeleton-first within 5 tool calls | HIGH     | Step 3   | ✅ — Step 3 is dedicated skeleton write (1 tool call) |
| AP-13  | Source Extraction Pass with schema | HIGH     | Step 2   | ✅ — Extraction schema documented in phase-a-codebase-analysis.md |
| AP-16  | CONTINUE-on-re-entry note          | MEDIUM   | SKILL.md | ✅ — documented in REPAIR Mode section and phase-d-repair.md |
| AP-19  | §12 callout with examples          | HIGH     | Step 2   | ✅ — inline callout with "reading all package manifests" and "scanning top-level directory tree" examples |

**Anti-patterns found: 0 (all checks passed)**

---

## Files Written

| Path                                                                  | Lines | Status   |
|-----------------------------------------------------------------------|-------|----------|
| .coda/skills/generate-readme/_progress.json                           | 22    | written  |
| .coda/skills/generate-readme/SKILL.md                                 | ~210  | written  |
| .coda/skills/generate-readme/references/phase-a-codebase-analysis.md | ~130  | written  |
| .coda/skills/generate-readme/references/phase-b-section-templates.md | ~200  | written  |
| .coda/skills/generate-readme/references/phase-c-quality-gates.md     | ~140  | written  |
| .coda/skills/generate-readme/references/phase-d-repair.md            | ~140  | written  |
| .coda/skills/generate-readme/evals/evals.json                        | ~70   | written  |
| .coda/skills/generate-readme/ENGINEERING-AUDIT-*.md                  | this  | written  |

**Note:** This skill is standalone and not registered in Stepwise, so execution-protocol.md
registry updates (Artifact Type Registry + Routing Table) are not applicable.

---

## Open Questions

| ID   | Question                                                                          | Impact              |
|------|-----------------------------------------------------------------------------------|---------------------|
| OQ-1 | Should this skill support monorepo roots (multiple package.json files)?          | Low — REPAIR handles |
| OQ-2 | Should badges support GitHub-specific badges (stars, forks) when repo URL known? | Low — future enhancement |

---

## Generation Summary

- **Mode:** BUILD
- **Patterns applied:** 9/10 (P9 n/a — standalone)
- **Reference files:** 4
- **Evals:** 3
- **Anti-patterns fixed:** 0 (none detected)
- **Overall status:** ✅ PASS — skill is deployable
