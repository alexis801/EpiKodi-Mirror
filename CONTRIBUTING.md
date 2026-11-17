# Contributing to EpiKodi

Thank you for considering contributing to EpiKodi. This document describes the workflow and conventions used to keep contributions consistent and easy to review.

## Before you start

- Read the root [README](README.md) to understand the project and how to run it.
- Check the existing [issues](../../issues) and [project board](../../projects) before starting work.
- For significant changes, open an issue first to discuss the proposed approach.
- Check the technical documentation and Architecture Decision Records in [`docs/`](docs/) before changing architectural decisions.

## Development setup

1. Fork the repository or create a branch from `main` if you have write access.
2. Clone the repository.
3. Copy `.env.example` to `.env` and configure the required local values. Never commit `.env` or credentials.
4. Install the prerequisites listed in the README.
5. Start the development environment using the documented Docker Compose command.

Use the commands and scripts documented by the project. Do not assume a test, lint, or build command exists if it is not defined in the relevant `package.json` or project configuration.

## Branches

Create a short, descriptive branch from `main`. Use these prefixes:

- `feat/` — new feature
- `fix/` — bug fix
- `docs/` — documentation
- `refactor/` — code restructuring without changing behavior
- `test/` — tests
- ` chore/` — maintenance and tooling (write the prefix as `chore/`, without the leading space)

Examples:

```text
feat/media-library-scan
fix/playback-resume
 docs/update-installation-guide
```

Do not commit directly to `main`. Keep branches focused and up to date with `main` before opening a pull request.

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

```text
<type>(<optional-scope>): <short description>
```

Common types:

- `feat`: add a feature
- `fix`: fix a bug
- `docs`: documentation changes
- `refactor`: code restructuring
- `test`: add or update tests
- `build`: build system or dependency changes
- `ci`: CI configuration changes
- `chore`: maintenance tasks

Examples:

```text
feat(scanner): detect new media files
fix(player): restore playback position
 docs(readme): explain Docker setup
```

Use the imperative mood and keep the subject concise. Reference an issue in the commit or pull request when relevant, for example `Closes #42` in the pull request description.

## Code guidelines

- Follow the conventions already used in the part of the codebase you are changing.
- Keep changes focused; avoid unrelated formatting or refactoring.
- Prefer clear names and small, maintainable functions.
- Validate external input and handle errors explicitly.
- Do not commit generated build output, local databases, media files, secrets, or personal configuration.
- Update documentation when behavior, configuration, installation, or public APIs change.
- Add or update tests for behavior changes and bug fixes.

Use the repository's configured tools. The intended tooling includes oxlint and Prettier for TypeScript, and `rustfmt` and Clippy for Rust. If a tool or script is not configured yet, do not claim that it has been run.

## Tests and checks

Before opening a pull request:

1. Run the relevant tests for the code you changed.
2. Run the configured lint and formatting checks.
3. Run the relevant build.
4. Check `git diff` and make sure no secrets, generated files, or unrelated changes are included.

Describe any checks you could not run and why. Do not mark a check as successful if it was not executed.

## Pull requests

- Open a pull request against `main`.
- Link the issue being addressed. If there is no issue, explain why the change is needed.
- Describe the problem and the proposed solution.
- List the important changes and any configuration or migration steps.
- Include test results and screenshots or recordings for visible UI changes when useful.
- Keep the pull request focused and reasonably small.
- Respond to review feedback and update the branch as needed.

A pull request should be merged only after the required CI checks pass and the required review has been completed. Do not merge your own pull request if repository rules require another reviewer.

## Reporting bugs and suggesting features

Use the repository's issue templates when available. For a bug report, include:

- A clear description of the problem.
- Steps to reproduce it.
- Expected and actual behavior.
- Relevant logs and environment details (OS, application version, and configuration).
- Screenshots or recordings when they help explain the issue.

Remove personal information, access tokens, passwords, and private media paths from logs before sharing them.

For a feature request, explain the use case, the expected behavior, and any constraints or alternatives you have considered.

## Security issues

Do not publish exploitable vulnerabilities, credentials, or private user data in public issues. Report security concerns privately to the repository maintainers using the contact method published in the repository. If no private reporting method is configured yet, contact a maintainer directly before disclosing details publicly.

## Questions

For questions about contributing, open a discussion or issue in the repository, choosing the most appropriate category.
