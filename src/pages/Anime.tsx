import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Fotter';
import AnimeItem from '../components/AnimeItem';
import '../styles/Anime.css'
import { fetchAnimesByIds } from '../api/shikimori'

// Define TypeScript interface for genre
interface Genre {
  name: string;
}

interface Studios {
  name: string;
}

interface Actors {
  name: string;
}

interface Directors {
  name: string;
}

interface Associated {
  id: number;
}

// Define TypeScript interface for the anime data
interface AnimeData {
  id: number;
  russian: string;
  name: string;
  japanese: string;
  poster: string;
  kind: string;
  countries: string;
  status: string;
  episodes: number;
  released?: string;
  score: number | null;
  genres: Genre[];
  description: string;
  studios: Studios[];
  actors: Actors[];
  directors: Directors[];
  associated?: Associated[];
}

const Anime: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [anime, setAnime] = useState<AnimeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('info');
  const [associatedAnimes, setAssociatedAnimes] = useState<any[]>([]);
  const navigate = useNavigate();

  const getRouteType = () => {
    return anime?.kind || 'anime';
  };

  useEffect(() => {
    const fetchAnimeData = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(`https://api.anitape.fun/db/anime/${id}`);
        if (response.ok) {
          const data: AnimeData = await response.json();
          setAnime(data);
        } else {
          setError(`Anime with id ${id} not found.`);
        }
      } catch (err) {
        setError('Failed to fetch anime data.');
        console.error('Error fetching anime data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnimeData();
  }, [id]);

  useEffect(() => {
    if (!anime?.associated || anime.associated.length === 0) return;

    const loadAssociated = async () => {
      try {
        const ids = anime.associated?.map(a => a.id) || [];
        const data = await fetchAnimesByIds(ids);
        setAssociatedAnimes(data);
      } catch (err) {
        console.error('Ошибка загрузки связанных аниме', err);
      }
    };

    loadAssociated();
  }, [anime]);

  if (loading) {
    return (
      <>
        <Header />
      </>
    );
  }

  if (error || !anime) {
    return <div>{error || 'No anime data available.'}</div>;
  }

  return (
    <>
      <Header />
      <div className='relative'>
        <div style={{ height: '150px' }}></div>
        <div className='anime_background_image'>
          <div className="anime_background_image_dark"></div>
          <div className='anime_background_image_image' style={{ backgroundImage: `url(${anime.poster})` }}></div>
        </div>
        <div className='relative_main'>
          <div className='relative_main_cont_left'>
            <img src={anime.poster} alt={anime.russian} />
            <div className='butt_watch_anime'>Смотреть с первой серии</div>
            <div className='butt_add_history'>Добавить в избранное</div>
            <div className='min_detail_info'>
              <div className='min_detail_info_item'>
                <p className="text-sm font-semibold opacity-80">Год выпуска</p>
                <div>{anime.released ? new Date(anime.released).getFullYear() : 'Год неизвестен'}</div>
              </div>
              <div data-orientation="horizontal" role="none" data-slot="separator" className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px"></div>
              <div className='min_detail_info_item'>
                <p className="text-sm font-semibold opacity-80">Страна</p>
                <div>{anime.countries}</div>
              </div>
              <div data-orientation="horizontal" role="none" data-slot="separator" className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px"></div>
              <div className='min_detail_info_item'>
                <p className="text-sm font-semibold opacity-80">Тип</p>
                <div>{anime.kind}</div>
              </div>
              <div data-orientation="horizontal" role="none" data-slot="separator" className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px"></div>
              <div className='min_detail_info_item'>
                <p className="text-sm font-semibold opacity-80">Статус</p>
                <div>{anime.status}</div>
              </div>
              <div data-orientation="horizontal" role="none" data-slot="separator" className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px"></div>
              <div className='min_detail_info_item'>
                <p className="text-sm font-semibold opacity-80">Эпизоды</p>
                <div>{anime.episodes}</div>
              </div>
            </div>
          </div>
          <div className='relative_main_cont_right'>
            <div className='relative_main_cont_right_top'>
              <div className='anime_top_body_left'>
                <h1>{anime.russian}</h1>
                <div style={{ height: '10px' }}></div>
                <p>{anime.name}</p>
                <p>{anime.japanese}</p>
              </div>
              <div className='anime_top_body_right'>
                {anime.score ?? 'N/A'}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="20px"
                  viewBox="0 -960 960 960"
                  width="20px"
                  fill="#fe9a00"
                >
                  <path d="m668-380 152-130 120 10-176 153 52 227-102-62-46-198Zm-94-292-42-98 46-110 92 217-96-9ZM294-287l126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143ZM173-120l65-281L20-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-340Z" />
                </svg>
              </div>
            </div>
            <div className='tabs_hide_scrollbars'>
              <div className='flex_gap_2'>
                <div 
                  className={`item_flex_gap_2 ${activeTab === 'info' ? 'active_tab' : ''}`}
                  onClick={() => setActiveTab('info')}
                >
                  Информация
                </div>
                <div 
                  className={`item_flex_gap_2 ${activeTab === 'episodes' ? 'active_tab' : ''}`}
                  onClick={() => setActiveTab('episodes')}
                >
                  Эпизоды
                  <div className='item_flex_gap_2_episode'>{anime.episodes}</div>
                </div>
                <div 
                  className={`item_flex_gap_2 ${activeTab === 'comments' ? 'active_tab' : ''}`}
                  onClick={() => setActiveTab('comments')}
                >
                  Комментарии
                </div>
              </div>
            </div>
            <div data-orientation="horizontal" role="none" data-slot="separator" className="bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px"></div>
            <div className='anime_tabs_container'>
              <div className={`anime_tab_content ${activeTab === 'info' ? 'active' : ''}`}>
                <div className='anime_tab_content_undefined'>
                  {anime.genres && anime.genres.length > 0 ? (
                    anime.genres.map((genre, index) => (
                      <div
                        key={index}
                        className='anime_tab_content_undefined_item'
                        onClick={() =>
                          navigate(`/all-releases?genre=${encodeURIComponent(genre.name)}`)
                        }
                        style={{ cursor: 'pointer' }}
                      >
                        {genre.name}
                      </div>
                    ))
                  ) : (
                    <div className='anime_tab_content_undefined_item'>Не указано</div>
                  )}
                </div>
                <div className='anime_tab_content_desc'>
                  <h6>Описание</h6>
                  <p>{anime.description}</p>
                  <div className='anime_tab_content_bott'>
                    <div>
                      <h6>Студия</h6>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {anime.studios && anime.studios.length > 0 ? (
                          anime.studios.map((studios, index) => (
                            <p key={index} style={{ display: 'flex', whiteSpace: 'nowrap', fontSize: '14px' }}>
                              {studios.name}
                            </p>
                          ))
                        ) : (
                          <p>Не указано</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <h6>Актёры</h6>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {anime.actors && anime.actors.length > 0 ? (
                          anime.actors.map((actors, index) => (
                            <p key={index} style={{ display: 'flex', whiteSpace: 'nowrap', fontSize: '14px' }}>
                              {actors.name}
                            </p>
                          ))
                        ) : (
                          <p>Не указано</p>
                        )}
                      </div>
                    </div>
                    <div>
                      <h6>Режиссеры</h6>
                      <div style={{ display: 'flex', gap: '10px' }}>
                        {anime.directors && anime.directors.length > 0 ? (
                          anime.directors.map((directors, index) => (
                            <p key={index} style={{ display: 'flex', whiteSpace: 'nowrap', fontSize: '14px' }}>
                              {directors.name}
                            </p>
                          ))
                        ) : (
                          <p>Не указано</p>
                        )}
                      </div>
                    </div>
                    {associatedAnimes.length > 0 && (
                      <div className="associated_block">
                        <h6>Связанные релизы</h6>

                        <div className='flex select-none min-w-full max-w-full indiana-scroll-container indiana-scroll-container--hide-scrollbars' style={{ margin: "12px 0px"}}>
                          {associatedAnimes.map((item) => (
                            <a href={`/anime/${item.id}`}>
                              <AnimeItem
                                key={item.id}
                                id={item.id}
                                title={item.russian}
                                image={item.poster?.originalUrl}
                                countries="Япония"
                                score={item.score}
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className={`anime_tab_content ${activeTab === 'episodes' ? 'active' : ''}`}>
                <div className='flex flex-col gap-3 w-full'>
                    <div className='items-episodes'>
                      <div>Сезон 1. Эпизод 1</div>
                    </div>
                    <div className='items-episodes'>
                      <div>Сезон 1. Эпизод 2</div>
                    </div>
                    <div className='items-episodes'>
                      <div>Сезон 1. Эпизод 3</div>
                    </div>
                </div>
              </div>
              <div className={`anime_tab_content ${activeTab === 'comments' ? 'active' : ''}`}>
                Комментарии
              </div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ height: '150px' }}></div>
      <Footer />
    </>
  );
};

export default Anime;