export async function verifyTurnstileToken(token, remoteIp) {
  const secretKey = process.env.TURNSTILE_SECRET_KEY;

  // If TURNSTILE_SECRET_KEY is not configured yet, skip strict rejection so local/staging isn't locked out
  if (!secretKey) {
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        '⚠️ TURNSTILE_SECRET_KEY is not set. Set TURNSTILE_SECRET_KEY in environment variables to enforce server-side Cloudflare Turnstile verification.'
      );
    }
    return { success: true, skipped: true };
  }

  if (!token || typeof token !== 'string') {
    return {
      success: false,
      message: 'Please complete the Cloudflare human verification before signing in.',
    };
  }

  try {
    const formData = new URLSearchParams();
    formData.append('secret', secretKey);
    formData.append('response', token);
    if (remoteIp) {
      formData.append('remoteip', remoteIp);
    }

    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData.toString(),
    });

    const data = await res.json();
    if (!data.success) {
      return {
        success: false,
        message: 'Human verification failed or expired. Please try again.',
        codes: data['error-codes'] || [],
      };
    }

    return { success: true };
  } catch (err) {
    console.error('Cloudflare Turnstile verification error:', err);
    return {
      success: false,
      message: 'Unable to verify Cloudflare security check right now. Please try again.',
    };
  }
}
