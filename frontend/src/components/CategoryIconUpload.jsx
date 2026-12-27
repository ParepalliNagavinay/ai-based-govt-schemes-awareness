import React, {useState} from 'react';
import {supabase} from '../lib/supabaseClient.js';
import {categoryIconPaths, categoryIconUrl} from '../lib/categoryIcons.js';

async function sameBytes(url, file) {
  const response = await fetch(url, {cache: 'no-store'});
  if (!response.ok) return false;
  const [a, b] = await Promise.all([response.arrayBuffer(), file.arrayBuffer()]);
  const first = new Uint8Array(a), second = new Uint8Array(b);
  return first.length === second.length && first.every((v, i) => v === second[i]);
}

export default function CategoryIconUpload() {
  const [files, setFiles] = useState([]), [busy, setBusy] = useState(false);
  const [results, setResults] = useState([]);
  async function upload() {
    if (!supabase) {setResults(['Supabase is not configured.']); return;}
    setBusy(true); setResults([]);
    const report = [];
    try {
      for (const [category, path] of Object.entries(categoryIconPaths)) {
        const name = path.split('/').pop();
        const file = files.find(f => f.name === name);
        if (!file) {report.push(category + ' · File missing'); continue;}
        try {
          const {error} = await supabase.storage.from('scheme-assets')
            .upload(path, file, {contentType: 'image/webp', upsert: false});
          const url = categoryIconUrl(supabase, category);
          const matches = await sameBytes(url, file);
          report.push(category + (matches ? (error ? ' · Existing image verified' : ' · Uploaded and verified')
            : ' · ' + (error?.message || 'Public image verification failed')));
        } catch (error) {report.push(category + ' · ' + error.message);}
      }
    } finally {setResults(report); setBusy(false);}
  }
  return <section className="adm-panel">
    <h2>Category icons</h2>
    <p>Select the eight prepared WebP files together. Existing objects are never overwritten.</p>
    <ul>{Object.entries(categoryIconPaths).map(([name, path]) => <li key={name}>{name} · {path.split('/').pop()}</li>)}</ul>
    <input type="file" multiple accept=".webp,image/webp" disabled={busy}
      onChange={e => {setFiles(Array.from(e.target.files || [])); setResults([]);}}/>
    <div className="adm-actions"><button type="button" className="adm-button" disabled={busy || !files.length} onClick={upload}>
      {busy ? 'Uploading…' : 'Upload and verify'}
    </button></div>
    {results.length > 0 && <ul role="status">{results.map(r => <li key={r}>{r}</li>)}</ul>}
  </section>;
}
