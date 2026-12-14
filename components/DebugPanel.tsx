'use client';
import { useState, useSyncExternalStore } from 'react';
import { API_URL } from '@/lib/api';
import { getCalls, getServerCalls, subscribe } from '@/lib/debug';

/** Bottom panel listing every API call the page made: handy for checking the backend. */
export function DebugPanel() {
  const calls = useSyncExternalStore(subscribe, getCalls, getServerCalls);
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const picked = calls.find((c) => c.id === sel);
  return (
    <div dir="ltr" className="fixed inset-x-0 bottom-0 z-50 border-t border-zinc-300 bg-zinc-900 text-xs text-zinc-100">
      <button className="flex w-full items-center justify-between px-3 py-1.5" onClick={() => setOpen(!open)}>
        <span>API calls ({calls.length}) · {API_URL}</span><span>{open ? '▼' : '▲'}</span>
      </button>
      {open && (
        <div className="flex h-64 border-t border-zinc-700">
          <ul className="w-1/2 overflow-auto">
            {calls.map((c) => (
              <li key={c.id}>
                <button onClick={() => setSel(c.id)} className={`flex w-full gap-2 px-3 py-1 text-left hover:bg-zinc-800 ${sel === c.id ? 'bg-zinc-800' : ''}`}>
                  <span className="text-zinc-500">{c.at}</span>
                  <span className="w-12 font-bold">{c.method}</span>
                  <span className="flex-1 truncate">{c.path}</span>
                  <span className={typeof c.status === 'number' && c.status < 400 ? 'text-green-400' : 'text-red-400'}>{c.status}</span>
                  <span className="text-zinc-500">{c.ms}ms</span>
                </button>
              </li>
            ))}
          </ul>
          <pre className="w-1/2 overflow-auto border-l border-zinc-700 p-2 whitespace-pre-wrap">
            {picked ? picked.body : 'Select a call to see its response.'}
          </pre>
        </div>
      )}
    </div>
  );
}
