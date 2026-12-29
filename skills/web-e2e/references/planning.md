# Plan journeys and edge cases

Start with the user's goal. Identify roles, entry points, visible state transitions, side effects and expected outcomes. Record the source of each business rule. Inspect existing automation before adding cases. Note conflicts between requirements and implementation. Treat behavior inferred from the UI alone as a hypothesis until you confirm it.

For a new project, summarize coverage and detail only the requested wave. For an existing project, compare proposed cases with current cases by stable ID. Show additions, changed assertions, retired cases and omitted risks. Keep the accepted plan in versioned case files. List unexplored scenarios in a short backlog outside the executable cases directory.

| Wave | Scope | Booking example |
| --- | --- | --- |
| 1 | Critical end-to-end journeys and high-impact outcomes | Two tickets, apply a known coupon, compare quoted and confirmed totals |
| 2 | Variants of each feature | Change quantity or choose a different performance |
| 3 | Boundaries and error handling | Last ticket, expired coupon, failed submission |
| 4 | Risk-driven combinations or recovery | Session expiry during checkout, concurrent buyers |

Adapt the waves to the product. Order them by user impact, change risk and existing coverage. Leave combinatorial arithmetic and API contracts to lower-level tests. Verify business logic through the UI. Check cross-page invariants, permission effects, persistence after reload when applicable, and recovery. For visual requirements, inspect real screenshots in a consistent environment. Separate human or model judgments from automated assertions. Flag any unverified path, including multi-actor flows the runner cannot execute.

For each proposed case, show its ID, wave, role, setup, short steps, expected visible outcome, risk and cleanup. Use dedicated fixtures or the project's existing test setup to seed data and clean up. Isolate state across cases. A new browser context does not reset the backend. Skip risky cases if test resources are unavailable and explain why.

Prefer durable outcomes such as a changed order total over a brief notification. If the requirements specify the notification itself, enable motion before the trigger and inspect the captured frames separately. DOM presence alone does not prove visibility or duration. If the recording misses the notification, report insufficient evidence. Never change application timeouts or add reading pauses to make a test appear successful.
