import Header from '../components/Header';
import Banner from '../components/Banner';
import AnimeList from '../components/AnimeList';
import Footer from '../components/Fotter';
import UsersList from '../components/UsersList';
import Advertising from '../components/AdvertisingText';

const Welcome = () => {
  return (
    <div>
      <Header />
      <div style={{ height: '80px' }}></div>
      <Banner />
      <AnimeList title="Новинки 2025 года" apiRoute="https://api.anitape.fun/db/anime/year/2025" />
      <UsersList />
      <AnimeList title="Онгоинги" apiRoute="https://api.anitape.fun/db/anime/ongoing" />
      <Advertising />
      <AnimeList title="Экшен" apiRoute="https://api.anitape.fun/db/anime/genre?genre=Экшен" />
      <AnimeList title="Фильмы" apiRoute="https://api.anitape.fun/db/anime/filter?kind=Фильм" />
      <div style={{ height: '80px' }}></div>
      <Footer />
    </div>
  );
};

export default Welcome;