import test from 'node:test';
import assert from 'node:assert/strict';

import {
  RULE_WRAP_HYBRID_BASELINE_NUMBER,
  RULE_WRAP_HYBRID_POLICY_V1,
  RULE_WRAP_HYBRID_VERSION,
  evaluateBottleGrabRuleWrapHybrid,
} from '../src/bottle_grab_rule_wrap_hybrid_v1.mjs';

const shoulderCandidate = {
  cueId: 'BG_REF_RELAX_SHOULDER',
  observationTag: 'BG_OBS_WORKING_SHOULDER_ELEVATION_ABOVE_REFERENCE',
  messages: { th: 'ขณะกำขวด ลองผ่อนหัวไหล่ลง', en: 'Relax the shoulder.' },
};

const fingerCandidate = {
  cueId: 'BG_REF_WRAP_FINGERS_MORE',
  observationTag: 'BG_OBS_GRASP_CLOSURE_BELOW_REFERENCE',
  messages: { th: 'ลองโอบนิ้วเพิ่ม', en: 'Wrap the fingers more.' },
};

const baseDecision = (candidates = [shoulderCandidate, fingerCandidate]) => ({
  schema: 'physioai.bottle_grab.calibrated_fault_merged_decision.v1_9_calibration_3',
  deliveryStatus: candidates.length ? 'tentative_not_final' : 'tentative_no_candidate',
  primaryCueId: candidates[0]?.cueId ?? null,
  primaryObservationTag: candidates[0]?.observationTag ?? null,
  messages: candidates[0]?.messages ?? null,
  secondaryObservations: candidates.slice(1),
  candidates,
});
const ruleEvidence = (overrides = {}) => ({
  schema: 'physioai.bottle_grab.rule_wrap_evidence.v1',
  status: 'can_assess',
  viewProfile: 'side_anatomical_left',
  anatomicalSide: 'left',
  nativeUnmirrored: true,
  visibleFingerIds: ['index', 'middle', 'ring', 'little'],
  fingerEvidence: {
    index: { status: 'available', persistence: 0.9 },
    middle: { status: 'available', persistence: 0.9 },
    ring: { status: 'available', persistence: 0.9 },
    little: { status: 'available', persistence: 0.9 },
  },
  persistence: 0.8,
  independentSignals: [
    { signalId: 'visible_finger_imbalance', score: 0.9 },
    { signalId: 'closure_consistency', score: 0.88 },
  ],
  labelsUsedByEngine: false,
  ...overrides,
});

test('preserves shoulder while admitting corroborated finger cue', () => {
  const result = evaluateBottleGrabRuleWrapHybrid({
    calibrationDecision: baseDecision(),
    ruleEvidence: ruleEvidence(),
  });
  assert.equal(result.version, RULE_WRAP_HYBRID_VERSION);
  assert.deepEqual(
    result.candidates.map((candidate) => candidate.cueId),
    ['BG_REF_WRAP_FINGERS_MORE', 'BG_REF_RELAX_SHOULDER'],
  );
  assert.equal(result.provenance.shoulderPreservedFromCalibration3, true);
  assert.equal(result.provenance.labelsUsedByEngine, false);
});

test('suppresses an uncorroborated base finger candidate', () => {
  const result = evaluateBottleGrabRuleWrapHybrid({
    calibrationDecision: baseDecision(),
    ruleEvidence: ruleEvidence({
      independentSignals: [{ signalId: 'visible_finger_imbalance', score: 0.91 }],
    }),
  });
  assert.equal(result.primaryCueId, 'BG_REF_RELAX_SHOULDER');
  assert.deepEqual(result.candidates.map((candidate) => candidate.cueId), ['BG_REF_RELAX_SHOULDER']);
  assert.equal(result.fingerDecision.status, 'suppressed_insufficient_corroboration');
});

test('side view does not require an occluded thumb', () => {
  const result = evaluateBottleGrabRuleWrapHybrid({
    calibrationDecision: baseDecision([]),
    ruleEvidence: ruleEvidence({
      visibleFingerIds: ['index', 'middle', 'ring', 'little'],
      fingerEvidence: {
        index: { status: 'available', persistence: 0.9 },
        middle: { status: 'available', persistence: 0.9 },
        ring: { status: 'available', persistence: 0.9 },
        little: { status: 'available', persistence: 0.9 },
        thumb: { status: 'excluded_by_view', persistence: null },
      },
    }),
  });
  assert.equal(result.primaryCueId, 'BG_REF_WRAP_FINGERS_MORE');
  assert.equal(result.ruleEvidence.thumbRole, 'optional_when_occluded');
});

test('missing provenance fails closed without a finger comment', () => {
  const result = evaluateBottleGrabRuleWrapHybrid({
    calibrationDecision: baseDecision([fingerCandidate]),
    ruleEvidence: ruleEvidence({
      status: 'cannot_assess',
      nativeUnmirrored: false,
      independentSignals: [],
    }),
  });
  assert.equal(result.primaryCueId, null);
  assert.equal(result.deliveryStatus, 'tentative_no_candidate');
  assert.equal(result.fingerDecision.status, 'cannot_assess');
});

test('policy remains development-only and never contact truth', () => {
  assert.equal(RULE_WRAP_HYBRID_BASELINE_NUMBER, 4);
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.baseline.number, 4);
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.baseline.id, 'bottle_grab_rule_wrap_hybrid_v1_baseline_4');
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.claimBoundary.physicalContactTruth, false);
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.claimBoundary.runtimeAuthorized, false);
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.claimBoundary.labelsUsedByEngine, false);
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.evidenceThresholds.pinkyIndexGapMinDegrees, 12);
  assert.equal(RULE_WRAP_HYBRID_POLICY_V1.evidenceThresholds.visibleFingerSpreadMinDegrees, 10);
});
