export function diffSnapshots(prev, next) {
  const changes = [];
  if (!prev) return changes;

  if (prev.tls?.protocol !== next.tls?.protocol) {
    changes.push({ field: 'tls.protocol', from: prev.tls?.protocol, to: next.tls?.protocol });
  }
  if (prev.tls?.pqcHybrid !== next.tls?.pqcHybrid) {
    changes.push({ field: 'tls.pqcHybrid', from: prev.tls?.pqcHybrid, to: next.tls?.pqcHybrid });
  }
  if (prev.dns?.spf !== next.dns?.spf) {
    changes.push({ field: 'dns.spf', from: prev.dns?.spf, to: next.dns?.spf });
  }
  if (prev.dns?.dmarc !== next.dns?.dmarc) {
    changes.push({ field: 'dns.dmarc', from: prev.dns?.dmarc, to: next.dns?.dmarc });
  }
  if (prev.headers?.hsts !== next.headers?.hsts) {
    changes.push({ field: 'headers.hsts', from: prev.headers?.hsts, to: next.headers?.hsts });
  }
  return changes;
}
