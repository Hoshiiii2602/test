import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Share2, Clock, User, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import ArticleCard from '@/components/news/ArticleCard.jsx';
import { CATEGORY_COLORS, estimateReadTime } from '@/lib/newsUtils';

export default function NewsDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: articles = [], isLoading } = useQuery({
    queryKey: ['articles-published'],
    queryFn: () => base44.entities.Article.filter({ status: 'published' }, '-published_at'),
  });

  const article = articles.find(a => a.id === id);
  const related = articles.filter(a => a.id !== id && a.category === article?.category).slice(0, 3);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Đã sao chép liên kết!');
  };

  if (isLoading) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-6">
        <div className="h-48 bg-muted rounded-2xl animate-pulse mb-4" />
        <div className="h-6 bg-muted rounded animate-pulse mb-2" />
        <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
      </div>
    );
  }

  if (!article) {
    return (
      <div className="max-w-lg mx-auto px-4 pt-20 text-center">
        <p className="text-muted-foreground">Bài viết không tồn tại.</p>
        <button onClick={() => navigate('/news')} className="mt-4 text-secondary font-semibold text-sm">← Quay lại tin tức</button>
      </div>
    );
  }

  const catColor = CATEGORY_COLORS[article.category] || '#3D1C02';
  const dateStr = article.published_at
    ? format(new Date(article.published_at), 'dd/MM/yyyy')
    : format(new Date(article.created_date), 'dd/MM/yyyy');
  const readTime = estimateReadTime(article.content);

  return (
    <div className="max-w-lg mx-auto pb-12">
      <div className="flex items-center justify-between px-4 pt-6 mb-4">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <button onClick={handleShare} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <Share2 className="w-4 h-4" />
        </button>
      </div>

      {article.thumbnail_url ? (
        <img src={article.thumbnail_url} alt={article.title} className="w-full h-52 object-cover" />
      ) : (
        <div className="w-full h-52" style={{ background: 'linear-gradient(135deg, #3D1C02 0%, #C47A2B 100%)' }} />
      )}

      <div className="px-4 pt-5">
        <span
          className="inline-block px-3 py-1 rounded-full text-xs font-bold text-white mb-3"
          style={{ backgroundColor: catColor }}
        >
          {article.category}
        </span>

        <h1 className="font-heading text-2xl font-bold leading-tight mb-3">{article.title}</h1>

        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground mb-6 pb-4 border-b border-border">
          <span className="flex items-center gap-1"><User className="w-3 h-3" />{article.author}</span>
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{dateStr}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{readTime} phút đọc</span>
        </div>

        <div
          className="text-sm leading-relaxed text-foreground prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: article.content }}
        />

        {related.length > 0 && (
          <div className="mt-10">
            <h3 className="font-heading font-bold text-base mb-4">Bài viết liên quan</h3>
            <div className="space-y-4">
              {related.map(a => (
                <ArticleCard key={a.id} article={a} onClick={() => navigate(`/news/${a.id}`)} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}