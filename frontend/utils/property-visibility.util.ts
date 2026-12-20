/**
 * A property is visible when it has no `conditionShow`, or when every
 * condition matches the node config (`config[keyCheck] == valueExpected`).
 * Hidden properties are not rendered and their `required` flag is ignored.
 */
export function isPropertyVisible(
  property: any,
  config: Record<string, any> | null | undefined,
): boolean {
  const conditions = property?.conditionShow;
  if (!Array.isArray(conditions) || conditions.length === 0) {
    return true;
  }

  return conditions.every(
    (condition: any) => config?.[condition.keyCheck] == condition.valueExpected,
  );
}
