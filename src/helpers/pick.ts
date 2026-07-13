const pick = <K extends string>(
  obj: Record<string, any> | URLSearchParams,
  keys: K[],
): Partial<Record<K, any>> => {
  const finalObj: Partial<Record<K, any>> = {};

  if (obj instanceof URLSearchParams) {
    for (const key of keys) {
      if (obj.has(key)) {
        finalObj[key] = obj.get(key);
      }
    }
    return finalObj;
  }

  for (const key of keys) {
    if (obj && Object.hasOwnProperty.call(obj, key)) {
      finalObj[key] = obj[key];
    }
  }

  return finalObj;
};

export default pick;
