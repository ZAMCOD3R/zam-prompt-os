# Generate

Compose from the deliverable, relevant supplied context and constraints. Include an anchor when the user supplies one; do not pretend to have read it. Include only the necessary workflow and acceptance signal.

For straightforward requests, a few sentences may suffice. For complex work, use compact sections for objective, inputs, constraints and acceptance. Planning is useful when scope or irreversible effects need agreement; do not impose approval gates on simple authorized tasks.

Use supplied tests or other observable checks where available. Otherwise name manual review of the deliverable against the requirements. If the downstream task requires external actions, preserve the user's actual authorization boundary; prompt generation itself never performs those actions.

Return one copyable prompt and, when useful, a short note on an assumption or verification limit. Follow requests such as “prompt only.” Unsupported exact facts should become inputs/placeholders or explicit unknowns, not invented content.
