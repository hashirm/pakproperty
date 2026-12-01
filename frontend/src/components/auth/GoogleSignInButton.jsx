'use client';

import React, { useEffect, useRef } from 'react';
import { toast } from 'sonner';

const GOOGLE_SCRIPT_ID = 'google-gsi-script';

export function GoogleSignInButton({ onCredential, disabled = false }) {
  const buttonRef = useRef(null);
  const onCredentialRef = useRef(onCredential);
  onCredentialRef.current = onCredential;

  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId) return;
    let isMounted = true;

    const initGoogle = () => {
      if (!isMounted || !buttonRef.current || !window.google?.accounts?.id) return;

      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (response) => {
          if (response?.credential) {
            onCredentialRef.current?.(response.credential);
          }
        },
      });

      buttonRef.current.innerHTML = '';
      window.google.accounts.id.renderButton(buttonRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'rectangular',
        width: Math.min(360, buttonRef.current.offsetWidth || 340),
      });
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      let script = document.getElementById(GOOGLE_SCRIPT_ID);
      if (!script) {
        script = document.createElement('script');
        script.id = GOOGLE_SCRIPT_ID;
        script.src = 'https://accounts.google.com/gsi/client';
        script.async = true;
        script.defer = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', initGoogle);

      const poll = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(poll);
          initGoogle();
        }
      }, 200);

      return () => {
        isMounted = false;
        clearInterval(poll);
        script?.removeEventListener('load', initGoogle);
      };
    }

    return () => {
      isMounted = false;
    };
  }, [clientId]);

  if (clientId) {
    return (
      <div className={`w-full flex justify-center ${disabled ? 'pointer-events-none opacity-60' : ''}`}>
        <div ref={buttonRef} className="w-full flex justify-center min-h-[42px]" />
      </div>
    );
  }

  // Fallback styled button when NEXT_PUBLIC_GOOGLE_CLIENT_ID is not yet set
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() =>
        toast.info(
          'Add NEXT_PUBLIC_GOOGLE_CLIENT_ID (frontend) and GOOGLE_CLIENT_ID (backend) to enable live Google Sign-In.'
        )
      }
      className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-xl border border-slate-300 shadow-xs transition disabled:opacity-50"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#4285F4"
          d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
        />
        <path
          fill="#34A853"
          d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
        />
        <path
          fill="#FBBC05"
          d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
        />
        <path
          fill="#EA4335"
          d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
        />
      </svg>
      <span>Continue with Google</span>
    </button>
  );
}
