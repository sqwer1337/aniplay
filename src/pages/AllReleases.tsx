import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AnimeItem from '../components/AnimeItem';
import Header from '../components/Header';
import Footer from '../components/Fotter';
import '../styles/AllReleases.css';

interface Anime {
  id: number;
  name: string;
  russian?: string;
  poster: string;
  countries: string;
  score: number | null;
  description?: string;
  genres?: { name: string }[];
  released?: string;
  minimal_age?: string;
  episodes?: number | null;
  viewsCount?: number;
}

const apiRouteMap: { [key: string]: { base: string; param?: string; value?: string } } = {
  'year/2025': { base: 'https://api.anitape.fun/db/anime/year/2025' },
  'ongoing': { base: 'https://api.anitape.fun/db/anime/ongoing' },
  'genre': { base: 'https://api.anitape.fun/db/anime/genre', param: 'genre', value: 'Экшен' },
  'filter': { base: 'https://api.anitape.fun/db/anime/filter', param: 'kind', value: 'Фильм' },
};

const ITEMS_PER_PAGE = 20;

const AllReleases = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const query = new URLSearchParams(location.search);
  const title = query.get('title') || 'Все релизы';
  const type = query.get('type') || '';
  const routeConfig = apiRouteMap[type] || {};
  const apiRoute = routeConfig.base
    ? routeConfig.param && routeConfig.value
      ? `${routeConfig.base}?${routeConfig.param}=${encodeURIComponent(routeConfig.value)}`
      : routeConfig.base
    : '';
  const [animeData, setAnimeData] = useState<Anime[]>([]);
  const [originalAnimeData, setOriginalAnimeData] = useState<Anime[]>([]);
  const [displayedAnime, setDisplayedAnime] = useState<Anime[]>([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [sortByScore, setSortByScore] = useState<'desc' | 'original' | null>(null);
  const [sortByViews, setSortByViews] = useState<'reverse' | 'original' | null>(null);
  const observerRef = useRef<HTMLDivElement | null>(null);

  // Scroll to top on component mount
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Загрузка начальных данных
  useEffect(() => {
    const fetchAnime = async () => {
      try {
        setIsLoading(true);
        setError(null);
        if (!apiRoute) {
          setError('No valid API route for type: ' + type);
          console.error('No valid API route for type:', type);
          return;
        }
        const response = await fetch(apiRoute);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Fetched data:', data);
        const animeArray = Array.isArray(data) ? data : data.data || [];
        if (!animeArray.length) {
          setError('No data found for this type.');
          setHasMore(false);
        } else {
          setAnimeData(animeArray);
          setOriginalAnimeData(animeArray); // Store original data
          setDisplayedAnime(animeArray.slice(0, ITEMS_PER_PAGE));
          setHasMore(animeArray.length > ITEMS_PER_PAGE);
        }
      } catch (error) {
        console.error('Ошибка при загрузке аниме:', error);
        setError(error instanceof Error ? error.message : 'Unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };
    if (apiRoute) {
      fetchAnime();
    }
  }, [apiRoute]);

  // Handle sorting by score
  const handleScoreSort = () => {
    setSortByViews(null); // Reset views sorting
    setSortByScore(prev => {
      const newSort = prev === 'desc' ? 'original' : 'desc';
      let sortedData = [...animeData];

      if (newSort === 'desc') {
        sortedData.sort((a, b) => {
          const scoreA = a.score ?? 0;
          const scoreB = b.score ?? 0;
          return scoreB - scoreA; // Highest to lowest
        });
      } else {
        sortedData = [...originalAnimeData]; // Restore original order
      }

      setAnimeData(sortedData);
      setDisplayedAnime(sortedData.slice(0, page * ITEMS_PER_PAGE));
      return newSort;
    });
  };

  // Handle sorting by views (reverse order)
  const handleViewsSort = () => {
    setSortByScore(null); // Reset score sorting
    setSortByViews(prev => {
      const newSort = prev === 'reverse' ? 'original' : 'reverse';
      let sortedData = [...animeData];

      if (newSort === 'reverse') {
        sortedData = sortedData.reverse(); // Reverse the current order
      } else {
        sortedData = [...originalAnimeData]; // Restore original order
      }

      setAnimeData(sortedData);
      setDisplayedAnime(sortedData.slice(0, page * ITEMS_PER_PAGE));
      return newSort;
    });
  };

  // IntersectionObserver для подгрузки данных
  useEffect(() => {
    if (isLoading || isLoadingMore || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setIsLoadingMore(true);
          setTimeout(() => {
            const nextPage = page + 1;
            const startIndex = page * ITEMS_PER_PAGE;
            const endIndex = startIndex + ITEMS_PER_PAGE;
            const newItems = animeData.slice(startIndex, endIndex);
            setDisplayedAnime((prev) => [...prev, ...newItems]);
            setPage(nextPage);
            setHasMore(endIndex < animeData.length);
            setIsLoadingMore(false);
          }, 500);
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => {
      if (observerRef.current) {
        observer.unobserve(observerRef.current);
      }
    };
  }, [animeData, page, isLoading, isLoadingMore, hasMore]);

  return (
    <>
      <Header />
      <div style={{ height: '50px' }}></div>
      <div className="all-releases min-h-screen bg-gray-900 text-white p-4">
        <h2 className="all-releases_header text-2xl font-bold mb-6">
          {title}
          <div className="icons">
              <span className={`icon cursor-pointer ${sortByScore === 'desc' ? 'active' : ''}`} onClick={handleScoreSort}>
                  <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#ffffff"><path d="m668-380 152-130 120 10-176 153 52 227-102-62-46-198Zm-94-292-42-98 46-110 92 217-96-9ZM294-287l126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143ZM173-120l65-281L20-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-340Z"/></svg>
              </span>
              <span className={`icon cursor-pointer ${sortByViews === 'reverse' ? 'active' : ''}`} onClick={handleViewsSort}>
                  <svg viewBox="0 0 24 24" height="20px" width="20px" xmlns="http://www.w3.org/2000/svg" fill="#ffffff"><path fill="none" d="M0 0h24v24H0V0z"></path><path d="M16 17.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3 5 6.99h3V14h2V6.99h3L9 3zm7 14.01V10h-2v7.01h-3L15 21l4-3.99h-3zM9 3 5 6.99h3V14h2V6.99h3L9 3z"></path></svg>
              </span>
          </div>
        </h2>
        {error && <p className="text-red-500 mb-4">{error}</p>}
        <div className="container-all-releases grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {isLoading ? (
            Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
              <div key={index} className="container-anime-item">
                <div className="anime-item">
                  <div className="anime-poster loading-placeholder"></div>
                  <p className="anime-details text-center loading-placeholder"></p>
                  <p className="anime-title text-center mt-2 loading-placeholder"></p>
                </div>
              </div>
            ))
          ) : (
            displayedAnime.map((anime) => (
              <div key={anime.id} className="container-anime-item">
                <AnimeItem
                  id={anime.id}
                  title={anime.russian || anime.name}
                  image={anime.poster || 'https://via.placeholder.com/150'}
                  countries={anime.countries || 'Не указано'}
                  score={anime.score}
                />
              </div>
            ))
          )}
          {isLoadingMore && (
            Array.from({ length: ITEMS_PER_PAGE }).map((_, index) => (
              <div key={`loading-${index}`} className="container-anime-item">
                <div className="anime-item">
                  <div className="anime-poster loading-placeholder"></div>
                  <p className="anime-details text-center loading-placeholder"></p>
                  <p className="anime-title text-center mt-2 loading-placeholder"></p>
                </div>
              </div>
            ))
          )}
        </div>
        {hasMore && <div ref={observerRef} style={{ height: '20px' }}></div>}
      </div>
      <div style={{ height: '80px' }}></div>
      <Footer />
    </>
  );
};

export default AllReleases;