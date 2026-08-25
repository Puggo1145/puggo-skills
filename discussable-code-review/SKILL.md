---
name: discussable-code-review
description: Use when the user asks for a subagent-based review and repair loop for current uncommitted workspace changes.
---

# Discussable Code Review

Run a review loop where a subagent independently reviews the current uncommitted changes, and the main agent owns judgment, discussion, implementation, and final closure.

## Workflow

1. Start a new subagent and ask it to review the workspace's uncommitted changes.
2. Have the subagent report review findings back to the main agent.
3. The main agent evaluates every finding:
   - If the finding is reasonable, accept it.
   - If the finding is questionable or unclear, discuss it with the subagent until the conclusion is either accepted or rejected.
4. For every accepted finding, the main agent implements the review fix itself.
5. After the main agent finishes the fixes, ask the subagent to validate the result.
6. If validation passes, end the loop and report the outcome.
7. If validation fails, return to step 3 with the validation feedback.

## Rules

- Review only uncommitted workspace changes unless the user gives a different scope.
- The subagent reviews and validates; the main agent makes all code changes.
- Do not implement rejected findings.
- Do not end while accepted findings remain unfixed or validation feedback remains unresolved.
