# Integration Status

Status: **Ready-to-integrate engine package; not a full ready-to-run camera app**

Recorded: 2026-08-20 (+07:00)

## What is ready

The repository contains the frozen Bottle Grab Rule-Wrap Hybrid V1 evaluator
(Baseline #4), its cue-catalog dependency, policy, contract, focused tests, and
an integration example. A JavaScript host can import the evaluator without
installing an ML framework or a network inference service.

```bash
npm install
npm test
```

The fresh-clone verification for the published repository passed all five tests
and all recorded SHA-256 checksums.

## What the receiving application must provide

This package is the decision layer. The host application still needs to provide:

1. A camera or local-video source.
2. MediaPipe Pose + Hand Landmarker (or an equivalent source) and synchronized
   same-frame landmarks.
3. The exact Calibration 3 parent decision, or an explicitly version-compatible
   parent contract.
4. A `ruleEvidence` object matching
   `physioai.bottle_grab.rule_wrap_evidence.v1`, including view profile,
   unmirrored state, visibility, independent signals, and persistence.
5. Repetition/session state, UI feedback, and optional TTS delivery.

The evaluator does not open the camera, run MediaPipe, build evidence from raw
landmarks, count repetitions, or upload data.

## Correct integration expectation

If the receiving application already has the Pose+Hand pipeline and Calibration
3 parent seam, the Baseline #4 evaluator is plug-and-play at that seam. If it
does not, this repository is not a drop-in mobile application; those adapters
must be implemented and tested by the receiving application.

## Claim boundary

Baseline #4 remains experimental and deterministic. Its output is tentative
cue evidence only. It must not be promoted to a correctness/pass-fail decision,
physical bottle-contact truth, clinical recommendation, or patient-facing
approval without a separate authorized integration and evaluation record.

## Preserved source boundaries

- Calibration 3 Baseline #3 source remains outside this export and unchanged.
- App-V4.1 and App-V5 source trees are not included in this repository.
- No raw video, raw landmarks, credentials, signing material, or generated
  dependency directories are included.

