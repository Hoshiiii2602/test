import React, { useState, useRef } from 'react';
import { Search, RefreshCw, CheckCircle, ExternalLink, Loader2, Music, RotateCcw } from 'lucide-react';

const YOUTUBE_API_KEY = 'AIzaSyBB6a8SE-BerlDPcJtpOAboTcBhDbMCu1c';

const searchSongs = async (query) => {
  if (!query || query.trim().length < 2) return [];
  console.log('searchSongs called with:', query);
  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/search');
    url.searchParams.set('part', 'snippet');
    url.searchParams.set('q', query.trim() + ' audio');
    url.searchParams.set('type', 'video');
    url.searchParams.set('videoCategoryId', '10');
    url.searchParams.set('maxResults', '5');
    url.searchParams.set('key', YOUTUBE_API_KEY);
    url.searchParams.set('regionCode', 'VN');
    console.log('API URL:', url.toString());

    const response = await fetch(url.toString(), {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
    });
    console.log('Response status:', response.status);

    if (!response.ok) {
      console.error('YouTube HTTP error:', response.status);
      return [];
    }

    const data = await response.json();
    console.log('Data items:', data.items?.length);

    if (!data.items || data.items.length === 0) return [];

    return data.items
      .filter(item => item.id?.videoId)
      .map(item => ({
        videoId: item.id.videoId,
        title: item.snippet?.title || 'Unknown',
        artist: item.snippet?.channelTitle || '',
        thumbnail: item.snippet?.thumbnails?.medium?.url
          || item.snippet?.thumbnails?.default?.url
          || '',
      }));
  } catch (error) {
    console.error('searchSongs error:', error);
    return [];
  }
};

// Loading skeleton
const SearchSkeleton = () => (
  <div className="rounded-xl overflow-hidden border border-[#EDE4D8]">
    {[1, 2, 3].map(i => (
      <div key={i} style={{
        display: 'flex', gap: 10, padding: '10px 12px',
        borderBottom: i < 3 ? '1px solid #F0E8DD' : 'none',
        background: '#fff',
      }}>
        <div style={{ width: 48, height: 48, borderRadius: 6, background: '#F0E6D9', flexShrink: 0 }} className="skeleton-warm" />
        <div style={{ flex: 1 }}>
          <div style={{ height: 13, background: '#F0E6D9', borderRadius: 4, marginBottom: 6, width: '70%' }} className="skeleton-warm" />
          <div style={{ height: 11, background: '#F0E6D9', borderRadius: 4, width: '45%' }} className="skeleton-warm" />
        </div>
      </div>
    ))}
  </div>
);

