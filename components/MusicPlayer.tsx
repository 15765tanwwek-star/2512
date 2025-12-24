
import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';

interface Props {
  autoPlay?: boolean;
}

export interface MusicPlayerHandle {
  play: () => void;
}

const MusicPlayer = forwardRef<MusicPlayerHandle, Props>(({ autoPlay }, ref) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentUrlIndex = useRef(0);

  // Reliable public domain sources
  const URLS = [
    "https://upload.wikimedia.org/wikipedia/commons/e/e0/We_Wish_You_a_Merry_Christmas_Instrumental.mp3",
    "https://ia800904.us.archive.org/21/items/WeWishYouAMerryChristmas_561/WeWishYouAMerryChristmas.mp3",
    "https://ia803206.us.archive.org/24/items/A_Merry_Christmas/01-We_Wish_You_A_Merry_Christmas.mp3"
  ];

  const initializeAudio = (index: number) => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.loop = true;
      audioRef.current.preload = "auto";
      
      audioRef.current.addEventListener('canplaythrough', () => {
        if (autoPlay && !isPlaying) {
          audioRef.current?.play().then(() => setIsPlaying(true)).catch(() => {});
        }
      });

      audioRef.current.addEventListener('error', () => {
        handleFailure();
      });
    }

    if (index < URLS.length) {
      audioRef.current.src = URLS[index];
      audioRef.current.load();
    }
  };

  const handleFailure = () => {
    if (currentUrlIndex.current < URLS.length - 1) {
      currentUrlIndex.current++;
      initializeAudio(currentUrlIndex.current);
      if (isPlaying) {
        audioRef.current?.play().catch(() => {});
      }
    }
  };

  useImperativeHandle(ref, () => ({
    play: () => {
      if (audioRef.current) {
        audioRef.current.play()
          .then(() => {
            setIsPlaying(true);
          })
          .catch(err => {
            console.warn("Audio: Play failed or was blocked.", err);
          });
      }
    }
  }));

  useEffect(() => {
    initializeAudio(0);
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  // Returning null as no UI is required anymore
  return null;
});

export default MusicPlayer;
