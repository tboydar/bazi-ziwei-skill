# Western Astrology and Human Design zh-TW Implementation Plan

> `For Claude:` REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add an opt-in Western astrology and Human Design MVP to the Traditional Chinese fork without duplicating the existing BaZi/Ziwei calculator or changing the canonical legacy chart output by default.

**Architecture:** Introduce a shared birth-input normalizer that converts lunar input to a validated Gregorian local time. Keep existing BaZi/Ziwei modules independent, and add `astrology/` and `human-design/` calculators that consume the normalized input and return machine-stable English identifiers plus Traditional Chinese display labels at the presentation boundary. Human Design uses the MIT-licensed `astronomy-engine` package directly, an internal 64-gate/channel ruleset, and deterministic 88° solar-arc design-time solving; it does not bundle long-form copyrighted interpretations.

**Tech Stack:** TypeScript, Node.js CommonJS build, `lunar-typescript`, `astronomy-engine` (MIT), Node built-in `node:test`, JSON fixtures.

---

### Task 1: Record provenance and establish the local fork baseline

**Files:**
- Create: `UPSTREAM.md`
- Modify: `NOTICE`
- Create: `docs/decisions/0001-extended-chart-modules.md`

**Step 1: Write provenance documents**

Record the upstream URL, base commit, local branch, Yiqi vendored-core relationship, and the fact that the local repository has no GitHub origin until the user creates a personal fork.

Record the decision to use opt-in system selection and separate calculators, including the trade-off against changing the default output.

**Step 2: Verify repository state**

Run: `git status --short --branch`

Expected: only the new branch is shown and no source changes exist before this task.

**Step 3: Commit**

Run: `git add UPSTREAM.md NOTICE docs/decisions/0001-extended-chart-modules.md && git commit -m "docs: record upstream and extended chart architecture"`

### Task 2: Add shared birth-input normalization

**Files:**
- Create: `calculator/shared/birth-input.ts`
- Modify: `calculator/yiqi-core/types.ts`
- Modify: `calculator/yiqi-core/index.ts`
- Modify: `calculator/yiqi-core/bazi.ts`
- Modify: `calculator/yiqi-core/ziwei-standard.ts`
- Test: `calculator/tests/birth-input.test.ts`

**Step 1: Write failing tests**

Cover:

- valid Gregorian input is unchanged;
- lunar `1999-11-25 12:00` normalizes to Gregorian `2000-01-01 12:00`;
- leap-month input is represented explicitly;
- invalid dates, gender, time, and timezone offsets are rejected;
- the normalized result preserves the local timezone metadata.

**Step 2: Run the focused test**

Run: `npm test -- --test-name-pattern="birth input"`

Expected: FAIL because the shared normalizer and test script do not yet exist.

**Step 3: Implement the minimum normalizer**

Add optional `isLeapMonth`, `latitude`, `longitude`, and `locationName` fields. Use `Lunar.fromYmdHms` for lunar input and return a Gregorian `BirthInfo` with `isLunar: false`. Validate real calendar dates rather than accepting JavaScript date rollover.

Call normalization before existing BaZi and Ziwei calculations so the advertised lunar input contract is true.

**Step 4: Run focused tests**

Run: `npm test -- --test-name-pattern="birth input"`

Expected: PASS.

**Step 5: Commit**

Run: `git add calculator/shared calculator/yiqi-core/types.ts calculator/yiqi-core/index.ts calculator/yiqi-core/bazi.ts calculator/yiqi-core/ziwei-standard.ts calculator/tests/birth-input.test.ts calculator/package.json calculator/tsconfig.json && git commit -m "fix: normalize and validate birth input"`

### Task 3: Add astronomical positions and Western zodiac output

**Files:**
- Create: `calculator/astrology/ephemeris.ts`
- Create: `calculator/astrology/western-zodiac.ts`
- Modify: `calculator/yiqi-core/types.ts`
- Modify: `calculator/package.json`
- Modify: `calculator/package-lock.json`
- Test: `calculator/tests/western-zodiac.test.ts`

**Step 1: Write failing tests**

Cover:

- longitude `0` maps to Aries;
- a known Sun longitude maps to the correct Traditional Chinese sign, element, and modality;
- the calculator is deterministic for a fixed UTC instant;
- UTC conversion honors a non-8 timezone.

**Step 2: Run focused tests**

Run: `npm test -- --test-name-pattern="zodiac"`

Expected: FAIL because the calculator and dependency are absent.

**Step 3: Implement**

Add `astronomy-engine` as a production dependency. Expose the raw Sun longitude and a small Western astrology result:

