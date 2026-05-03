import { useState, useEffect } from 'react';
import '../styles/Footer.css';

const Footer = () => {
  const [userCount, setUserCount] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserCount = async () => {
      try {
        const response = await fetch('https://api.anitape.fun/api/users/count');
        if (!response.ok) {
          throw new Error('Не удалось получить данные о количестве пользователей');
        }
        const data = await response.json();
        setUserCount(data.count);
      } catch (err: unknown) {
        // Safely handle the error
        const errorMessage = err instanceof Error ? err.message : 'Неизвестная ошибка';
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUserCount();
  }, []);

  return (
    <footer>
      <div className="footer">
        <div className='container-fotter-left'>
          <span className='logo-footer'>anitape.fun</span>
          <p className='desc-footer'>Современная и удобная смотрелка анимешки в 4K 'х*й там' с сырым кодом и багами. Только человек, который неуважает себя и свои глаза будет тут смотреть что-то 'люблю каждого из вас'. Пока...</p>
          <p className='desc-footer'>anitape.fun © 2024 — 2025</p>
        </div>
        <div className='container-fotter-right'>
          <span className='logo-docs'>Документы</span>
          <a href="/agreement">Пользовательское соглашение</a>
          <a href="/privacypolicy">Политика конфиденциальности</a>
          <a href="/publicoffer">Публичная оферта</a>
          <p className='logo-col-users'>
            Кол-во пользователей: {isLoading ? 'Загрузка...' : error ? 'Ошибка' : userCount}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;