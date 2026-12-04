# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the
project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.3.0] - 2026-12-04

### Security
- **Client migration:** API tokens must be sent in the `Authorization: Bearer` or `X-Flowpilot-Token` header. Tokens in `?token=` are no longer accepted because URLs can appear in logs and browser history. The bundled dashboard includes the header on live event requests automatically.

### Fixed
- Cancel pending dashboard redraws when moving between pages so starting a workflow does not send the user back from the run console.

### Improved
- Improved dashboard navigation, responsive layouts and keyboard accessibility, and clarified the configuration checks in `flowpilot doctor`.

## [0.2.0] - 2026-11-26

### Added
- `flowpilot doctor [--json]` command and `flowpilot.doctor.run_doctor` to audit `flowpilot.yaml`, workflow YAML syntax & steps, referenced `env.*` variables against `.env`/environment, and public-bind/`allow_shell` security posture.
- Standalone test coverage in `tests/test_doctor.py`.

## [0.1.1] - 2026-10-31

### Changed
- Raised the minimum versions of two runtime dependencies so a fresh install no longer resolves to older releases: `PyYAML>=6.0.3` and `feedparser>=6.0.14`.
- Raised the minimum versions of the development tools (`pytest-asyncio>=1.4.0`, `pytest-cov>=7.1.0`, `respx>=0.23.1`); the test suite passes with them.
- Project site: theme follows the system (auto/light/dark), warmer palette, accessibility fixes.

No change to the engine, triggers or steps.

## [0.1.0] - 2026-10-08

First public release.

### Added

- **Engine**: asyncio workflow engine with sequential steps, per-step and per-workflow
  timeouts, retries with exponential backoff, `if` conditions, `for_each` loops,
  `continue_on_error`, `on_failure` handlers, per-workflow concurrency limits and
  persistent per-workflow `state`.
- **Triggers**: `cron` (with time zones), `interval`, `webhook` (shared secret or GitHub
  `X-Hub-Signature-256`), `file` (polling watcher), `feed` (RSS/Atom, one run per new
  entry) and `manual`.
- **Steps**: `http`, `telegram` (messages, long-message splitting, documents, photos,
  any Bot API method, custom API base), `email` (SMTP), `transform` (Jinja2 / JMESPath),
  `condition`, `branch`, `delay`, `log`, `python`, `shell` (opt-in), `file.write`,
  `file.read`, `sqlite`, `state`, `archive` (tar.gz/zip with retention).
- **Templates**: sandboxed Jinja2 with native-value rendering and filters including
  `jmespath`, `number`, `tojson`, `md_escape`, `jalali` (Persian calendar) and `fa_digits`.
- **Workflows in YAML or Python** (`flowpilot.define`), with static validation of step
  types and parameters.
- **Plugins**: `@step` decorator, `plugins:` setting and the `flowpilot.steps` entry point group.
- **Server**: FastAPI REST API, webhooks, Server-Sent Events, optional bearer-token auth,
  OpenAPI docs at `/api/docs`.
- **Dashboard**: dependency-free web UI with live run logs, run history, enable/disable,
  manual runs, workflow definitions and state; follows the system dark/light theme.
- **CLI**: `init`, `validate`, `list`, `run`, `serve`, `logs` (with `--follow`), `steps`.
- SQLite persistence (WAL) with automatic history pruning and crash recovery.
- Example workflows, Dockerfile, docker-compose, CI on Python 3.10–3.12.

[Unreleased]: https://github.com/mrzroot/flowpilot/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/mrzroot/flowpilot/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/mrzroot/flowpilot/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/mrzroot/flowpilot/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/mrzroot/flowpilot/releases/tag/v0.1.0
