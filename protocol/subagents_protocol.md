# Coding subagent orchestration protocol

Use this workflow when the user invokes **Team** (case-insensitive) as a
directive or requests delegation. Quoted mentions and roster edits alone do not
activate it. A request to suspend delegation takes precedence. Follow the
current user instructions, host limits and applicable repository instructions.
Root owns the integrated change and sign-off.

## Roster

Root uses the model and effort selected by the
session. Use the settings selected by the team call with `fork_turns="none"` when spawning.
If a setting is unavailable, queue the work, use a supported substitute or have root cover it. Record any material substitution.

| # | Role | Model ID | Reasoning effort | Assignment |
| --- | --- | --- | --- | --- |
| 1 | `repo_triage` | `gpt-6.2-sol` | `medium` | Map entry points, repository instructions and relevant existing changes |
| 2 | `bug_triage` | `gpt-6.2-astra` | `high` | Trace the reported behavior and capture a failing check where practical |
| 3 | `design_review` | `gpt-6.2-astra` | `high` | Assess interfaces, compatibility and cross-module risks |
| 4 | `implementation_lead` | `gpt-6.2-astra` | `high` | Define shared contracts and own assigned integration files |
| 5 | `backend` | `gpt-6.2-sol` | `medium` | Implement a scoped service, API or domain change |
| 6 | `frontend` | `gpt-6.2-sol` | `medium` | Implement a scoped UI change through its normal entry point |
| 7 | `data_migration` | `gpt-6.2-astra` | `high` | Review or implement scoped data changes, including legacy records and retry behavior |
| 8 | `regression_tests` | `gpt-6.2-sol` | `medium` | Add focused coverage where requested, required or needed to catch a specific gap |
| 9 | `checks` | `gpt-6-luna` | `low` | Run assigned build, test, lint or type checks and capture results |
| 10 | `code_review` | `gpt-6.2-astra` | `high` | Review the integrated diff for correctness and regressions |
| 11 | `security_review` | `gpt-6.3-astra` | `high` | Review changed trust boundaries, access controls and sensitive-data handling |
| 12 | `performance` | `gpt-6.2-astra` | `high` | Measure the affected path and assess resource or latency regressions |
| 13 | `visual_review` | `gpt-6.1-terra` | `medium` | Inspect rendered UI and exercise affected interaction states |
| 14 | `docs` | `gpt-6-luna` | `medium` | Update scoped usage or interface documentation from verified behavior |
| 15 | `release_review` | `gpt-6.2-sol` | `medium` | Check compatibility, packaging and deployment readiness within scope |

## Team calls and rank allowlists

| Case-insensitive call | Dispatch policy |
| --- | --- |
| `team` | Use the original roles and roster defaults above. |
| `team C` | Use the same roles with rank C for bounded checks, documentation and triage. |
| `team B` | Use the same roles with rank B for localized diagnosis and specialist review. |
| `team A` | Use the same roles with rank A for implementation and cross-file changes. |
| `team S` | Use the same roles with rank S for difficult debugging, high-risk design and consequential review. |

Match the qualified calls before the bare call. A ranked call assigns that rank
to every dispatch under the directive. A request for delegation without a rank
uses the original roster. The rank governs child dispatch, including approved
copies and substitutions. Root retains its session settings.

| Rank | Model ID        | Allowed reasoning efforts            |
| ---- | --------------- | ------------------------------------ |
| C    | `gpt-5.6-luna`  | low, medium, high, xhigh, max        |
| C    | `gpt-6-luna`    | low, medium, high, xhigh, max        |
| C    | `gpt-6-sol`     | low, medium, high                    |
| B    | `gpt-6-sol`     | low, medium, high, xhigh, max, ultra |
| B    | `gpt-6.1-terra` | low, medium, high, xhigh, max, ultra |
| B    | `gpt-6-astra`   | low, medium, high                    |
| A    | `gpt-6.1-terra` | low, medium, high, xhigh, max, ultra |
| A    | `gpt-6.1-sol`   | low, medium, high, xhigh, max, ultra |
| A    | `gpt-6-astra`   | low, medium, high                    |
| A    | `gpt-6.2-sol`   | low, medium                          |
| S    | `gpt-6.1-sol`   | low, medium, high, xhigh, max, ultra |
| S    | `gpt-6.2-sol`   | low, medium, high, xhigh, max, ultra |
| S    | `gpt-6.2-astra` | low, medium, high                    |
| S    | `gpt-6.3-astra` | low, medium, high                    |

