import tls from 'node:tls';

function probeTls(domain, options = {}, timeoutMs = 6000) {
  return new Promise((resolve) => {
    const socket = tls.connect(
      {
        host: domain,
        port: 443,
        servername: domain,
        ...options,
      },
      () => {
        const cert = socket.getPeerCertificate(false);
        const validTo = cert?.valid_to ? new Date(cert.valid_to) : null;
        const daysRemaining = validTo
          ? Math.floor((validTo.getTime() - Date.now()) / 86_400_000)
          : null;

        const result = {
          ok: true,
          protocol: socket.getProtocol(),
          cipher: socket.getCipher()?.name ?? null,
          daysRemaining,
          issuer: cert?.issuer?.O ?? null,
        };
        socket.end();
        resolve(result);
      }
    );

    socket.setTimeout(timeoutMs, () => {
      socket.destroy();
      resolve({ ok: false, error: 'timeout' });
    });

    socket.on('error', (err) => {
      socket.destroy();
      resolve({ ok: false, error: err.message });
    });
  });
}

export async function checkTls(domain) {
  const base = await probeTls(domain);
  let pqcHybrid = 'unsupported';

  try {
    const pqc = await probeTls(domain, { ecdhCurve: 'X25519MLKEM768' }, 5000);
    if (pqc.ok) pqcHybrid = 'supported';
  } catch {
    pqcHybrid = 'error';
  }

  return { ...base, pqcHybrid };
}
