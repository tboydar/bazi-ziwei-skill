# ADR 0001: Extended chart modules

## Status

Accepted for the first local implementation.

## Context

The upstream skill currently combines BaZi, Ziwei, prompts, and an HTML renderer. Its input contract does not correctly implement lunar input or timezone behavior, and its chart JSON is consumed by downstream prompts. Adding Western astrology and Human Design by copying the entire calculator into a `zh-TW/` folder would create two algorithm trees and make upstream synchronization unsafe.

The requested MVP is:

- Western tropical Sun sign, element, and modality.
- Human Design raw chart data: type, strategy, authority, profile, definition, centers, gates, and channels.
- Traditional Chinese labels at the presentation boundary.
- No long-form gate interpretations, transit charts, houses, aspects, or health claims.

## Decision

1. Keep `calculator/yiqi-core/` as the existing BaZi/Ziwei implementation.
2. Add `calculator/astrology/` and `calculator/human-design/` as independent calculators.
3. Add a shared birth-input normalizer that converts lunar input to validated Gregorian local input before astronomical calculations.
4. Use `astronomy-engine` directly instead of adding the ESM-only `natalengine` runtime dependency to the existing CommonJS build.
5. Preserve the legacy `bazi,ziwei` default and expose the extended systems through an explicit `--systems` selector.
6. Keep machine identifiers stable and localize only display labels, prompts, and templates.
7. Return reproducible raw calculations; interpretation remains outside the calculation modules.

## Trade-offs

### Opt-in systems

This preserves existing sample JSON and downstream consumers, but users must request the extended systems explicitly. A later schema-major release can make all systems default after compatibility tests are established.

### Direct astronomy-engine dependency

This avoids a CommonJS/ESM migration and keeps the integration small. It means the project owns the Human Design gate/channel mapping and must maintain independent golden fixtures.

### Raw Human Design output

It reduces licensing and hallucination risk, but it does not provide a complete reader experience. Interpretive content can be added later as separately licensed, versioned locale data.

## Consequences

- Birth data must eventually support timezone and optional geographic coordinates.
- Exact algorithm provenance and test fixtures become release requirements.
- The existing upstream Yiqi license must be confirmed before public distribution.
