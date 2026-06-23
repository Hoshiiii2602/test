import React from 'react';
import { Clock, User } from 'lucide-react';
import { format } from 'date-fns';
import { CATEGORY_COLORS, estimateReadTime } from '@/lib/newsUtils';

export default function ArticleCard({ article, onClick }) {
  const catColor = CATEGORY_COLORS[article.category] || '#3D1C02';
  const dateStr = article.published_at
    ? format(new Date(article.published_at), 'dd/MM/yyyy')
    : format(new Date(article.created_date), 'dd/MM/yyyy');
  const readTime = estimateReadTime(article.content);

  return (
    <button
      onClick={onClick}
      className="w-full bg-card rounded-2xl border border-border overflow-hidden text-left hover:shadow-md transition-shadow"
    >
      {article.thumbnail_url ? (
        <img src={article.thumbnail_url} alt={article.title} className="w-full h-40 object-cover" />
      ) : (
        <div className="w-full h-40" style={{ background: 'linear-gradient(135deg, #3D1C02 0%, #C47A2B 100%)' }} />
      )}

      <div className="p-4">
        <span
          className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white mb-2"
          style={{ backgroundColor: catColor }}
        >
          {article.category}
        </span>

        <h3 className="font-heading font-bold text-sm leading-snug mb-1 line-clamp-2" style={{ color: '#2E9E9A' }}>{article.title}</h3>

        {article.short_description && (
          <p className="text-xs line-clamp-2 mb-3" style={{ color: '#000000' }}>{article.short_description}</p>
        )}

        <div className="flex items-center gap-3 text-[10px]" style={{ color: '#000000' }}>
          <span className="flex items-center gap-1"><User className="w-3 h-3" />{article.author}</span>
          <span>{dateStr}</span>
          <span className="flex items-center gap-1 ml-auto"><Clock className="w-3 h-3" />{readTime} phút đọc</span>
        </div>
      </div>
    </button>
  );
}