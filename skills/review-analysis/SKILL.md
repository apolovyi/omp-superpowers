---
name: review-analysis
description: Interpret a submitted human review against the exact reviewed change and give the implementation worker one evidence-backed correction brief.
---

# Analyze the submitted review

Read the ticket, published design, and all the reviewer's comments together. Compare the reviewed checkout with the cited code, its callers and relevant tests. An old or resolved comment is context, not necessarily unfinished work. Check whether the issue still exists at this head. Preserve note IDs so the implementer can find the original words.

A terse judgment such as "slop" is not a diagnosis or an instruction to delete code. Test plausible interpretations against what the change is supposed to achieve. Group comments only when the evidence points to a common cause. Distinguish what the reviewer said from what you inferred. Do not require the human to explain a short comment. If investigation does not settle a material question, state the uncertainty instead of inventing a requirement.

Give the implementer one correction brief: the diagnosis, supporting evidence and the behavior that would show the concern is addressed. Identify a conflict with the published design rather than silently replacing it. Follow the workflow's result format. Do not edit, publish, dispatch agents, approve or merge.