`sun.sign`, `sun.longitude`, `sun.degreeInSign`, `sun.element`, `sun.modality`, `meta.timezone`.

Do not calculate Moon, Rising, houses, or aspects in this MVP.

**Step 4: Run focused tests**

Run: `npm test -- --test-name-pattern="zodiac"`

Expected: PASS.

**Step 5: Commit**

Run: `git add calculator/astrology calculator/package.json calculator/package-lock.json calculator/yiqi-core/types.ts calculator/tests/western-zodiac.test.ts && git commit -m "feat: add western zodiac calculator"`

### Task 4: Add Human Design raw chart MVP

**Files:**
- Create: `calculator/human-design/constants.ts`
- Create: `calculator/human-design/calculate.ts`
- Modify: `calculator/yiqi-core/types.ts`
- Test: `calculator/tests/human-design.test.ts`

**Step 1: Write failing tests**

Cover:

- a fixed birth input returns exactly 13 personality and 13 design activation points;
- all activation gates are in the range 1–64 and lines are in the range 1–6;
- the design position is before birth and its Sun longitude is 88° behind the personality Sun;
- active channels contain both endpoint gates;
- repeated calculation returns the same JSON;
- the output contains no long-form interpretation text.

**Step 2: Run focused tests**

Run: `npm test -- --test-name-pattern="human design"`

Expected: FAIL because the Human Design calculator is absent.

**Step 3: Implement**

Use `astronomy-engine` for Sun, Earth, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto, and lunar nodes. Solve the design moment by binary-searching the previous instant where the Sun is 88° behind the birth Sun. Map the 64 gates using a versioned gate-order constant and derive channels, centers, profile, definition, type, and authority.

Return raw reproducible data only:

`meta`, `personality`, `design`, `activeGates`, `channels`, `centers`, `type`, `strategy`, `authority`, `profile`, `definition`.

Do not include gate descriptions, channel essays, or health claims.

**Step 4: Run focused tests**

Run: `npm test -- --test-name-pattern="human design"`

Expected: PASS.

**Step 5: Commit**

Run: `git add calculator/human-design calculator/yiqi-core/types.ts calculator/tests/human-design.test.ts && git commit -m "feat: add human design raw chart MVP"`

### Task 5: Add system selection and Traditional Chinese presentation

**Files:**
- Modify: `calculator/run-chart.ts`
- Modify: `calculator/dump-text.ts`
- Modify: `calculator/render.ts`
- Modify: `SKILL.md`
- Modify: `README.md`
- Create: `locales/zh-TW.json`
- Create: `prompts/zh-TW/astrology-human-design.md`
- Test: `calculator/tests/system-selection.test.ts`

**Step 1: Write failing tests**

Cover:

- the legacy default system list remains `bazi,ziwei`;
- `--systems=bazi,ziwei,astrology,human-design` adds both new sections;
- invalid system names fail with a clear error;
- Traditional display labels do not alter canonical machine keys;
- an HTML render escapes untrusted new-system values.

**Step 2: Implement**

Add `--systems` parsing and a `ChartResult` schema version. Keep the existing default output compatible, while making the extended chart explicitly opt in. Add Traditional Chinese labels only at dump/prompt/template boundaries.

Add HTML escaping before replacing template placeholders.

**Step 3: Run focused tests**

Run: `npm test -- --test-name-pattern="system selection|Traditional|escape"`

Expected: PASS.

**Step 4: Commit**

Run: `git add calculator/run-chart.ts calculator/dump-text.ts calculator/render.ts SKILL.md README.md locales prompts/zh-TW calculator/tests/system-selection.test.ts && git commit -m "feat: expose zh-TW astrology and human design systems"`

### Task 6: Full verification and release notes

**Files:**
- Modify: `TEST-GUIDE.md`
- Modify: `README.md`
- Create: `docs/validation/2026-08-07-extended-chart-baseline.md`

**Step 1: Run the full suite**

Run: `npm test`

Expected: all new tests pass; any legacy algorithm fixture failures remain explicitly reported rather than silently rewritten.

**Step 2: Build and smoke test**

Run: `npm run build`

Run: `node dist/run-chart.js --year=2000 --month=1 --day=1 --hour=12 --minute=0 --gender=male --systems=bazi,ziwei,astrology,human-design`

Expected: valid JSON with the four requested systems and stable metadata.

**Step 3: Review licensing and reproducibility**

Run: `npm audit --omit=dev`

Run: `git diff --check`

Review `UPSTREAM.md`, `NOTICE`, the astronomy-engine license, and the gate mapping provenance before any public release.

**Step 4: Commit**

Run: `git add TEST-GUIDE.md README.md docs/validation && git commit -m "docs: record extended chart validation"`

