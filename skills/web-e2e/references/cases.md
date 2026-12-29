# Executable YAML, schema 1

Keep one case per file in `.e2e/cases/` (flat directory, `.yaml` or `.yml`). Store names referenced by the cases in `.e2e/targets.yaml`. The runner checks the entire suite before execution. It rejects unknown fields, unknown names, duplicate keys, aliases, duplicate case IDs, invalid types, empty steps and missing assertions. Use synthetic values only. YAML, screenshots and error text are persisted locally, including any values you type.

## Example

For a booking app with two standard tickets at ¥180 and a known ¥40 coupon, adapt all labels, IDs and expectations to the actual app.

```yaml
# .e2e/targets.yaml
增加: { button: 增加 }
优惠码: { label: 优惠码 }
使用: { button: 使用 }
应付金额: { testId: payable }
核对订单: { button: 核对订单 }
确认金额: { css: "#pay" }
确认预订: { button: 确认预订 }
订单金额: { testId: final-total }
```

```yaml
# .e2e/cases/T002.yaml
schema: 1
id: T002
revision: 1
wave: 1
title: 双人订票后，订单金额与优惠后的应付金额一致
path: /booking
steps:
  - name: 增加一张票，核对两张票的总价
    actions:
      - click: 增加
    expect:
      应付金额: "¥360"
  - name: 输入优惠码并使用
    actions:
      - fill: { target: 优惠码, value: SAVE40 }
      - click: 使用
    expect:
      应付金额: "¥320"
  - name: 展开订单并核对金额
    motion: true
    actions:
      - click: 核对订单
    expect:
      确认金额: "¥320"
  - name: 确认预订后复核最终金额
    actions:
      - click: 确认预订
    expect:
      订单金额: "¥320"
```

## Contract

- `schema: 1`, positive integer `revision` and `wave`, nonempty `title` and `steps` are required. Choose a stable `id` of up to 80 ASCII letters, digits, underscores or hyphens, starting with a letter or digit. IDs are unique ignoring case. Optional `path` defaults to `/` on the selected local origin.
- One target uses exactly one of `button` (accessible name), `label`, `text` (all exact), `testId` (data-testid), or `css`. Prefer semantic names. Use narrow, stable selectors. Avoid positions. Keep implementation details in the target map.
- Every step needs a concise action-oriented `name` for captions and at least one `expect`. Optional `actions` execute in order. Supported single-key actions are `click: target`, `check: target`, `uncheck: target`, `reload: true`, `fill: { target: name, value: "text" }`, `select: { target: name, value: "option-value" }` and `press: { target: name, key: Enter }`. No arbitrary code or shell actions.
- Map each assertion target to a nonempty quoted string for visible text (normalized whitespace), `{ visible: true }`, `{ visible: false }`, `{ count: 2 }` or `{ value: "text" }` for an input. A hidden assertion can match an absent element. Count checks matching DOM nodes. Pair negative checks with a positive page-ready check. Never derive expected business values from a failing response.
- Use short Chinese names for concise subtitles by default. Full observations appear in JSON. Use `motion: true` only when the transition matters. This enables bounded frame sampling during that step plus a final screenshot. It cannot establish precise duration, guarantee capture of brief changes, or replace a visual review.
- A case uses a single tab and a fresh browser context. Keep data preparation, teardown and multi-actor orchestration in trusted project tooling. Record any unsupported checks as unverified. Do not silently translate them to weaker assertions.
