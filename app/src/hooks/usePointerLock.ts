import { useEffect, useRef } from 'react';

export function usePointerLock(targetRef: React.RefObject<HTMLElement | null>) {
  const locked = useRef(false);
  const cbRef = useRef<() => void>();

  useEffect(() => {
    const el = targetRef.current;
    if (!el) return;
    cbRef.current = () => {
      if (!locked.current) el.requestPointerLock?.();
    };
    const onClick = () => cbRef.current?.();
    const onChange = () => {
      locked.current = document.pointerLockElement === el;
    };
    el.addEventListener('click', onClick);
    document.addEventListener('pointerlockchange', onChange);
    return () => {
      el.removeEventListener('click', onClick);
      document.removeEventListener('pointerlockchange', onChange);
    };
  }, [targetRef]);

  return { isLocked: () => locked.current };
}
