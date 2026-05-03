import React, { useRef, useEffect, useState } from 'react';
import '../styles/Banner.css';
import Hls from 'hls.js';

interface BannerData {
  id: number;
  posterurl: string;
  title: string;
  score: string;
  genres: string;
  episodes: string;
  description: string;
  opening: string;
  sap_default: string;
}

const Banner = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [bannerData, setBannerData] = useState<BannerData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [showBlackScreen, setShowBlackScreen] = useState(true);
  const [hls, setHls] = useState<Hls | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [blobUrls, setBlobUrls] = useState<{
    poster?: string;
    video?: string;
    sapDefault?: string;
  }>({});

  // Utility function to fetch resource and create Blob URL
  const createBlobUrl = async (url: string): Promise<string> => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Failed to fetch resource: ${url}`);
      const blob = await response.blob();
      return URL.createObjectURL(blob);
    } catch (error) {
      console.error('Error creating Blob URL:', error);
      return url; // Fallback to original URL if blob creation fails
    }
  };

  // Fetch banner data and create Blob URLs for resources
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('https://api.anitape.fun/db/anime/banners');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setBannerData(data);
      } catch (error) {
        console.error('Error fetching banner data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();

    // Cleanup Blob URLs on component unmount
    return () => {
      Object.values(blobUrls).forEach(url => URL.revokeObjectURL(url));
      if (hls) {
        hls.destroy();
        setHls(null);
      }
    };
  }, []);

  // Initialize video with Blob URLs
  const initializeVideo = async (video: HTMLVideoElement, currentBanner: BannerData) => {
    if (!video) return;

    // Create Blob URLs for poster, video, and sap_default
    const posterBlobUrl = await createBlobUrl(currentBanner.posterurl);
    const videoBlobUrl = currentBanner.opening.toLowerCase().endsWith('.m3u8')
      ? currentBanner.opening // HLS streams can't be converted to blobs
      : await createBlobUrl(currentBanner.opening);
    const sapDefaultBlobUrl = await createBlobUrl(currentBanner.sap_default);

    setBlobUrls({ poster: posterBlobUrl, video: videoBlobUrl, sapDefault: sapDefaultBlobUrl });

    video.poster = posterBlobUrl;
    video.muted = isMuted;
    video.controls = false;

    const videoSrc = videoBlobUrl;
    const isHlsSupported = Hls.isSupported();
    const isM3U8 = videoSrc.toLowerCase().endsWith('.m3u8');

    if (hls) {
      hls.destroy();
      setHls(null);
    }

    video.src = '';
    video.removeAttribute('src');

    if (isM3U8 && isHlsSupported) {
      const newHls = new Hls();
      newHls.loadSource(videoSrc); // Use original URL for HLS
      newHls.attachMedia(video);
      newHls.on(Hls.Events.ERROR, (event, data) => {
        console.error('HLS Error:', data);
        if (data.fatal) {
          setIsPlaying(false);
          setIsTransitioning(true);
          setTimeout(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % bannerData.length);
            setIsTransitioning(false);
          }, 500);
        }
      });
      setHls(newHls);
    } else {
      video.src = videoSrc;
    }

    video.onended = () => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % bannerData.length);
        setIsTransitioning(false);
      }, 500);
    };
  };

  // Video playback effect
  useEffect(() => {
    const video = videoRef.current;
    if (!video || bannerData.length === 0 || isLoading) return;

    const currentBanner = bannerData[currentIndex];
    initializeVideo(video, currentBanner);

    setShowBlackScreen(true);

    const blackScreenTimer = setTimeout(() => {
      setShowBlackScreen(false);
      if (currentIndex === bannerData.findIndex(b => b.id === currentBanner.id)) {
        setIsPlaying(true);
        video.play().catch(error => {
          console.error('Video play error:', error);
          setIsPlaying(false);
          setIsTransitioning(true);
          setTimeout(() => {
            setCurrentIndex((prevIndex) => (prevIndex + 1) % bannerData.length);
            setIsTransitioning(false);
          }, 500);
        });
      }
    }, 7000);

    return () => {
      clearTimeout(blackScreenTimer);
      if (hls) {
        hls.destroy();
        setHls(null);
      }
      video.pause();
      video.src = '';
      video.removeAttribute('src');
      video.onended = null;
      setIsPlaying(false);
      setShowBlackScreen(true);
      Object.values(blobUrls).forEach(url => URL.revokeObjectURL(url));
      setBlobUrls({});
    };
  }, [currentIndex, bannerData, isLoading]);

  const toggleMute = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      video.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const nextBanner = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % bannerData.length);
      setIsTransitioning(false);
    }, 500);
  };

  const prevBanner = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentIndex((prevIndex) => (prevIndex - 1 + bannerData.length) % bannerData.length);
      setIsTransitioning(false);
    }, 500);
  };

  if (isLoading || bannerData.length === 0) {
    return (
      <div className="banner-container">
        <button className="nav-btn prev">
          <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 -960 960 960" width="28px" fill="#ffffff">
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/>
          </svg>
        </button>
        <div className="banner-slide">
          <div className="banner-content">
            <div className="video-container">
              <div className="loading-placeholder banner-video"></div>
            </div>
            <div className="text-content-loading">
              <div style={{ marginLeft: '15px', maxWidth: '50%' }}>
                <div className="loading-placeholder banner-title"></div>
                <div className="loading-placeholder banner-score"></div>
                <div className="loading-placeholder banner-genres"></div>
                <div className="loading-placeholder banner-description"></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div className="loading-placeholder banner-watch-btn"></div>
                  <div className="loading-placeholder banner-mute-btn"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <button className="nav-btn next">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            height="28px"
            viewBox="0 -960 960 960"
            width="28px"
            fill="#ffffff"
            style={{ transform: 'rotate(180deg)', transformOrigin: 'center', transition: 'transform 0.3s ease' }}
          >
            <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/>
          </svg>
        </button>
        <div className="slider-nav">
          <div className="slider-dot"></div>
        </div>
      </div>
    );
  }

  const currentBanner = bannerData[currentIndex];

  return (
    <div className="banner-container">
      <button className="nav-btn prev" onClick={prevBanner}>
        <svg xmlns="http://www.w3.org/2000/svg" height="28px" viewBox="0 -960 960 960" width="28px" fill="#ffffff">
          <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/>
        </svg>
      </button>
      <div className={`banner-slide ${isTransitioning ? 'fade-out' : 'fade-in'}`}>
        <div className="banner-content">
          <div className="video-container">
            {showBlackScreen && (
              <img
                src={blobUrls.sapDefault || currentBanner.sap_default}
                alt="sap default"
                className="black-screen"
                style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0, zIndex: 2 }}
              />
            )}
            <video
              ref={videoRef}
              className={`video-js ${isPlaying && !showBlackScreen ? 'show' : ''}`}
            />
          </div>
          <div className="text-content">
            <div style={{ marginLeft: '15px', maxWidth: '50%' }}>
              <h1 className="title">{currentBanner.title}</h1>
              <p className="score_episodes">
                <svg xmlns="http://www.w3.org/2000/svg" height="18px" viewBox="0 -960 960 960" width="18px" fill="#ffffff">
                  <path d="m668-380 152-130 120 10-176 153 52 227-102-62-46-198Zm-94-292-42-98 46-110 92 217-96-9ZM294-287l126-76 126 77-33-144 111-96-146-13-58-136-58 135-146 13 111 97-33 143ZM173-120l65-281L20-590l288-25 112-265 112 265 288 25-218 189 65 281-247-149-247 149Zm247-340Z"/>
                </svg> {currentBanner.score} · {currentBanner.episodes}
              </p>
              <p className="genres">{currentBanner.genres}</p>
              <p className="description">{currentBanner.description}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <button className="watch-btn">
                  <svg xmlns="http://www.w3.org/2000/svg" height="22px" viewBox="0 -960 960 960" width="22px" fill="#000000">
                    <path d="M320-200v-560l440 280-440 280Zm80-280Zm0 134 210-134-210-134v268Z"/>
                  </svg> СМОТРЕТЬ 1.эп
                </button>
                <div className="controls">
                  {isPlaying && (
                    <button className="mute-btn" onClick={toggleMute}>
                      {isMuted ? (
                        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#ffffff">
                          <path d="M792-56 671-177q-25 16-53 27.5T560-131v-82q14-5 27.5-10t25.5-12L480-368v208L280-360H120v-240h128L56-792l56-56 736 736-56 56Zm-8-232-58-58q17-31 25.5-65t8.5-70q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 53-14.5 102T784-288ZM650-422l-90-90v-130q47 22 73.5 66t26.5 96q0 15-2.5 29.5T650-422ZM480-592 376-696l104-104v208Zm-80 238v-94l-72-72H200v80h114l86 86Zm-36-130Z"/>
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" height="20px" viewBox="0 -960 960 960" width="20px" fill="#ffffff">
                          <path d="M560-131v-82q90-26 145-100t55-168q0-94-55-168T560-749v-82q124 28 202 125.5T840-481q0 127-78 224.5T560-131ZM120-360v-240h160l200-200v640L280-360H120Zm440 40v-322q47 22 73.5 66t26.5 96q0 51-26.5 94.5T560-320ZM400-606l-86 86H200v80h114l86 86v-252ZM300-480Z"/>
                        </svg>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <button className="nav-btn next" onClick={nextBanner}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          height="28px"
          viewBox="0 -960 960 960"
          width="28px"
          fill="#ffffff"
          style={{ transform: 'rotate(180deg)', transformOrigin: 'center', transition: 'transform 0.3s ease' }}
        >
          <path d="M560-240 320-480l240-240 56 56-184 184 184 184-56 56Z"/>
        </svg>
      </button>
      <div className="slider-nav">
        {bannerData.map((_, index) => (
          <div
            key={index}
            className={`slider-dot ${index === currentIndex ? 'active' : ''}`}
            onClick={() => {
              setIsTransitioning(true);
              setTimeout(() => {
                setCurrentIndex(index);
                setIsTransitioning(false);
              }, 500);
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Banner;