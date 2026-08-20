# PhysioAI Bottle Grab — Baseline #4

Frozen experimental JavaScript export of the **Bottle Grab Rule-Wrap Hybrid V1**:

```text
version: 1.9.0-dev-calibration-3-rule-wrap-hybrid-1
baseline: #4
exercise: bottle_grab
profile: pose_plus_hand
```

This is a deterministic rule wrapper, **not a trained neural-network weights
file**. It preserves a parent Calibration 3 shoulder candidate and admits a
view-aware finger cue only when independent evidence is sufficiently visible,
corroborated, and persistent.

## Status and claim boundary

This package is a development/research handoff. It is not validated,
patient-facing approved, a correctness/pass-fail classifier, a bottle-contact
detector, or a clinical decision system. The exported policy keeps those claims
disabled. Baseline #3 and the original source remain outside this repository and
were not modified by this export.

## Contents

- `src/bottle_grab_rule_wrap_hybrid_v1.mjs` — frozen Baseline #4 evaluator.
- `src/bottle_grab_normal_manifold_comment_rules_v1_6.mjs` — cue catalog dependency.
- `contracts/bottle_grab_rule_wrap_hybrid_v1.contract.json` — input/claim contract.
- `config/bottle_grab_rule_wrap_hybrid_v1.policy.json` — frozen thresholds and view policy.
- `test/bottle_grab_rule_wrap_hybrid_v1.test.mjs` — focused regression tests.
- `examples/evaluate.mjs` — minimal integration example.
- `INTEGRATION_STATUS.md` — explicit ready-to-integrate versus ready-to-run boundary.
- `CHECKSUMS.sha256` — export integrity anchors.

## Integration seam

The evaluator consumes two already-derived inputs from the host application:

1. `calibrationDecision`: the output of the host's exact Calibration 3 parent
   engine (or an equivalent version-compatible parent decision).
2. `ruleEvidence`: a validated `physioai.bottle_grab.rule_wrap_evidence.v1`
   object derived from the current Pose+Hand frame window.

```js
import {
  evaluateBottleGrabRuleWrapHybrid,
} from './src/bottle_grab_rule_wrap_hybrid_v1.mjs';

const result = evaluateBottleGrabRuleWrapHybrid({
  calibrationDecision,
  ruleEvidence,
  repetitionContext: { repetitionId: 'rep-1' },
  preserveParentFingerOnUnqualified: true,
});

// Use only tentative cue fields. Do not convert this result into contact truth
// or a clinical correctness decision.
console.log(result.deliveryStatus, result.primaryCueId, result.messages);
```

The package deliberately does not bundle a camera, MediaPipe runtime, raw video,
raw landmarks, app navigation, or the Calibration 3 parent source. The receiving
application must provide those inputs and must preserve the contract's
`nativeUnmirrored`, view-profile, visibility, persistence, and privacy gates.

## Install / verify

```bash
npm install
npm test
```

The package has no runtime dependency. It is ESM and can be imported by a web,
Node, React Native/Expo, or other JavaScript host that supports local ESM
modules. A React Native bundler may need its normal JSON import configuration for
the accompanying contract/policy files; the evaluator itself has no JSON import
at runtime.

## Provenance

Exported from the PhysioAI model workspace Baseline #4 source of truth:

`models/AI_Models/NN_ExerciseClassifier/experiments/bottle_grab_pose_plus_hand_v1/`

The source, policy, contract, and dependency hashes are recorded in
`CHECKSUMS.sha256`. Do not edit these files in place. A changed threshold,
contract, parent version, or output policy must become a new candidate/version
with a new evaluation record and rollback reference.
