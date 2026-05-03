import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import AnimeItem from './AnimeItem';
import '../styles/AnimeList.css';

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
}

interface AnimeListProps {
  title: string;
  apiRoute: string;
}

const SCROLL_AMOUNT = 300;
const MAX_ITEMS = 20;

const AnimeList = ({ title, apiRoute }: AnimeListProps) => {
  const navigate = useNavigate();
  const [animeData, setAnimeData] = useState<Anime[]>([]);
  const [selectedAnime, setSelectedAnime] = useState<Anime | null>(null);
  const [isFading, setIsFading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const carouselWrapperRef = useRef<HTMLDivElement>(null);
  const leftArrowRef = useRef<HTMLButtonElement>(null);
  const rightArrowRef = useRef<HTMLButtonElement>(null);
  const animeClickedRef = useRef(false);

  useEffect(() => {
    const fetchAnime = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await fetch(apiRoute);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        console.log('Fetched data:', data); // Лог для отладки
        const animeArray = Array.isArray(data) ? data : data.data || [];
        if (!animeArray.length) {
          setError('No data found for this type.');
        } else {
          setAnimeData(animeArray);
        }
      } catch (error) {
        console.error('Ошибка при загрузке аниме:', error);
        setError(error instanceof Error ? error.message : 'Unknown error occurred');
      } finally {
        setIsLoading(false);
      }
    };
    fetchAnime();
  }, [apiRoute]);

  const limitedAnimeData = animeData.slice(0, MAX_ITEMS);

  const scrollLeft = () => {
    containerRef.current?.scrollBy({ left: -SCROLL_AMOUNT, behavior: 'smooth' });
  };

  const scrollRight = () => {
    containerRef.current?.scrollBy({ left: SCROLL_AMOUNT, behavior: 'smooth' });
  };

  const handleRightClick = (e: React.MouseEvent) => {
    e.preventDefault();
    const scrollAmount = e.clientX < window.innerWidth / 2 ? -SCROLL_AMOUNT : SCROLL_AMOUNT;
    containerRef.current?.scrollBy({ left: scrollAmount, behavior: 'smooth' });
  };

  const handleAnimeClick = (anime: Anime) => {
    animeClickedRef.current = true;
    if (selectedAnime?.id === anime.id) return;
    setIsFading(true);
    setTimeout(() => {
      setSelectedAnime(anime);
      setIsFading(false);
    }, 300);
  };

  useEffect(() => {
    if (selectedAnime && modalRef.current) {
      const { top } = modalRef.current.getBoundingClientRect();
      window.scrollTo({
        top: top + window.scrollY - window.innerHeight / 2,
        behavior: 'smooth',
      });
    }
  }, [selectedAnime]);

  const closeModal = () => {
    if (modalRef.current) {
      modalRef.current.classList.remove('active');
      setTimeout(() => {
        setSelectedAnime(null);
        setIsFading(false);
      }, 400);
    } else {
      setSelectedAnime(null);
    }
  };

  useEffect(() => {
    const checkScroll = () => {
      if (!containerRef.current || !leftArrowRef.current || !rightArrowRef.current) return;
      const { scrollLeft, scrollWidth, clientWidth } = containerRef.current;
      leftArrowRef.current.classList.toggle('hidden', scrollLeft <= 0);
      rightArrowRef.current.classList.toggle('hidden', scrollLeft + clientWidth >= scrollWidth - 1);
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('scroll', checkScroll);
      container.addEventListener('wheel', checkScroll);
      checkScroll();
      return () => {
        container.removeEventListener('scroll', checkScroll);
        container.removeEventListener('wheel', checkScroll);
      };
    }
  }, [animeData]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (animeClickedRef.current) {
        animeClickedRef.current = false;
        return;
      }

      const target = event.target as Node;
      const clickedInsideModal = modalRef.current?.contains(target);
      const clickedInsideCarousel = carouselWrapperRef.current?.contains(target);

      if (!clickedInsideModal && !clickedInsideCarousel) {
        closeModal();
      }
    };

    if (selectedAnime) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [selectedAnime]);

  // Формирование type для навигации
  const getRouteType = () => {
    const baseRoute = apiRoute.replace('https://api.anitape.fun/db/anime/', '');
    if (baseRoute.includes('year/2025')) return 'year/2025';
    if (baseRoute.includes('ongoing')) return 'ongoing';
    if (baseRoute.includes('genre?genre=Экшен')) return 'genre';
    if (baseRoute.includes('filter?kind=Фильм')) return 'filter';
    return '';
  };

  return (
    <div className="container">
      <h2 className="text-xl font-bold mb-4" style={{ display: 'flex', alignItems: 'center' }}>
        {title}
        <button className='container_anime-list_butt' onClick={() => navigate(`/all-releases?title=${encodeURIComponent(title)}&type=${encodeURIComponent(getRouteType())}`)}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="24"
            viewBox="0 -960 960 960"
            width="24"
            fill="#fff"
            style={{ transform: 'rotate(180deg)' }}
          >
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
          </svg>
        </button>
      </h2>
      {error && <p className="text-red-500 mb-4">{error}</p>}
      <div className="carousel-wrapper" onContextMenu={handleRightClick} ref={carouselWrapperRef}>
        <button
          className="nav-arrow left"
          onClick={scrollLeft}
          ref={leftArrowRef}
          aria-label="Прокрутить влево"
        >
          <svg xmlns="http://www.w3.org/2000/svg" height="28" viewBox="0 -960 960 960" width="28" fill="#fff">
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
          </svg>
        </button>

        <div className="container-item" ref={containerRef}>
          {isLoading ? (
            Array.from({ length: MAX_ITEMS }).map((_, index) => (
              <div key={index} className="container-anime-item">
                <div className="anime-item">
                  <div className="anime-poster loading-placeholder"></div>
                  <p className="anime-details text-center loading-placeholder"></p>
                  <p className="anime-title text-center mt-2 loading-placeholder"></p>
                </div>
              </div>
            ))
          ) : (
            limitedAnimeData.map((anime) => (
              <div
                onClick={() => handleAnimeClick(anime)}
                key={anime.id}
                className={selectedAnime?.id === anime.id ? 'container-anime-item active' : 'container-anime-item'}
              >
                <AnimeItem
                  id={anime.id}
                  title={anime.russian || anime.name}
                  image={anime.poster}
                  countries={anime.countries}
                  score={anime.score}
                />
              </div>
            ))
          )}
          {!isLoading && animeData.length > MAX_ITEMS && (
            <div className="show-all-wrapper">
              <button
                className="show-all-button"
                onClick={() => navigate(`/all-releases?title=${encodeURIComponent(title)}&type=${encodeURIComponent(getRouteType())}`)}
              >
                <span className="arrow-circle">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="28"
                    viewBox="0 -960 960 960"
                    width="28"
                    fill="#fff"
                    style={{ transform: 'rotate(180deg)' }}
                  >
                    <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
                  </svg>
                </span>
                Показать все
              </button>
            </div>
          )}
        </div>

        <button
          className="nav-arrow right"
          onClick={scrollRight}
          ref={rightArrowRef}
          aria-label="Прокрутить вправо"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="28"
            viewBox="0 -960 960 960"
            width="28"
            fill="#fff"
            style={{ transform: 'rotate(180deg)' }}
          >
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
          </svg>
        </button>
      </div>

      <div className={`modal-wrapper ${selectedAnime ? 'active' : ''}`} ref={modalRef}>
        <div className="modal-content">
          <button
            className="modal-close"
            onClick={closeModal}
            aria-label="Закрыть модальное окно"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              height="24px"
              viewBox="0 -960 960 960"
              width="24px"
              fill="#ffffff"
            >
              <path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" />
            </svg>
          </button>
          {selectedAnime && (
            <div className={`modal-body ${isFading ? 'fade' : ''}`}>
              <img
                src={selectedAnime.poster}
                alt={selectedAnime.russian || selectedAnime.name}
                className="modal-poster"
              />
              <div className="shadow"></div>
              <div className="modal-details">
                <h3 className="modal-title">{selectedAnime.russian || selectedAnime.name}</h3>
                <p className="modal-info">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    height="15px"
                    viewBox="0 -960 960 960"
                    width="15"
                    fill="#ffffff"
                  >
                    <path d="m668-380 152-130 120 10-176 153 52 227-102-62-46-198Zm-94-292-42-98 46-110 92 217-96-9ZM294-287l126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143ZM173-120l65-281L20-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-340Z" />
                  </svg>
                  {selectedAnime.score ?? 'N/A'} ·{' '}
                  {selectedAnime.episodes ? `${selectedAnime.episodes} эп` : 'Эпизоды отсутствуют'} ·{' '}
                  {selectedAnime.released ? new Date(selectedAnime.released).getFullYear() : 'Год неизвестен'} ·{' '}
                  {selectedAnime.countries || 'Страна неизвестна'} ·{' '}
                  {selectedAnime.genres?.map((g) => g.name).join(', ') || 'Жанры отсутствуют'} ·{' '}
                  {selectedAnime.minimal_age ? `${selectedAnime.minimal_age}+` : 'Возраст отсутствует'}
                </p>
                <p className="modal-description">{selectedAnime.description ?? 'Описание отсутствует'}</p>
                <div className="modal-butt" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <button className="watch-btn">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      height="22px"
                      viewBox="0 -960 960 960"
                      width="22px"
                      fill="#000000"
                    >
                      <path d="M320-200v-560l440 280-440 280Zm80-280Zm0 134 210-134-210-134v268Z" />
                    </svg>
                    СМОТРЕТЬ 1.эп
                  </button>
                  <a href={`/anime/${selectedAnime.id}`}>
                    <button className="details-btn">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        height="20px"
                        viewBox="0 -960 960 960"
                        width="20px"
                        fill="#ffffff"
                      >
                        <path d="M440-280h80v-240h-80v240Zm40-320q17 0 28.5-11.5T520-640q0-17-11.5-28.5T480-680q-17 0-28.5 11.5T440-640q0 17 11.5 28.5T480-600Zm0 520q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Z" />
                      </svg>
                      Подробнее
                    </button>
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnimeList;