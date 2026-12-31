import dns from 'node:dns/promises';

async function safeTxt(name) {
  try {
    const records = await dns.resolveTxt(name);
    return records.map((chunks) => chunks.join(''));
  } catch {
    return [];
  }
}

export async function checkDns(domain) {
  const [rootTxt, dmarcTxt, caaRecords] = await Promise.all([
    safeTxt(domain),
    safeTxt(`_dmarc.${domain}`),
    dns.resolveCaa(domain).catch(() => []),
  ]);

  const spf = rootTxt.find((r) => r.toLowerCase().startsWith('v=spf1')) ?? null;
  const dmarc = dmarcTxt.find((r) => r.toLowerCase().startsWith('v=dmarc1')) ?? null;

  return {
    spf,
    dmarc,
    caaCount: caaRecords.length,
  };
}
