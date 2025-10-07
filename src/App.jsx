import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, SkipForward, Settings, Moon, Sun, BookmarkPlus, Eye } from 'lucide-react';

const SpeedReader = () => {
  const [article, setArticle] = useState(null);
  const [words, setWords] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wpm, setWpm] = useState(300);
  const [darkMode, setDarkMode] = useState(false);
  const [fontSize, setFontSize] = useState(48);
  const [chunkSize, setChunkSize] = useState(1);
  const [showSettings, setShowSettings] = useState(false);
  const [category, setCategory] = useState('technology');
  const [loading, setLoading] = useState(false);
  const [showFullText, setShowFullText] = useState(false);
  const [bookmarks, setBookmarks] = useState([]);
  const intervalRef = useRef(null);

  const categories = [
    { value: 'technology', label: 'Technology' },
    { value: 'science', label: 'Science' },
    { value: 'business', label: 'Business' },
    { value: 'health', label: 'Health' },
    { value: 'sports', label: 'Sports' }
  ];

  const fetchArticle = async () => {
    setLoading(true);
    setIsPlaying(false);
    setCurrentIndex(0);
    
    try {
      // Using DEV.to API (no auth required)
      const tag = category === 'technology' ? 'javascript' : 
                  category === 'science' ? 'datascience' :
                  category === 'business' ? 'career' :
                  category === 'health' ? 'productivity' : 'discuss';
      
      const response = await fetch(`https://dev.to/api/articles?tag=${tag}&per_page=20`);
      const articles = await response.json();
      
      if (articles && articles.length > 0) {
        const randomArticle = articles[Math.floor(Math.random() * articles.length)];
        
        // Fetch full article content
        const articleResponse = await fetch(`https://dev.to/api/articles/${randomArticle.id}`);
        const fullArticle = await articleResponse.json();
        
        setArticle({
          title: fullArticle.title,
          author: fullArticle.user.name,
          source: 'DEV Community',
          text: fullArticle.body_markdown || fullArticle.description,
          url: fullArticle.url
        });
        
        // Parse text into words
        const text = fullArticle.body_markdown || fullArticle.description;
        const wordArray = text
          .replace(/[#*`_]/g, '') // Remove markdown
          .split(/\s+/)
          .filter(w => w.length > 0);
        setWords(wordArray);
      }
    } catch (error) {
      // Fallback content
      const fallbackText = "Speed reading is a technique that allows you to read faster while maintaining comprehension. The RSVP method displays words sequentially at a fixed point, eliminating eye movement and reducing subvocalization. Studies show that trained speed readers can achieve speeds of 600-1000 words per minute. The optimal recognition point in each word helps your brain process text more efficiently. Practice regularly to improve your reading speed and comprehension.";
      
      setArticle({
        title: "Introduction to Speed Reading",
        author: "Speed Reading Team",
        source: "Demo Content",
        text: fallbackText
      });
      
      setWords(fallbackText.split(/\s+/));
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchArticle();
  }, []);

  useEffect(() => {
    if (isPlaying && words.length > 0) {
      const delay = (60000 / wpm) * chunkSize;
      
      intervalRef.current = setInterval(() => {
        setCurrentIndex(prev => {
          const next = prev + chunkSize;
          if (next >= words.length) {
            setIsPlaying(false);
            return prev;
          }
          return next;
        });
      }, delay);
      
      return () => clearInterval(intervalRef.current);
    }
  }, [isPlaying, wpm, chunkSize, words.length]);

  const togglePlay = () => {
    if (currentIndex >= words.length - 1) {
      setCurrentIndex(0);
    }
    setIsPlaying(!isPlaying);
  };

  const getCurrentChunk = () => {
    const chunk = words.slice(currentIndex, currentIndex + chunkSize).join(' ');
    return chunk;
  };

  const highlightORP = (word) => {
    const orpIndex = Math.floor(word.length / 3);
    return (
      <>
        <span>{word.slice(0, orpIndex)}</span>
        <span className="text-red-500 font-bold">{word[orpIndex]}</span>
        <span>{word.slice(orpIndex + 1)}</span>
      </>
    );
  };

  const progress = words.length > 0 ? (currentIndex / words.length) * 100 : 0;
  const wordsRemaining = words.length - currentIndex;
  const timeRemaining = Math.ceil((wordsRemaining / wpm) * 60);

  const addBookmark = () => {
    if (article && !bookmarks.find(b => b.title === article.title)) {
      setBookmarks([...bookmarks, article]);
    }
  };

  const bgColor = darkMode ? 'bg-gray-900' : 'bg-gray-50';
  const textColor = darkMode ? 'text-gray-100' : 'text-gray-900';
  const cardBg = darkMode ? 'bg-gray-800' : 'bg-white';

  if (showFullText && article) {
    return (
      <div className={`min-h-screen ${bgColor} ${textColor} p-8`}>
        <div className="max-w-3xl mx-auto">
          <button
            onClick={() => setShowFullText(false)}
            className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Back to Reader
          </button>
          <h1 className="text-3xl font-bold mb-2">{article.title}</h1>
          <p className="text-sm opacity-70 mb-6">By {article.author} - {article.source}</p>
          <div className="whitespace-pre-wrap leading-relaxed">{article.text}</div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${bgColor} ${textColor} transition-colors duration-300`}>
      {/* Header */}
      <div className={`${cardBg} shadow-lg p-4`}>
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold">Speed Reader</h1>
          <div className="flex gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} hover:opacity-80`}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`p-2 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-200'} hover:opacity-80`}
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-8">
        {/* Article Info */}
        {article && (
          <div className={`${cardBg} rounded-lg shadow-lg p-6 mb-6`}>
            <div className="flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold mb-2">{article.title}</h2>
                <p className="text-sm opacity-70">
                  By {article.author} - {article.source} | {words.length} words
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={addBookmark}
                  className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  title="Bookmark"
                >
                  <BookmarkPlus size={20} />
                </button>
                <button
                  onClick={() => setShowFullText(true)}
                  className="p-2 bg-green-500 text-white rounded hover:bg-green-600"
                  title="View Full Text"
                >
                  <Eye size={20} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Settings Panel */}
        {showSettings && (
          <div className={`${cardBg} rounded-lg shadow-lg p-6 mb-6`}>
            <h3 className="text-xl font-bold mb-4">Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block mb-2 font-semibold">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full p-2 rounded border ${darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'}`}
                >
                  {categories.map(cat => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block mb-2 font-semibold">Font Size: {fontSize}px</label>
                <input
                  type="range"
                  min="24"
                  max="72"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block mb-2 font-semibold">Speed: {wpm} WPM</label>
                <input
                  type="range"
                  min="200"
                  max="1000"
                  step="50"
                  value={wpm}
                  onChange={(e) => setWpm(Number(e.target.value))}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block mb-2 font-semibold">Chunk Size: {chunkSize} word(s)</label>
                <input
                  type="range"
                  min="1"
                  max="3"
                  value={chunkSize}
                  onChange={(e) => setChunkSize(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </div>
        )}

        {/* Reader Display */}
        <div className={`${cardBg} rounded-lg shadow-lg p-12 mb-6`}>
          <div className="flex items-center justify-center" style={{ minHeight: '300px' }}>
            {loading ? (
              <div className="text-2xl">Loading article...</div>
            ) : words.length > 0 ? (
              <div
                className="font-mono text-center"
                style={{ fontSize: `${fontSize}px` }}
              >
                {chunkSize === 1 ? highlightORP(getCurrentChunk()) : getCurrentChunk()}
              </div>
            ) : (
              <div className="text-xl">No article loaded</div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className={`w-full h-2 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'} rounded-full overflow-hidden`}>
            <div
              className="h-full bg-blue-500 transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between mt-2 text-sm opacity-70">
            <span>{currentIndex} / {words.length} words</span>
            <span>{timeRemaining}s remaining</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-center gap-4">
          <button
            onClick={togglePlay}
            className="px-8 py-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 flex items-center gap-2 text-lg"
            disabled={loading || words.length === 0}
          >
            {isPlaying ? <Pause size={24} /> : <Play size={24} />}
            {isPlaying ? 'Pause' : currentIndex >= words.length - 1 ? 'Restart' : 'Start'}
          </button>
          <button
            onClick={fetchArticle}
            className="px-8 py-4 bg-green-500 text-white rounded-lg hover:bg-green-600 flex items-center gap-2 text-lg"
            disabled={loading}
          >
            <SkipForward size={24} />
            New Article
          </button>
        </div>

        {/* Bookmarks */}
        {bookmarks.length > 0 && (
          <div className={`${cardBg} rounded-lg shadow-lg p-6 mt-6`}>
            <h3 className="text-xl font-bold mb-4">Bookmarks ({bookmarks.length})</h3>
            <div className="space-y-2">
              {bookmarks.map((bm, idx) => (
                <div key={idx} className={`p-3 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <div className="font-semibold">{bm.title}</div>
                  <div className="text-sm opacity-70">{bm.author} - {bm.source}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SpeedReader;