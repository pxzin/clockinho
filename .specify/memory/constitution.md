<!--
Sync Impact Report
==================
Version change: N/A → 1.0.0 (initial ratification)
Added sections:
  - Code Quality (Principle I)
  - Testing Standards (Principle II)
  - User Experience Consistency (Principle III)
  - Performance Requirements (Principle IV)
  - Quality Gates (Section 2)
  - Development Workflow (Section 3)
  - Governance
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ (no changes needed - generic)
  - .specify/templates/spec-template.md ✅ (no changes needed - generic)
  - .specify/templates/tasks-template.md ✅ (no changes needed - generic)
Follow-up TODOs: None
-->

# Clockinho Constitution

## Core Principles

### I. Code Quality

All code MUST adhere to consistent formatting and linting rules enforced by automated tooling.
Functions and modules MUST have single responsibilities and clear interfaces.
Code MUST be self-documenting through meaningful names; comments explain "why", not "what".
Dead code, unused imports, and TODO comments without issue references MUST be removed before merge.

**Rationale**: Maintainable code reduces long-term cost and enables confident refactoring.

### II. Testing Standards

Unit tests MUST accompany all business logic with minimum 80% coverage on critical paths.
Integration tests MUST validate external dependencies and cross-module interactions.
Tests MUST be deterministic—no flaky tests allowed in the main branch.
Test names MUST describe the scenario and expected outcome (given/when/then or similar).

**Rationale**: Comprehensive testing enables safe iteration and catches regressions early.

### III. User Experience Consistency

UI components MUST follow established design system patterns and spacing rules.
User-facing text MUST be consistent in tone, terminology, and formatting across all screens.
Loading states, error states, and empty states MUST be explicitly handled in every view.
Accessibility standards (WCAG 2.1 AA minimum) MUST be met for all interactive elements.

**Rationale**: Consistent UX builds user trust and reduces cognitive load.

### IV. Performance Requirements

Initial page load MUST complete within 3 seconds on standard connections.
Interactive responses MUST occur within 100ms for user-initiated actions.
Memory usage MUST remain stable under sustained operation (no memory leaks).
Database queries MUST be optimized with proper indexing; N+1 queries are prohibited.

**Rationale**: Performance directly impacts user satisfaction and system scalability.

## Quality Gates

All pull requests MUST pass:
- Automated linting and formatting checks
- Full test suite with no failures
- Code coverage thresholds (80% minimum on changed files)
- Build verification (no warnings treated as errors)
- Performance benchmarks for critical paths (when applicable)

Merges to main branch require at least one approving review from a code owner.

## Development Workflow

1. **Branch**: Create feature branch from main with descriptive name
2. **Implement**: Write tests first, then implementation (TDD encouraged)
3. **Verify**: Run full test suite and linting locally before push
4. **Review**: Open PR with clear description of changes and testing done
5. **Merge**: Squash merge after approval and passing CI

Hotfixes follow expedited review but still require passing quality gates.

## Governance

This constitution supersedes conflicting practices in the codebase.
Amendments require:
- Documented rationale for the change
- Team discussion and consensus
- Updated version number following semantic versioning

Compliance is verified during code review. Deviations require explicit justification in PR description.

**Version**: 1.0.0 | **Ratified**: 2025-11-21 | **Last Amended**: 2025-11-21
