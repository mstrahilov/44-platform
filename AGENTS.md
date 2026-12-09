# 44OS repository workflow

Read these shared documents before changing product behavior:

1. [44OS SYSTEM](Other/44OS_SYSTEM.md) — product foundation, repository
   responsibilities, engineering workflow, data/security, and release rules.
2. [44OS MILESTONES](Other/44OS_MILESTONES.md) — active tasks, acceptance
   evidence, release gates, and dated research.
3. [44OS CHANGE LOG](Other/44OS_CHANGE_LOG.md) — significant completed work
   with verification and release status.

The platform repository owns web/desktop presentation, Supabase, authorization,
and public server contracts. SwiftUI and Apple artifacts belong in the
separate `/Users/miro/Developer/44OS-iOS` repository. Follow its local
`AGENTS.md` when editing native files.

Inspect both repositories and preserve unrelated local changes. Use
`apply_patch` for edits. Run checks appropriate to the change: relevant lint,
strict typecheck, build, affected contract/security checks, and focused browser
verification for product changes. Documentation-only changes need reference
checks, affected documentation-reading checks, and `git diff --check`.
Application CSS changes require regenerating the surface stylesheet before
browser verification.

Update Milestones as tasks progress; check off work only with acceptance
evidence. Add completed significant changes to Change Log. Update System when
lasting contracts change. Keep research below the active tasks in Milestones;
do not create competing foundation, plan, audit, or handoff documents.

Merge, production deployment, production data changes, and Apple submission/
release require an explicit owner decision. Record exact source/build and
release outcomes. Web and iOS releases have independent owner approvals;
consult the current Milestones gate rather than historical research.
