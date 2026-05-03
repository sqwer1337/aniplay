import '../styles/AdvertisingText.css';

const AdvertisingText = () => {
  return (
    <div className='advertising'>
        <div className='container-advertising'>
            <img src='https://s3.ru1.storage.beget.cloud/bd4dc6fa9409-idealistic-cindy/test/advertising.png'/>
            <div className='info-container-advertising'>
                <span>Поддержи нас сайт! (пжпжпж)</span>
                <p>Подари нам свою подписку на наш Telegram-канал — этим ты дашь нам мотивацию продолжать создавать это чудо! Если любишь маму, то подпишись (хе-хе-хе).</p>
                <a href='https://t.me/aniplayorg' style={{ textDecoration: 'none' }}>
                    <button className="watch-btn">
                        Перейти
                        <svg xmlns="http://www.w3.org/2000/svg" height="20" viewBox="0 -960 960 960" width="20" fill="#000000" style={{ transform: 'rotate(180deg)' }}>
                            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z" />
                        </svg>
                    </button>
                </a>
            </div>
        </div>
    </div>
  );
};

export default AdvertisingText;