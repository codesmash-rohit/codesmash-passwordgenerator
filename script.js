// ============================================================
// Password Generator — script.js
// Pure vanilla JS | No external libraries
// ============================================================

// ── Character Sets ────────────────────────────────────────
const CHARS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers:   '0123456789',
  symbols:   '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// ── DOM References ─────────────────────────────────────────
const passwordDisplay  = document.getElementById('passwordDisplay');
const copyBtn          = document.getElementById('copyBtn');
const copyLabel        = document.getElementById('copyLabel');
const lengthSlider     = document.getElementById('lengthSlider');
const lengthValue      = document.getElementById('lengthValue');
const generateBtn      = document.getElementById('generateBtn');
const toast            = document.getElementById('toast');
const toastMsg         = document.getElementById('toastMsg');
const strengthRow      = document.getElementById('strengthRow');
const strengthLabel    = document.getElementById('strengthLabel');
const strengthBars     = document.querySelectorAll('.strength-bar');

const checkUppercase   = document.getElementById('chkUppercase');
const checkLowercase   = document.getElementById('chkLowercase');
const checkNumbers     = document.getElementById('chkNumbers');
const checkSymbols     = document.getElementById('chkSymbols');

// ── Toast Utility ──────────────────────────────────────────
let toastTimer = null;

function showToast(message) {
  toastMsg.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
}

// ── Slider: live length display ────────────────────────────
lengthSlider.addEventListener('input', () => {
  lengthValue.textContent = lengthSlider.value;
});

// ── Strength Calculation ───────────────────────────────────
// Returns 0-4 based on entropy heuristics
function calcStrength(password) {
  if (!password) return 0;

  let score = 0;
  const len = password.length;

  // Length scoring
  if (len >= 8)  score++;
  if (len >= 14) score++;
  if (len >= 20) score++;

  // Variety scoring
  const hasUpper   = /[A-Z]/.test(password);
  const hasLower   = /[a-z]/.test(password);
  const hasNumber  = /[0-9]/.test(password);
  const hasSymbol  = /[^A-Za-z0-9]/.test(password);

  const varieties = [hasUpper, hasLower, hasNumber, hasSymbol].filter(Boolean).length;
  if (varieties >= 2) score++;
  if (varieties === 4) score++;

  return Math.min(score, 4);
}

const STRENGTH_META = [
  { label: '',       color: 'var(--text-muted)' },
  { label: 'Weak',   color: 'var(--strength-weak)' },
  { label: 'Fair',   color: 'var(--strength-fair)' },
  { label: 'Good',   color: 'var(--strength-good)' },
  { label: 'Strong', color: 'var(--strength-strong)' }
];

function updateStrengthUI(password) {
  const level = calcStrength(password);
  const meta  = STRENGTH_META[level];

  // Update label
  strengthLabel.textContent  = meta.label;
  strengthLabel.style.color  = meta.color;

  // Update the 4 bars
  strengthBars.forEach((bar, i) => {
    bar.style.backgroundColor = i < level ? meta.color : 'var(--bg-section)';
  });
}

// ── Core: Generate Password ────────────────────────────────
function generatePassword() {
  // Build allowed character pool
  let pool = '';
  const guarantees = [];  // Ensure at least one of each selected type

  if (checkUppercase.checked) { pool += CHARS.uppercase; guarantees.push(CHARS.uppercase); }
  if (checkLowercase.checked) { pool += CHARS.lowercase; guarantees.push(CHARS.lowercase); }
  if (checkNumbers.checked)   { pool += CHARS.numbers;   guarantees.push(CHARS.numbers);   }
  if (checkSymbols.checked)   { pool += CHARS.symbols;   guarantees.push(CHARS.symbols);   }

  // Guard: at least one option must be selected
  if (pool === '') {
    showToast('⚠️  Please select at least one character type');
    return;
  }

  const length = parseInt(lengthSlider.value, 10);
  const passwordChars = [];

  // Guarantee one char from each selected category
  guarantees.forEach(charset => {
    passwordChars.push(randomChar(charset));
  });

  // Fill remaining length from the full pool
  for (let i = passwordChars.length; i < length; i++) {
    passwordChars.push(randomChar(pool));
  }

  // Shuffle to avoid predictable positions
  shuffle(passwordChars);

  const password = passwordChars.join('');
  passwordDisplay.value = password;

  // Update strength UI
  updateStrengthUI(password);

  // Animate the input briefly
  passwordDisplay.classList.add('flash');
  setTimeout(() => passwordDisplay.classList.remove('flash'), 280);

  // Reset copy button state
  copyLabel.textContent = 'Copy';
  copyBtn.classList.remove('copied');
}

// ── Crypto-safe random character ──────────────────────────
function randomChar(charset) {
  const array = new Uint32Array(1);
  let char;
  do {
    window.crypto.getRandomValues(array);
    char = charset[array[0] % charset.length];
  } while (!char);
  return char;
}

// ── Fisher-Yates Shuffle ───────────────────────────────────
function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const jArr = new Uint32Array(1);
    window.crypto.getRandomValues(jArr);
    const j = jArr[0] % (i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
}

// ── Copy to Clipboard ──────────────────────────────────────
copyBtn.addEventListener('click', () => {
  const password = passwordDisplay.value;

  if (!password || password === '') {
    showToast('⚠️  Generate a password first');
    return;
  }

  navigator.clipboard.writeText(password).then(() => {
    copyLabel.textContent = 'Copied!';
    copyBtn.classList.add('copied');
    showToast('✅  Password copied to clipboard');
    setTimeout(() => {
      copyLabel.textContent = 'Copy';
      copyBtn.classList.remove('copied');
    }, 2000);
  }).catch(() => {
    // Fallback for older browsers
    passwordDisplay.select();
    document.execCommand('copy');
    showToast('✅  Password copied to clipboard');
  });
});

// ── Generate on button click ───────────────────────────────
generateBtn.addEventListener('click', generatePassword);

// ── Generate on checkbox change (auto-refresh) ─────────────
[checkUppercase, checkLowercase, checkNumbers, checkSymbols].forEach(cb => {
  cb.addEventListener('change', () => {
    if (passwordDisplay.value) generatePassword();
  });
});

// ── Generate on slider change ──────────────────────────────
lengthSlider.addEventListener('change', () => {
  if (passwordDisplay.value) generatePassword();
});

// ── Initial Generation on load ─────────────────────────────
generatePassword();
