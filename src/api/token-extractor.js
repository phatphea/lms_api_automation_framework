function extractBearerToken(payload) {
  const preferredTokens = [];
  const fallbackTokens = [];
  const pending = [payload];

  while (pending.length > 0) {
    const value = pending.shift();
    if (Array.isArray(value)) {
      pending.push(...value);
      continue;
    }
    if (!value || typeof value !== 'object') {
      continue;
    }

    for (const [key, nestedValue] of Object.entries(value)) {
      const normalizedKey = key.toLowerCase();
      if (typeof nestedValue === 'string' && nestedValue.trim()) {
        if (normalizedKey === 'accesstoken') {
          preferredTokens.push(nestedValue.trim());
        } else if (normalizedKey === 'token' || normalizedKey === 'jwttoken') {
          fallbackTokens.push(nestedValue.trim());
        }
      } else if (nestedValue && typeof nestedValue === 'object') {
        pending.push(nestedValue);
      }
    }
  }

  const token = preferredTokens[0] || fallbackTokens[0];
  if (!token) {
    throw new Error('Login response did not contain an accessToken, token, or jwtToken field');
  }
  return token;
}

module.exports = { extractBearerToken };
