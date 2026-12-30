import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Image,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  ImageSourcePropType,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Fonts } from '../theme';

interface MediaViewProps {
  imageSource?: ImageSourcePropType;
  videoUrl?: string;
  mediaType?: 'image' | 'video';
  style?: StyleProp<ViewStyle>;
  borderRadius?: number;
  showMuteToggle?: boolean;
}

export const MediaView: React.FC<MediaViewProps> = ({
  imageSource,
  videoUrl,
  mediaType,
  style,
  borderRadius = 0,
  showMuteToggle = true,
}) => {
  const showVideo = Boolean(videoUrl && (mediaType === 'video' || !imageSource));
  const videoRef = useRef<any>(null);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (Platform.OS !== 'web' || !showVideo || !videoUrl) return;
    const video = videoRef.current;
    if (!video) return;

    // Explicitly enforce muted & playsInline on the DOM node so Chrome/Safari allow autoplay
    video.defaultMuted = true;
    video.muted = isMuted;
    video.playsInline = true;

    const tryPlay = () => {
      const p = video.play?.();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          // If a strict browser blocks initial autoplay, resume on first user interaction
          const resume = () => {
            video.muted = true;
            video.play?.().catch(() => {});
            window.removeEventListener('pointerdown', resume);
            window.removeEventListener('touchstart', resume);
          };
          window.addEventListener('pointerdown', resume, { once: true });
          window.addEventListener('touchstart', resume, { once: true });
        });
      }
    };

    tryPlay();

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && video.paused) {
              tryPlay();
            }
          }
        },
        { threshold: 0.25 }
      );
      observer.observe(video);
    }

    return () => {
      observer?.disconnect();
    };
  }, [showVideo, videoUrl]);

  useEffect(() => {
    if (Platform.OS !== 'web' || !videoRef.current) return;
    videoRef.current.muted = isMuted;
  }, [isMuted]);

  const toggleMute = (e: any) => {
    e?.stopPropagation?.();
    setIsMuted((prev) => !prev);
  };

  if (showVideo && videoUrl) {
    if (Platform.OS === 'web') {
      return (
        <View style={[styles.wrap, { borderRadius }, style]}>
          {React.createElement('video', {
            ref: videoRef,
            src: videoUrl,
            autoPlay: true,
            loop: true,
            muted: isMuted,
            playsInline: true,
            preload: 'auto',
            controls: false,
            onCanPlay: () => {
              const v = videoRef.current;
              if (v && v.paused) {
                v.muted = isMuted;
                v.play?.().catch(() => {});
              }
            },
            style: {
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
              borderRadius,
            },
          })}

          <View style={styles.videoBadge}>
            <Ionicons name="videocam" size={11} color={Colors.white} />
            <Text style={styles.videoBadgeText}>Video</Text>
          </View>

          {showMuteToggle && (
            <TouchableOpacity
              style={styles.muteBtn}
              activeOpacity={0.85}
              onPress={toggleMute}
              accessibilityLabel={isMuted ? 'Unmute video' : 'Mute video'}
            >
              <Ionicons
                name={isMuted ? 'volume-mute' : 'volume-high'}
                size={15}
                color={Colors.white}
              />
            </TouchableOpacity>
          )}
        </View>
      );
    }

    return (
      <View style={[styles.wrap, styles.nativeVideoPlaceholder, { borderRadius }, style]}>
        <Ionicons name="play-circle" size={38} color={Colors.white} />
        <Text style={styles.nativeVideoText}>Video Showcase</Text>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, { borderRadius }, style]}>
      {imageSource ? (
        <Image source={imageSource} style={styles.img} resizeMode="cover" />
      ) : (
        <View style={styles.fallbackBox}>
          <Ionicons name="image-outline" size={26} color={Colors.textMuted} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.bgSage,
  },
  img: {
    width: '100%',
    height: '100%',
  },
  videoBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(22, 54, 35, 0.78)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  videoBadgeText: {
    fontFamily: Fonts.sansBold,
    fontSize: 10,
    color: Colors.white,
  },
  muteBtn: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(22, 54, 35, 0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nativeVideoPlaceholder: {
    backgroundColor: Colors.forestDark,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  nativeVideoText: {
    fontFamily: Fonts.sansSemiBold,
    fontSize: 12,
    color: Colors.white,
  },
  fallbackBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
