const input = document.getElementById('urlInput');
const button = document.getElementById('checkBtn');
const result = document.getElementById('result');

function showResult(type, title, message) {
  result.className = `result ${type}`;
  const icon = type === 'good' ? '✓' : type === 'warn' ? '⚑' : '!';
  result.innerHTML = `<span class="result-icon">${icon}</span><div><strong>${title}</strong><p>${message}</p></div>`;
}

function checkURL() {
  const value = input.value.trim();
  if (!value) {
    showResult('warn', 'Please enter a URL first.', 'Example: https://www.example.com');
    return;
  }

  // This project intentionally checks the requested classroom format:
  // https://www.domain.tld (two dots in the host, with www).
  const httpsPattern = /^https:\/\//i;
  const hasHttps = httpsPattern.test(value);
  const hasHttpLikePrefix = /^h(?:t{0,2}p)?:?\/{0,2}/i.test(value);
  const cleanValue = value.replace(/^https?:\/\//i, '');
  const hasCorrectSlashes = hasHttps;
  const host = cleanValue.split(/[/?#]/)[0].replace(/:\d+$/, '');
  const parts = host.split('.');
  const hasWww = parts[0] === 'www';
  const hasExactlyTwoDots = (host.match(/\./g) || []).length === 2;
  const domain = parts.length >= 2 ? parts[1] : '';
  const extension = parts.length >= 2 ? parts[parts.length - 1].toLowerCase() : '';
  const validDomain = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(domain);
  const validExtension = /^[a-z]{2,}$/i.test(extension);
  const basicShape = hasWww && hasExactlyTwoDots && validDomain && validExtension && parts.length === 3;

  if (!hasHttps) {
    const detail = hasHttpLikePrefix
      ? 'Yellow flag: the link does not begin with the exact HTTPS:// prefix. Check for missing or misspelled letters and the // position.'
      : 'Yellow flag: HTTPS:// is missing. This project expects the secure-protocol format.';
    showResult('warn', 'Yellow flag — HTTPS format needs attention.', detail);
    return;
  }
  if (!basicShape || !hasCorrectSlashes) {
    let reasons = [];
    if (!hasWww) reasons.push('“www” must appear exactly as the first part in this classroom format');
    if (!hasExactlyTwoDots || parts.length !== 3) reasons.push('the host should look like www.domain.extension (two dots)');
    if (!validDomain) reasons.push('the domain name contains an invalid character or format');
    if (!validExtension) reasons.push('the extension should contain letters, such as com, org, in or gov');
    showResult('bad', 'Format warning — please review this URL.', reasons.join('; ') + '.');
    return;
  }

  const meanings = {
    com: 'Commercial — commonly used by businesses and commercial websites.',
    org: 'Organisation — often used by organisations, including non-profits.',
    in: 'India — India’s country-code top-level domain.',
    gov: 'Government — a government-use domain ending; in India, .gov.in is commonly used.'
  };
  const meaning = meanings[extension] || 'This is a recognised-looking extension, but its exact purpose depends on the domain registry.';
  showResult('good', 'URL format looks correct!', `HTTPS and the requested www.domain.extension pattern are present. .${extension} means: ${meaning} Remember: correct format does not prove a website is safe.`);
}

button.addEventListener('click', checkURL);
input.addEventListener('keydown', event => { if (event.key === 'Enter') checkURL(); });
