# Phase C — Quality Gates Reference

## Context Contract

- **Inputs:** README.md (written to disk), README_INDEX (fully populated)
- **Outputs:** README.md (fixed), _progress.json (COMPLETED)
- **Carries Forward:** open_questions (any unfixable gaps)
- **Flush After:** Final README.md write
- **Dependency:** Must run after Step 4 (all sections populated)

---

## Quality Checklist

Run all checks in order. Fix inline (Edit tool) when possible. Log each fix.

### QG-1: No unreplaced section markers

**Check:** README.md contains no `<!-- SECTION:* -->` strings.
**Fix:** If a section marker remains, it means the section was skipped.
  - If the section is in `sections_requested`: generate the section now (go back to Step 4 for that section)
  - If the section is NOT in `sections_requested`: remove the marker entirely

---

### QG-2: No unresolved TODO markers for required fields

**Required fields that MUST have real values (no TODO allowed):**
- Project name (H1 heading)
- Installation command
- Test command (if `extracted.test_command` is non-null)

**Check:** Grep README.md for `<!-- TODO:` in the sections above.
**Fix:** If the field can now be derived from README_INDEX.extracted, fill it.
  Otherwise: log to open_questions, leave marker in place.

---

### QG-3: All code blocks specify a language

**Check:** Every triple-backtick opening has a language identifier.
**Pattern to flag:** ` ``` ` followed immediately by a newline (no language tag).
**Fix:** Infer language from context:
  - Shell commands → `bash`
  - JSON content → `json`
  - JavaScript → `js`
  - TypeScript → `ts`
  - Python → `python`
  - Plaintext / directory trees → (omit language tag — acceptable exception)

---

### QG-4: No broken badge URLs

**Check:** All badge URLs match pattern `https://img.shields.io/badge/...` or
  `https://github.com/*/actions/workflows/*/badge.svg`.
**Fix:** If a URL contains `{owner}`, `{repo}`, or other unfilled placeholders:
  - Comment out the badge with `<!--` and `-->`
  - Add TODO annotation

---

### QG-5: Project name is valid

**Check:** The H1 heading (`# ...`) does not contain:
  - Literal string "undefined", "null", "project-name"
  - Curly brace placeholders `{...}`
**Fix:** Use `extracted.project_name` from README_INDEX.
  If still null: prompt with TODO marker.

---

### QG-6: Local file links are verified

**Check:** Every Markdown link to a local file (not an http/https URL) references a
  file that actually exists in `project_root`.
**Verify:** For each link like `[LICENSE](LICENSE)` or `[CONTRIBUTING.md](CONTRIBUTING.md)`:
  - Check `README_INDEX.extracted.has_license_file` / `has_contributing_file`
**Fix:** If the file does not exist, remove the link and use plain text:
  `This project is licensed under the MIT License.` (no link)

---

### QG-7: Docker usage mentioned when Docker is detected

**Check:** If `README_INDEX.extracted.has_docker == true`:
  README.md contains at least one mention of "Docker" or "docker-compose".
**Fix:** Add a brief Docker usage note to the `usage` section:
  ```markdown
  Or run with Docker:
  ```bash
  docker-compose up
  ```
  ```

---

### QG-8: Minimum content threshold

**Check:** At least 6 of the 12 sections contain real content (not just a heading
  and a TODO placeholder).
**Fix:** If fewer than 6 sections have real content:
  - Log a WARNING to open_questions: "README lacks minimum content — only {N} sections populated"
  - Do NOT fabricate content; surface as open question

---

### QG-9: No empty sections

**Check:** No section heading is immediately followed by another section heading
  (i.e., no section has zero content).
**Fix:** If a section is empty AND its data is genuinely absent:
  Remove the section heading entirely rather than leaving it empty.
  Update `_progress.json` to reflect the section was removed.

---

## Auto-Fix Procedures

### Fix: Insert language tag into code block

```
LOAD README.md from disk
FIND triple-backtick blocks without language tags
FOR EACH found:
  DETERMINE language from surrounding context
  APPLY Edit: replace ``` (bare) with ```{language}
```

### Fix: Remove broken badge

```
LOAD README.md from disk
FIND badge lines containing unfilled `{placeholder}` tokens
FOR EACH found:
  APPLY Edit: wrap the line in HTML comment <!-- ... -->
  APPEND to open_questions: "Badge URL incomplete — {badge_line}"
```

### Fix: Remove empty section

```
LOAD README.md from disk
FIND section heading immediately followed by next heading (no content between)
FOR EACH found:
  APPLY Edit: remove the empty heading line
  LOG: "Removed empty section: {section_name}"
```

---

## Post-Gate: _progress.json Update

After all checks pass (or all fixable issues are fixed):

```json
{
  "skill": "generate-readme",
  "session_id": "{SESSION_ID}",
  "status": "COMPLETED",
  "started_at": "{started_at}",
  "completed_at": "<ISO timestamp>",
  "skeleton_written": true,
  "sections": {
    "project_overview": "complete",
    "badges": "complete",
    "tech_stack": "complete",
    "features": "complete",
    "prerequisites": "complete",
    "installation": "complete",
    "usage": "complete",
    "configuration": "complete",
    "testing": "complete",
    "project_structure": "complete",
    "contributing": "complete",
    "license": "complete"
  }
}
```

Sections that were removed (empty + no data) should be marked `"skipped"` instead of `"complete"`.
