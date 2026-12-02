// Field rules shared by Registration and Profile. They mirror the API's checks
// (src/Backend/app/schemas.py) so farmers see the problem before submitting.

// Verhoeff check digit, as used by UIDAI for Aadhaar numbers.
const D = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 2, 3, 4, 0, 6, 7, 8, 9, 5], [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7], [4, 0, 1, 2, 3, 9, 5, 6, 7, 8], [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2], [7, 6, 5, 9, 8, 2, 1, 0, 4, 3], [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]];
const P = [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [1, 5, 7, 6, 2, 8, 3, 0, 9, 4], [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7], [9, 4, 5, 3, 1, 2, 6, 8, 7, 0], [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5], [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]];

export function verhoeffOk(digits) {
  let c = 0;
  digits.split('').reverse().forEach((d, i) => { c = D[c][P[i % 8][Number(d)]]; });
  return c === 0;
}

// "234567890182" or "2345 6789 0182" -> "2345-6789-0182" (formats as the farmer types)
export function formatAadhaar(raw) {
  const digits = String(raw || '').replace(/\D/g, '').slice(0, 12);
  return digits.replace(/(\d{4})(?=\d)/g, '$1-');
}

// Each rule returns an error key (looked up in the screen's copy) or '' when fine.
export const RULES = {
  username: (v) => (/^[\w .'-]{3,40}$/.test((v || '').trim()) ? '' : 'username'),
  phoneNumber: (v) => (/^(\+91[- ]?)?[6-9]\d{9}$/.test((v || '').trim()) ? '' : 'phone'),
  aadharId: (v) => {
    if (!v) return '';
    const digits = v.replace(/-/g, '');
    if (!/^[2-9]\d{11}$/.test(digits)) return 'aadhaarFormat';
    if (/(\d)\1{3}/.test(digits)) return 'aadhaarRepeat';
    return verhoeffOk(digits) ? '' : 'aadhaarCheck';
  },
  panCardNumber: (v) => (!v || /^[A-Z]{3}[ABCFGHJLPT][A-Z]\d{4}[A-Z]$/.test(v) ? '' : 'pan'),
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
