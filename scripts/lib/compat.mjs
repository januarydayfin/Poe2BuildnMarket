function evaluateRpn(tokens, skillTypeSet) {
  if (!tokens || tokens.length === 0) return true;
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
  const excludedBy = (supportGem.excludeSkillTypes ?? []).filter((t) => skillTypeSet.has(t));
  const matchedRequired = evaluateRpn(supportGem.requireSkillTypes ?? [], skillTypeSet);

  const compatible = matchedRequired && excludedBy.length === 0;
  let reason = 'compatible';
  if (excludedBy.length > 0) reason = `excluded_by:${excludedBy.join(',')}`;
  else if (!matchedRequired) reason = 'missing_required_skill_types';

  return {
    compatible,
    reason,
    matchedRequired,
    excludedBy,
    gemFamily: supportGem.gemFamily ?? [],
  };
}