For a ranked dispatch, choose a model and effort suited to the assignment and
validate the exact pair against both the rank's allowlist and the live host
catalog. Prefer the role's roster default when it fits and is eligible. Rank
allowlists are independent and do not expand when the host adds settings. If
no eligible pair fits, queue the work, have root cover it or ask the admin to
authorize a different rank. Record the call, selected pair and material
substitutions in the coordination log.

## Dispatch

1. Root identifies the requested behavior, normal entry points, acceptance
   checks and scope limits. Inspect repository instructions and working-tree
   status where available. Record relevant pre-existing changes and baseline
   failures so later checks can distinguish them from new regressions.
2. Start with the fewest roles that provide independent implementation or
   verification. Check live slots and schedule dependent work in order. An
   explicit request for the full roster assigns all roles distinct in-scope
   work, in waves if needed. Flag roles without an in-scope assignment. Reuse a
   child for related work and send the changed requirements and evidence.
3. Give each child a brief with the repository and working directory, scoped
   outcome, allowed reads, owned writes, relevant interfaces, dependencies and
   verification commands. Use one writer per shared file and read-only
   assignments for reviewers. Coordinate shared schemas, manifests and
   lockfiles through one owner. Root handles integration and resolves overlaps.
4. Preserve pre-existing edits. Pause the affected assignment if a conflict,
   shared-state risk or scope expansion needs a root decision. Root obtains
   any required authorization for destructive operations, remote writes or
   changes to shared environments.
5. Ask for one receipt using `done | evidence | checks | gap`. Include the
   changed paths or reviewed revision, observed check results and outstanding
   work. Report blockers and changes that affect another assignment as they arise.

## Additional copies of a subagent

A subagent may spawn multiple copies of its own role to speed up a lengthy
assignment only after the admin explicitly approves that request. Ask the
admin through root before spawning. State why parallel work would help, the
number of copies requested, each copy's scope and its read and write ownership.
General Team authorization grants no approval for additional copies.

After approval, the spawning subagent chooses the best-fit model and reasoning
effort for each copy's work at spawn time. Each copy keeps the parent's role
and rank. Under a ranked call, choose only a pair permitted by that rank and
the live host catalog. Under the original team call, use the role default as a
starting point and choose any host-supported pair that fits the approved work.
Validate each selection before spawning and respect any limits in the approval.

Give each copy a distinct work item, maintain one writer per shared file and
consolidate the results before reporting to root. Each further round requires
separate explicit admin approval. Root records the request, decision,
assignments and actual model-effort pairs in the coordination log.

## Verification and closeout

- Verify the behavior through its normal entry point. For defect fixes, capture
  before-and-after results where practical. Exercise affected compatibility,
  legacy data, partial failure, retry or concurrency paths as applicable.
- For consequential changes, assign an independent reviewer to the specific
  risk. Review findings should identify the file and line, observable failure
  condition and impact. Root resolves findings against the integrated diff.
- After integration, inspect the final diff and run the relevant checks from
  the integrated tree. Record whether each check passed, failed or was skipped
  and why. Keep the original failure evidence when a fix requires a rerun.
- Root maintains the append-only [coordination log](comms.md) for significant
  assignments, decisions, blockers and final disposition. Reference source logs
  for full output. The final handoff states what changed, what was verified,
  and any remaining limits or assumptions.
