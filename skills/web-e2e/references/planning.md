# Plan from journeys down to edge cases

Start from the user's goal. Identify roles, entry points, visible state transitions, side effects, expected outcomes and the source of each business rule. Inspect existing automation before adding cases. Note conflicts between requirements and implementation. A behavior inferred only from the current UI is a hypothesis until confirmed.

For a new project, provide a short coverage map and only expand the requested wave. For an existing project, diff against the current cases by stable ID. Show additions, changed assertions, retired cases and omitted risks. Keep the accepted plan in versioned case files. Keep unexplored scenarios as a short backlog outside the executable cases directory.

| Wave | Scope | Booking example |
| --- | --- | --- |
| 1 | Critical end-to-end journeys and high-impact outcomes | Two tickets, apply a known coupon, compare quoted and confirmed totals |
| 2 | Variants of each feature | Change quantity or choose a different performance |
| 3 | Boundaries and error handling | Last ticket, expired coupon, failed submission |
| 4 | Risk-driven combinations or recovery | Session expiry during checkout, concurrent buyers |

Adapt the waves to the product. Order by user impact, change risk and existing coverage. Defer combinatorial arithmetic and API contracts to lower-level tests. Verify business logic through the UI, including cross-page invariants, permission effects, persistence after reload when applicable, and recovery. For visual requirements, inspect real screenshots in a consistent environment. Separate human or model judgments from automated assertions. Flag any unverified path, including multi-actor flows the current runner cannot execute.

For each proposed case show ID, wave, role, setup, short steps, expected visible outcome, risk and cleanup. Use dedicated fixtures or the project's existing test setup for seeds and cleanup. Isolate state across cases. A new browser context does not reset the backend. Skip risky cases if test resources are unavailable and give the reason.

Prefer durable outcomes such as a changed order total over a fleeting notification. If the notification itself is required, enable motion before the trigger and verify actual frames separately. DOM presence alone does not prove visibility or duration. Report insufficient evidence if it was missed. Never change application timeouts or add reading pauses to make a test appear successful.
