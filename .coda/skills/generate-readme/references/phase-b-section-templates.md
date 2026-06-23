# Phase B — Section Templates Reference

## Context Contract

- **Inputs:** README_INDEX.extracted (fully populated), README.md skeleton on disk
- **Outputs:** README.md with all sections filled
- **Carries Forward:** README_INDEX.sections_completed
- **Flush After:** Each section Edit call
- **Dependency:** Requires Step 3 (skeleton) to complete first

---

## General Rules

1. Every command in a code block MUST be copied verbatim from README_INDEX.extracted.
2. Never invent a version number — use the value from the manifest or omit.
3. Use `<!-- TODO: {field} -->` only when data is genuinely absent.
4. Keep each section focused — no cross-section content duplication.
5. All code blocks must declare a language fence: ` ```bash `, ` ```json `, ` ```js `, etc.

---

## Section: project_overview

**Source:** `extracted.project_name`, `extracted.description`, `extracted.version`

```markdown
# {project_name}

{description}

> Version: {version}   (omit line if version is null)
```

Rules:
- If description is null or < 20 chars: write a generic placeholder with TODO marker
- Do NOT add marketing phrases ("powerful", "blazing fast", "seamlessly integrates")
- 2-4 sentences maximum

---

## Section: badges

**Source:** `extracted.project_name`, `extracted.version`, `extracted.license`, `extracted.ci_platform`, `extracted.manifest_type`

```markdown
![Version](https://img.shields.io/badge/version-{version}-blue?style={badge_style})
![License](https://img.shields.io/badge/license-{license}-green?style={badge_style})
![Node](https://img.shields.io/badge/node-%3E%3D{node_version}-brightgreen?style={badge_style})
```

Rules:
- Include a version badge only if `extracted.version` is non-null
- Include a license badge only if `extracted.license` is non-null
- Include a CI badge only if `extracted.ci_platform` is detected:
    GitHub Actions: `![CI](https://github.com/{owner}/{repo}/actions/workflows/{file}/badge.svg)`
    If owner/repo unknown: use a static badge placeholder with TODO
- Include a Node badge only for npm projects with `engines.node` in package.json
- Skip any badge whose data is missing rather than inventing values

---

## Section: tech_stack

**Source:** `extracted.framework`, `extracted.main_language`, `extracted.test_framework`, `extracted.dependencies`

```markdown
## Tech Stack

| Technology     | Version  | Purpose                        |
|----------------|----------|--------------------------------|
| {language}     | {version}| Primary programming language   |
| {framework}    | {version}| Application framework          |
| {test_fw}      | {version}| Testing framework              |
| ...            | ...      | ...                            |
```

Rules:
- Include only technologies with evidence in extracted data
- Pull version from extracted.dependencies or extracted.dev_dependencies
- If version is unknown: use `latest` or omit the column value (do NOT invent)
- Limit to 8 rows maximum; prioritize runtime dependencies over dev tools

---

## Section: features

**Source:** `extracted.dependencies`, `extracted.scripts`, framework/library → feature mapping (phase-a-codebase-analysis.md)

```markdown
## Features

- {feature_1}
- {feature_2}
- {feature_3}
...
```

Rules:
- Generate 4-8 bullet points
- Each bullet must trace to a detected dependency, script, or config file
- Use the framework → feature mapping table in phase-a-codebase-analysis.md
- Do NOT list features that have no evidence in the codebase
- Phrase as user-facing capabilities, not implementation details

---

## Section: prerequisites

**Source:** `extracted.manifest_type`, `extracted.main_language`, package.json `.engines`

```markdown
## Prerequisites

- **Node.js** >= {node_version} — [Download](https://nodejs.org/)
- **npm** / **pnpm** / **yarn** — comes with Node.js
```

Template by manifest_type:

| manifest_type | Prerequisites template                                    |
|---------------|-----------------------------------------------------------|
| npm           | Node.js >= {engines.node or "18"}, package manager       |
| python        | Python >= {python_requires or "3.9"}, pip or uv/poetry  |
| rust          | Rust >= {edition or "2021"}, Cargo                       |
| java          | JDK >= {java.version or "17"}, Maven or Gradle           |
| go            | Go >= {go directive in go.mod}                           |
| unknown       | List what you can infer; add TODO for the rest           |

Rules:
- Do NOT list prerequisites you cannot evidence from the manifest
- Include optional prerequisites (Docker) only if `has_docker == true`

---

## Section: installation

**Source:** `extracted.install_command`, `extracted.start_command`, git clone pattern

```markdown
## Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/{owner}/{repo}.git
   cd {project_name}
   ```

2. Install dependencies:
   ```bash
   {install_command}
   ```

3. Set up environment variables:
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your values (see [Configuration](#configuration)).
   (Omit step 3 if no .env.example detected)
```

Rules:
- Use actual `install_command` from extracted data
- Add `.env.example` copy step only if `.env.example` was detected
- If owner/repo cannot be determined: use `your-username/{project_name}` with a TODO marker
- Numbered steps, one code block per command group

---

## Section: usage

**Source:** `extracted.start_command`, `extracted.scripts`

```markdown
## Usage

Start the application:

```bash
{start_command}
```

{optional: brief description of what the application does when running}

Additional commands:

```bash
# {description of script}
{script_command}
```
```

Rules:
- Lead with the most important run command
- List up to 4 additional scripts from `extracted.scripts` (skip test commands — those go in Testing)
- Add a one-line description comment (`# ...`) above each script command
- If no start_command detected: add TODO placeholder

---

## Section: configuration

**Source:** `extracted.env_vars`, config files detected in scan

```markdown
## Configuration

Copy `.env.example` to `.env` and configure the following variables:

| Variable         | Required | Default   | Description              |
|------------------|----------|-----------|--------------------------|
| {VAR_NAME}       | Yes/No   | {default} | {description}            |
```

Rules:
- Show the table only if `extracted.env_vars` is non-empty
- `Required` column: "Yes" if no default value, "No" if default exists
- `Default` column: show the default value from `.env.example` or "—" if none
- `Description` column: use inline comment from `.env.example` or a generic description inferred from key name
- If no env vars detected: write `> No environment configuration required.`
- If other config files found (playwright.config.*, jest.config.*): add a subsection linking to them

---

## Section: testing

**Source:** `extracted.test_command`, `extracted.test_framework`

```markdown
## Testing

Run the test suite:

```bash
{test_command}
```

{optional: test framework name and brief note about test locations}
```

Rules:
- Use exact `test_command` from extracted data
- If multiple test scripts exist (unit, e2e, integration): show each in a subsection
- For Playwright: add `npx playwright show-report` as a follow-up command
- If no test_command detected: add TODO placeholder

---

## Section: project_structure

**Source:** directory tree scan (2 levels)

```markdown
## Project Structure

```
{project_name}/
├── src/              # Application source code
├── tests/            # Test files
├── .github/          # CI/CD workflows
├── package.json      # Project manifest and scripts
└── README.md         # This file
```
```

Rules:
- Show actual directory names from the scan (do NOT invent)
- Annotate each top-level entry with a one-line comment
- Show up to 12 entries maximum (top-level + one level down for src/tests)
- Omit: node_modules, .git, __pycache__, dist, build, .venv, coverage

---

## Section: contributing

**Source:** `extracted.has_contributing_file`

If `has_contributing_file == true`:

```markdown
## Contributing

Please read [CONTRIBUTING.md](CONTRIBUTING.md) for details on our code of conduct
and the process for submitting pull requests.
```

If `has_contributing_file == false`:

```markdown
## Contributing

1. Fork the repository
2. Create your feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request
```

---

## Section: license

**Source:** `extracted.license`, `extracted.has_license_file`

If `has_license_file == true`:

```markdown
## License

This project is licensed under the **{license}** License.
See the [LICENSE](LICENSE) file for details.
```

If `has_license_file == false` and `license` is non-null:

```markdown
## License

This project is licensed under the **{license}** License.
```

If both are null:

```markdown
## License

<!-- TODO: Add license information -->
```
