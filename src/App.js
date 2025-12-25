import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, ExternalLink, Calendar, User, Tag, FileText, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

const ArticleDashboard = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [expandedArticle, setExpandedArticle] = useState(null);

  const API_URL = 'http://127.0.0.1:8000/api';

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/articles`);
      if (!response.ok) throw new Error('Failed to fetch articles');
      const data = await response.json();
      
      // Parse tags if they're JSON strings
      const articlesWithParsedTags = (data.data || []).map(article => ({
        ...article,
        tags: parseTags(article.tags)
      }));
      
      setArticles(articlesWithParsedTags);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to parse tags
  const parseTags = (tags) => {
    if (!tags) return [];
    if (Array.isArray(tags)) return tags;
    
    try {
      const parsed = JSON.parse(tags);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  };

  const isOptimized = (article) => {
    return article.title?.includes('Optimized') || 
           article.author === 'AI Content Optimizer' ||
           article.tags?.includes('AI-Optimized');
  };

  const filteredArticles = articles
    .filter(article => {
      const matchesSearch = article.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          article.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          article.author?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesFilter = filter === 'all' || 
                          (filter === 'optimized' && isOptimized(article)) ||
                          (filter === 'original' && !isOptimized(article));
      
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => b.id - a.id);

  const toggleExpand = (articleId) => {
    setExpandedArticle(expandedArticle === articleId ? null : articleId);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <RefreshCw className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
          <p className="text-lg text-gray-700">Loading articles...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full">
          <div className="text-red-500 text-center mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-xl font-bold mb-2">Connection Error</h2>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={fetchArticles}
              className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <header className="bg-white shadow-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-8 h-8 text-indigo-600" />
                Article Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                {filteredArticles.length} articles found
              </p>
            </div>
            <button
              onClick={fetchArticles}
              className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition shadow-md"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search articles by title, content, or author..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2">
              {['all', 'original', 'optimized'].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType)}
                  className={`px-4 py-2 rounded-lg font-medium transition capitalize ${
                    filter === filterType
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filterType}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredArticles.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No articles found</h3>
            <p className="text-gray-500">Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                isOptimized={isOptimized(article)}
                isExpanded={expandedArticle === article.id}
                onToggleExpand={() => toggleExpand(article.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ArticleCard = ({ article, isOptimized, isExpanded, onToggleExpand }) => {
  const truncateText = (text, maxLength) => {
    if (!text) return 'No description available';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  const tags = Array.isArray(article.tags) ? article.tags : [];

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col relative">
      {article.image_url && (
        <div className="h-48 bg-gray-200 overflow-hidden">
          <img
            src={article.image_url}
            alt={article.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = 'none';
            }}
          />
        </div>
      )}

      {isOptimized && (
        <div className="absolute top-4 right-4">
          <span className="flex items-center gap-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
            <Sparkles className="w-3 h-3" />
            AI Optimized
          </span>
        </div>
      )}

      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-indigo-600 transition">
          {article.title || 'Untitled Article'}
        </h3>

        <p className="text-gray-600 mb-4 flex-1">
          {isExpanded 
            ? article.description 
            : truncateText(article.description, 150)}
        </p>

        {article.description && article.description.length > 150 && (
          <button
            onClick={onToggleExpand}
            className="text-indigo-600 hover:text-indigo-800 font-medium text-sm flex items-center gap-1 mb-4"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Read More
              </>
            )}
          </button>
        )}

        <div className="space-y-2 mb-4">
          {article.author && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>{article.author}</span>
            </div>
          )}
          
          {article.published_date && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4" />
              <span>{new Date(article.published_date).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="flex items-center gap-1 bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs"
              >
                <Tag className="w-3 h-3" />
                {tag}
              </span>
            ))}
            {tags.length > 3 && (
              <span className="text-gray-500 text-xs py-1">
                +{tags.length - 3} more
              </span>
            )}
          </div>
        )}

        <div className="flex gap-2 mt-auto pt-4 border-t border-gray-100">
          {article.url && (
            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium"
            >
              <ExternalLink className="w-4 h-4" />
              View Article
            </a>
          )}
        </div>
      </div>
    </div>
  );
};

export default ArticleDashboard;