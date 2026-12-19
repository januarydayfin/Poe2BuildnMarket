const RPN_OPS = new Set(['AND', 'OR', 'NOT']);

function evaluateRpn(tokens, skillTypeSet, emptyResult) {
  if (!tokens || tokens.length === 0) return emptyResult;
  const stack = [];
  for (const tok of tokens) {
    if (tok === 'AND') {
      const b = stack.pop() ?? false;
      const a = stack.pop() ?? false;
      stack.push(a && b);
    } else if (tok === 'OR') {
      const b = stack.pop() ?? false;
      const a = stack.pop() ?? false;
      stack.push(a || b);
    } else if (tok === 'NOT') {
      const a = stack.pop() ?? false;
      stack.push(!a);
    } else {
      stack.push(skillTypeSet.has(tok));
    }
  }
  return stack.some(Boolean);
}

export function checkSupportCompat(skillGem, supportGem) {
  if (!skillGem) {
    return { compatible: false, reason: 'skill_not_found', matchedRequired: false, excludedBy: [], gemFamily: [] };
  }
  if (!supportGem) {
    return { compatible: false, reason: 'support_not_found', matchedRequired: false, excludedBy: [], gemFamily: [] };
  }
  if (supportGem.kind !== 'support') {
    return {
      compatible: false,
      reason: 'not_a_support',
      matchedRequired: false,
      excludedBy: [],
      gemFamily: supportGem.gemFamily ?? [],
    };
  }
  if (skillGem.kind === 'support') {
    return {
      compatible: false,
      reason: 'target_is_support',
      matchedRequired: false,
      excludedBy: [],
      gemFamily: supportGem.gemFamily ?? [],
    };
  }

  const skillTypeSet = new Set(skillGem.skillTypes ?? []);
  const excludeTokens = supportGem.excludeSkillTypes ?? [];
  const isExcluded = evaluateRpn(excludeTokens, skillTypeSet, false);
  const excludedBy = isExcluded
    ? excludeTokens.filter((t) => !RPN_OPS.has(t) && skillTypeSet.has(t))
    : [];
  const matchedRequired = evaluateRpn(supportGem.requireSkillTypes ?? [], skillTypeSet, true);

  const compatible = matchedRequired && !isExcluded;
  let reason = 'compatible';
  if (isExcluded) reason = `excluded_by:${excludedBy.join(',') || 'rpn_rule'}`;
  else if (!matchedRequired) reason = 'missing_required_skill_types';

  return {
    compatible,
    reason,
    matchedRequired,
    excludedBy,
    gemFamily: supportGem.gemFamily ?? [],
  };
}
