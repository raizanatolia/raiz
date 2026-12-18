import { useCallback, useRef } from 'react';
import { createIdempotencyKey } from '../config/forms';

/**
 * Mantiene un `requestId` (UUID v4) estable mientras el contenido enviado sea idéntico
 * y genera inmediatamente un nuevo UUID ante cualquier edición del formulario, éxito 202 o conflicto 409.
 */
export function useFormRequestId(fingerprint: string): {
  getRequestId: () => string;
  rotateRequestId: () => string;
} {
  const stateRef = useRef<{ fingerprint: string; requestId: string }>({
    fingerprint,
    requestId: createIdempotencyKey(),
  });

  if (stateRef.current.fingerprint !== fingerprint) {
    stateRef.current = {
      fingerprint,
      requestId: createIdempotencyKey(),
    };
  }

  const getRequestId = useCallback((): string => {
    if (stateRef.current.fingerprint !== fingerprint) {
      stateRef.current = {
        fingerprint,
        requestId: createIdempotencyKey(),
      };
    }
    return stateRef.current.requestId;
  }, [fingerprint]);

  const rotateRequestId = useCallback((): string => {
    const nextId = createIdempotencyKey();
    stateRef.current = {
      fingerprint,
      requestId: nextId,
    };
    return nextId;
  }, [fingerprint]);

  return { getRequestId, rotateRequestId };
}
