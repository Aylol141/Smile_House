'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';

export function DataBootstrap() {
  const hydrateFromDatabase = useStore((state) => state.hydrateFromDatabase);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      try {
        const response = await fetch('/api/data', { cache: 'no-store' });
        if (!response.ok) return;

        const data = await response.json();
        if (!cancelled) hydrateFromDatabase(data);
      } catch (error) {
        console.error('Failed to load database data', error);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [hydrateFromDatabase]);

  return null;
}
