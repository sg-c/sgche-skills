# Executable YAML, schema 1

Keep one case per `.yaml` or `.yml` file directly in `.e2e/cases/`. Store the target names used by the cases in `.e2e/targets.yaml`. The runner checks the entire suite before execution. It rejects unknown fields, unknown names, duplicate keys, aliases, duplicate case IDs, invalid types, empty steps and missing assertions. Use synthetic values only. Local YAML, screenshots and error text can retain any values you type.

## Example

This example books two standard tickets at ¥180 each and applies a known ¥40 coupon. Adapt all labels, IDs and expectations to the app under test.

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

- Set `schema: 1`. Use positive integers for `revision` and `wave`, and supply a nonempty `title` and `steps`. Choose a stable `id` of up to 80 ASCII letters, digits, underscores or hyphens. Start it with a letter or digit. IDs must be unique regardless of case. If you omit `path`, the runner uses `/` on the selected local origin.
- Define each target with exactly one of `button`, `label`, `text`, `testId` or `css`. `button` matches the accessible name. `button`, `label` and `text` use exact matches. `testId` uses the `data-testid` attribute. Prefer semantic names and use narrow, stable selectors. Avoid position-based selectors. Keep implementation details in the target map.
- Give each step a short `name` that describes the action for the caption. Each step needs at least one `expect`. The runner performs optional `actions` in the order listed. Supported single-key actions are `click: target`, `check: target`, `uncheck: target`, `reload: true`, `fill: { target: name, value: "text" }`, `select: { target: name, value: "option-value" }` and `press: { target: name, key: Enter }`. The runner does not support arbitrary code or shell actions.
- Map each assertion target to a nonempty quoted string for visible text, `{ visible: true }`, `{ visible: false }`, `{ count: 2 }` or `{ value: "text" }` for an input. The runner normalizes whitespace in visible text checks. A hidden assertion can match an absent element. Count assertions count matching DOM nodes. Pair negative checks with a positive check that the page is ready. Never derive expected business values from a failing response.
- Use short Chinese step names for subtitles by default. Full observations appear in JSON. Set `motion: true` only when the transition matters. The runner limits frame sampling during that step and takes a final screenshot. Sampling cannot establish precise duration or guarantee capture of brief changes. It does not replace visual review.
- A case uses a single tab and a fresh browser context. Keep data preparation, teardown and coordination between actors in trusted project tooling. Record any unsupported checks as unverified. Do not substitute weaker assertions without saying so.
