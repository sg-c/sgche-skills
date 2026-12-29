# Project code style

Read the module, its callers, and related tests before editing. Check affected call paths for a local change. When refactoring a whole module or workflow, review the whole scope, including branches you leave untouched. Record issues outside that scope separately. Follow the project's formatting and import order conventions and tool configuration.

## Interfaces and state

- Reject unsupported input combinations at the entry point before writing data or sending requests. An interval requires `start <= end`.
- Annotate parameter and return types for public and cross-module interfaces. Use named fields for values with different roles, such as `page.items` and `page.next_token`. You can unpack short tuples when their meaning is clear.
- Add docstrings to public and cross-module interfaces and functions with unclear behavior. Describe side effects, returns, and expected exceptions where needed, including whether a read updates the cache.
- Use status codes, enums, or booleans for eligibility, counts, and transitions. Trace each state through its creation, updates, and reads. Generate labels for display. Comparing against the output of `labels["expired"]` still makes decisions depend on the wording.
- When a change affects state decisions, rename a label in a test and verify that the affected operations produce the same results. For example, change `"Expired"` to `"Out of date"` and check that `state == "expired"` selects the same records.

## Exceptions, resources, and concurrency

- Keep `try` blocks narrow and catch exceptions you can handle. When several paths need the same failure category, classify the failure once and share the result. Use broad handlers for defined cleanup or failure isolation, such as rolling back and re-raising.
- Have the resource owner release it. Use `with` when the resource supports a context manager and `try/finally` when managing it manually.
- When coalescing duplicate requests, look up and register the shared task under the same lock. Check validity when needed before publishing. The initiator publishes the result or exception and unregisters the task. Waiters wait outside the lock.
- Defer log formatting. Pass the template and arguments separately, as in `logger.debug("Read %s rows", count)`.

## Functions and comments

- Organize functions by responsibility. As a function approaches 40 lines, look for independent steps to extract. Use loops when nested comprehensions are hard to read.
- Python evaluates defaults at definition time. Calls that omit an argument share its default object. Avoid list, dict, and set defaults. For a fresh list, use `items=None` and assign `items = []` if `items is None`.
- Explain why in comments, such as why a callback must run outside the lock.

Run the project's formatters, static checks, and tests after editing.
