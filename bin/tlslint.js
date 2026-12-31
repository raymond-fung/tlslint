#!/usr/bin/env node
import { checkTls } from '../src/checks/tls.js';
import { checkDns } from '../src/checks/dns.js';
import { checkHeaders } from '../src/checks/headers.js';

const args = process.argv.slice(2);
const jsonMode = args.includes('--json');
const domain = args.find((a) => !a.startsWith('-'));

if (!domain) {
  console.error('Usage: tlslint <domain> [--json]');
  process.exit(2);
}

const [tls, dns, headers] = await Promise.all([
  checkTls(domain),
  checkDns(domain),
  checkHeaders(domain),
]);

const report = {
  domain,
  checkedAt: new Date().toISOString(),
  tls,
  dns,
  headers,
};

if (jsonMode) {
  console.log(JSON.stringify(report, null, 2));
} else {
  console.log(`Domain: ${domain}`);
  console.log(`TLS:    ${tls.ok ? `valid (${tls.daysRemaining}d left, ${tls.protocol})` : `ERROR: ${tls.error}`}`);
  console.log(`PQC:    ${tls.pqcHybrid ?? 'unknown'}`);
  console.log(`DMARC:  ${dns.dmarc ? 'present' : 'missing'} | SPF: ${dns.spf ? 'present' : 'missing'}`);
  console.log(`HSTS:   ${headers.hsts ? 'present' : 'missing'}`);
}
