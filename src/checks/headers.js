export async function checkHeaders(domain) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(`https://${domain}`, {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal,
    });

    const h = res.headers;
    return {
      status: res.status,
      hsts: h.get('strict-transport-security'),
      xContentTypeOptions: h.get('x-content-type-options'),
      csp: Boolean(h.get('content-security-policy')),
    };
  } catch (err) {
    return { error: err.message };
  } finally {
    clearTimeout(timer);
  }
}
