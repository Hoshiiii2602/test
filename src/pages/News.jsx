import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowLeft, Newspaper } from 'lucide-react';
import { Input } from '@/components/ui/input';
import ArticleCard from '@/components/news/ArticleCard.jsx';
import EmptyState from '@/components/shared/EmptyState';

const CATEGORIES = ['Tất cả', 'Tin tức Saynama', 'Chocolate & Sức khỏe', 'Công thức & Ẩm thực', 'Sự kiện'];

export default function News() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');

  const { data: articles = [] } = useQuery({
    queryKey: ['articles-published'],
    queryFn: () => base44.entities.Article.filter({ status: 'published' }, '-created_date'),
  });

  const filtered = useMemo(() => {
    return articles.filter(a => {
      const matchCat = activeCategory === 'Tất cả' || a.category === activeCategory;
      const matchSearch = !search ||
        a.title.toLowerCase().includes(search.toLowerCase()) ||
        (a.short_description || '').toLowerCase().includes(search.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [articles, activeCategory, search]);

  return (
    <div className="max-w-lg mx-auto px-4 pt-6 pb-8" style={{ background: '#DEF6F5', minHeight: '100vh' }}>
      <div className="flex items-center gap-3 mb-5">
        <button onClick={() => navigate(-1)} className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h1 className="font-heading text-xl font-bold">Tin tức 📰</h1>
      </div>

      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Tìm kiếm bài viết..."
          className="pl-9 rounded-xl"
        />
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={activeCategory === cat
              ? { background: '#2E9E9A', color: '#ffffff' }
              : { background: '#f0fdfb', color: '#2E9E9A' }
            }
            className="shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors"
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Newspaper} title="Không có bài viết" description="Thử tìm kiếm hoặc chọn danh mục khác" />
      ) : (
        <div className="space-y-4">
          {filtered.map(article => (
            <ArticleCard key={article.id} article={article} onClick={() => navigate(`/news/${article.id}`)} />
          ))}
        </div>
      )}
    </div>
  );
}