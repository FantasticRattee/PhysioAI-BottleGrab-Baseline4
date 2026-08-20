import {
  evaluateBottleGrabRuleWrapHybrid,
} from '../src/bottle_grab_rule_wrap_hybrid_v1.mjs';

// Replace these two placeholders with outputs from the receiving app's
// Calibration 3 parent engine and Pose+Hand evidence builder.
const calibrationDecision = {
  candidates: [],
};

const ruleEvidence = {
  schema: 'physioai.bottle_grab.rule_wrap_evidence.v1',
  status: 'cannot_assess',
  viewProfile: 'front_anatomical_left',
  nativeUnmirrored: true,
  visibleFingerIds: [],
  fingerEvidence: {},
  persistence: 0,
  independentSignals: [],
  labelsUsedByEngine: false,
  rawLandmarksPersisted: false,
};

const result = evaluateBottleGrabRuleWrapHybrid({
  calibrationDecision,
  ruleEvidence,
  preserveParentFingerOnUnqualified: true,
});

console.log(JSON.stringify({
  deliveryStatus: result.deliveryStatus,
  primaryCueId: result.primaryCueId,
  claimBoundary: result.claimBoundary,
}, null, 2));
