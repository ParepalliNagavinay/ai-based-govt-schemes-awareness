import React, {useState} from 'react';
import {supabase} from '../lib/supabaseClient.js';
import {categoryIconUrl} from '../lib/categoryIcons.js';
import {Layers} from 'lucide-react';

export default function CategoryIcon({category, fallback, color = 'blue'}) {
  const url = categoryIconUrl(supabase, category);
  const [failedUrl, setFailedUrl] = useState('');
  return <span className={`tile-icon category-icon ${color}`} aria-hidden="true">
    <span className="category-icon-fallback">{typeof fallback === 'string'
      ? <span dangerouslySetInnerHTML={{__html: fallback}}/> : fallback || <Layers size={22}/>}</span>
    {url && failedUrl !== url &&
      <img className="category-icon-image" src={url} alt="" loading="lazy" decoding="async" onError={() => setFailedUrl(url)}/>}
  </span>;
}
