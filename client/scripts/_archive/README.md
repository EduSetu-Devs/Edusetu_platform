# Archived codemods — do not run

These scripts produced the client corruption that Phase R recovered from.
They stripped whitespace out of class lists and JSX prose, deleted motion
utilities, stripped emoji, and rewrote copy. They are kept only as a record of
what was attempted; `git show wip-checkpoint` has the exact state they left the
tree in.

Do not run them. Use `node scripts/check-client-health.mjs` to verify the tree
and rewrite the token migration from scratch when it is next attempted.
