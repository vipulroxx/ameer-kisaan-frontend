// Field rules shared by Registration and Profile. They mirror the API's checks
// (src/Backend/app/schemas.py) so farmers see the problem before submitting.
// Aadhaar and PAN numbers are not collected.

// Each rule returns an error key (looked up in the screen's copy) or '' when fine.
export const RULES = {
  // Letters of any script. \p{M} and the two joiners are part of how Hindi and Santali words are written.
  username: (v) => (/^[\p{L}\p{M}\p{N}_\u200c\u200d .'-]{3,40}$/u.test((v || '').trim()) ? '' : 'username'),
  // Optional: empty is fine.
  phoneNumber: (v) => (!(v || '').trim() || /^(\+91[- ]?)?[6-9]\d{9}$/.test((v || '').trim()) ? '' : 'phone'),
  // AgriStack Farmer ID: 11 digits. Older farm IDs (up to 4 letters + 6-12 digits) stay valid.
  farmId: (v) => (!v || /^(\d{11}|[A-Z]{0,4}\d{6,12})$/.test(v) ? '' : 'farmId'),
};

// Mirrors security.validate_password_strength.
export function passwordChecks(password, email = '') {
  const pw = password || '';
  const emailName = (email || '').split('@')[0].toLowerCase();
  return {
    length: pw.length >= 10 && pw.length <= 128,
    lettersNumbers: /[A-Za-z]/.test(pw) && /\d/.test(pw),
    notEmail: !!pw && !(emailName && pw.toLowerCase().includes(emailName)),
  };
}
