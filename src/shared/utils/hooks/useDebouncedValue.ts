'use client';

import { useEffect, useState } from 'react';

const useDebouncedValue = <T>(value: T, delay = 350) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timeout = window.setTimeout(() => setDebounced(value), delay);

    return () => window.clearTimeout(timeout);
  }, [value, delay]);

  return debounced;
};

export default useDebouncedValue;