// Song card
function SongCard({ song, onSelect, isLast }) {
  return (
    <div
      onClick={() => onSelect(song)}
      style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '10px 12px', cursor: 'pointer',
        borderBottom: isLast ? 'none' : '1px solid #F0E8DD',
        background: '#FFFFFF', transition: 'background 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = '#FEF8F0'}
      onMouseLeave={e => e.currentTarget.style.background = '#FFFFFF'}
    >
      <div style={{ width: 52, height: 52, borderRadius: 6, overflow: 'hidden', flexShrink: 0, background: '#F5EDE0' }}>
        {song.thumbnail
          ? <img src={song.thumbnail} alt={song.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => { e.target.style.display = 'none'; }} />
          : <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Music style={{ width: 20, height: 20, color: '#C8832A' }} /></div>
        }
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ fontSize: 13, fontWeight: 600, color: '#1E0F00', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{song.title}</p>
        <p style={{ fontSize: 11, color: '#B08D6A', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', margin: 0 }}>{song.artist}</p>
      </div>
    </div>
  );
}

export default function SongPicker({ selectedSong, onSelect }) {
  const [showSection, setShowSection] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [searched, setSearched] = useState(false);
  const searchTimerRef = useRef(null);

  const handleSearchInput = (value) => {
    setSearchQuery(value);
    setSearchError(false);

    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);

    if (!value || value.trim().length < 2) {
      setSearchResults([]);
      setSearchLoading(false);
      setSearched(false);
      return;
    }

    setSearchLoading(true);

    searchTimerRef.current = setTimeout(async () => {
      try {
        const results = await searchSongs(value.trim());
        setSearchResults(results);
        setSearchError(results.length === 0);
      } catch (e) {
        console.error(e);
        setSearchError(true);
        setSearchResults([]);
      } finally {
        setSearched(true);
        setSearchLoading(false);
      }
    }, 700);
  };

  const handleRetry = async () => {
    if (!searchQuery || searchQuery.trim().length < 2) return;
    setSearchLoading(true);
    setSearchError(false);
    setSearched(false);
    try {
      const results = await searchSongs(searchQuery.trim());
      setSearchResults(results);
      setSearchError(results.length === 0);
    } catch {
      setSearchError(true);
    } finally {
      setSearched(true);
      setSearchLoading(false);
    }
  };

  const handleToggle = () => {
    const next = !showSection;
    setShowSection(next);
    if (!next) { onSelect(null); setSearchQuery(''); setSearchResults([]); setSearched(false); setSearchError(false); }
  };

  const handleSelect = (song) => {
    onSelect(song);
    setSearchResults([]);
    setSearched(false);
  };

  const handleReset = () => {
    onSelect(null);
    setSearchQuery('');
    setSearchResults([]);
    setSearched(false);
    setSearchError(false);
  };

  const showIdle = !searchLoading && !searched && (!searchQuery || searchQuery.trim().length < 2);
  const showTyping = !searchLoading && !searched && searchQuery.length === 1;
  const showNoResults = !searchLoading && searched && searchResults.length === 0 && !searchError;
  const showError = !searchLoading && searchError;
  const showResults = !searchLoading && !searchError && searchResults.length > 0;

  return (
    <div>
      <button
        type="button"
        onClick={handleToggle}
        className="flex items-center gap-2 text-sm font-medium hover:opacity-80 transition-opacity mb-2"
        style={{ color: '#C8832A' }}
      >
        <Music className="w-4 h-4" />
        <span>{showSection ? 'Ẩn chọn bài hát' : 'Thêm bài hát tặng kèm'}</span>
        <span style={{ color: '#B08D6A', fontWeight: 400 }}>(tùy chọn)</span>
        <span className="ml-1 text-xs" style={{ color: '#B08D6A' }}>{showSection ? '▲' : '▼'}</span>
      </button>

      {showSection && (
        <div className="rounded-xl p-4 space-y-3" style={{ border: '1.5px solid #C8832A', background: '#FEF8F0' }}>
          <p className="text-sm font-semibold flex items-center gap-2" style={{ color: '#1E0F00' }}>
            <Music className="w-4 h-4" style={{ color: '#C8832A' }} /> Chọn bài hát tặng kèm
          </p>

          {selectedSong ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-green-700 font-semibold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Đã chọn:</span>
              </div>
              <div className="flex items-center gap-3 bg-white rounded-xl p-3 border border-[#EDE4D8]">
                {selectedSong.thumbnail
                  ? <img src={selectedSong.thumbnail} alt="" style={{ width: 52, height: 52, borderRadius: 6, objectFit: 'cover', flexShrink: 0 }} />
                  : <div style={{ width: 52, height: 52, borderRadius: 6, background: '#F5EDE0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Music style={{ width: 20, height: 20, color: '#C8832A' }} />
                    </div>
                }
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold truncate" style={{ color: '#1E0F00' }}>{selectedSong.title}</p>
                  <p className="text-[11px] truncate" style={{ color: '#B08D6A' }}>{selectedSong.artist}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <a
                  href={selectedSong.videoId ? `https://www.youtube.com/watch?v=${selectedSong.videoId}` : `https://www.youtube.com/results?search_query=${encodeURIComponent(selectedSong.title + ' ' + selectedSong.artist)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg"
                  style={{ border: '1px solid #C8832A', color: '#C8832A' }}
                >
                  <ExternalLink className="w-3 h-3" /> YouTube
                </a>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-[#EDE4D8]"
                  style={{ color: '#B08D6A' }}
                >
                  <RefreshCw className="w-3 h-3" /> Đổi bài khác
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: '#B08D6A' }} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchInput(e.target.value)}
                  placeholder="Nhập tên bài hát..."
                  className="w-full pl-9 pr-10 py-2.5 text-sm rounded-lg outline-none bg-white transition-colors"
                  style={{ border: '1.5px solid #C8832A' }}
                  autoComplete="off"
                />
                {searchLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 animate-spin" style={{ color: '#C8832A' }} />}
              </div>

              {showIdle && (
                <p className="text-xs italic text-center py-1" style={{ color: '#B08D6A' }}>
                  Nhập tên bài hát hoặc ca sĩ để tìm kiếm
                </p>
              )}

              {showTyping && (
                <p className="text-xs italic text-center py-1" style={{ color: '#B08D6A' }}>
                  Tiếp tục nhập...
                </p>
              )}

              {searchLoading && <SearchSkeleton />}

              {showResults && (
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: '#B08D6A' }}>Kết quả — nhấn để chọn:</p>
                  <div className="rounded-xl overflow-hidden border border-[#EDE4D8]">
                    {searchResults.map((song, i) => (
                      <SongCard key={song.videoId || i} song={song} onSelect={handleSelect} isLast={i === searchResults.length - 1} />
                    ))}
                  </div>
                </div>
              )}

              {showNoResults && (
                <div className="text-center py-4">
                  <div style={{ fontSize: 13, color: '#B08D6A' }}>Không tìm thấy. Thử tên khác nhé 🎵</div>
                </div>
              )}

              {showError && (
                <div className="text-center py-3 space-y-2">
                  <p className="text-xs" style={{ color: '#E05252' }}>Lỗi tìm kiếm. Thử lại sau.</p>
                  <button
                    type="button"
                    onClick={handleRetry}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg"
                    style={{ border: '1px solid #C8832A', color: '#C8832A' }}
                  >
                    <RotateCcw className="w-3 h-3" /> Thử lại
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}