import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, StatusBar } from 'react-native';
import { COLORS } from '../../data/menuData';

export default function SplashScreen({ navigation }) {
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const ringScale = useRef(new Animated.Value(0.85)).current;
  const ringOpacity = useRef(new Animated.Value(0.5)).current;
  const titleSlide = useRef(new Animated.Value(18)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const progressScale = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(ringScale, { toValue: 1.25, duration: 1100, useNativeDriver: true }),
          Animated.timing(ringOpacity, { toValue: 0, duration: 1100, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(ringScale, { toValue: 0.85, duration: 0, useNativeDriver: true }),
          Animated.timing(ringOpacity, { toValue: 0.45, duration: 0, useNativeDriver: true }),
        ]),
      ])
    ).start();

    Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, { toValue: 1, duration: 450, useNativeDriver: true }),
        Animated.spring(logoScale, { toValue: 1, tension: 60, friction: 6, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(titleOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(titleSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]),
      Animated.timing(taglineOpacity, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();

    Animated.timing(progressScale, {
      toValue: 1,
      duration: 2100,
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 2400);
    return () => clearTimeout(timer);
  }, [
    logoScale,
    logoOpacity,
    ringScale,
    ringOpacity,
    titleSlide,
    titleOpacity,
    taglineOpacity,
    progressScale,
    navigation,
  ]);

  return (
    <View style={styles.container}>
      <StatusBar backgroundColor={COLORS.primaryDark} barStyle="light-content" />

      <View style={styles.centerBox}>
        <View style={styles.logoWrapper}>
          <Animated.View
            style={[
              styles.pulseRing,
              { opacity: ringOpacity, transform: [{ scale: ringScale }] },
            ]}
          />
          <Animated.View
            style={[
              styles.logoCircle,
              { opacity: logoOpacity, transform: [{ scale: logoScale }] },
            ]}
          >
            <Text style={styles.logoEmoji}>🍃</Text>
          </Animated.View>
        </View>

        <Animated.View
          style={{
            alignItems: 'center',
            opacity: titleOpacity,
            transform: [{ translateY: titleSlide }],
          }}
        >
          <Text style={styles.brand}>Jungut</Text>
          <Text style={styles.brandSub}>FRESH CENDOL</Text>
        </Animated.View>

        <Animated.View style={{ alignItems: 'center', opacity: taglineOpacity, marginTop: 18 }}>
          <Text style={styles.tagline}>Dibuat Segar Setiap Hari</Text>
          <View style={styles.sincePill}>
            <Text style={styles.sinceText}>TRADISI SEJAK 1987</Text>
          </View>
        </Animated.View>
      </View>

      <View style={styles.bottomArea}>
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              { transform: [{ scaleX: progressScale }] },
            ]}
          />
        </View>
        <Text style={styles.footer}>Kesiman, Denpasar, Bali</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  centerBox: { alignItems: 'center' },
  logoWrapper: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  pulseRing: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    borderWidth: 2,
    borderColor: 'rgba(167, 243, 208, 0.65)',
  },
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.32)',
  },
  logoEmoji: { fontSize: 48 },
  brand: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  brandSub: {
    fontSize: 13,
    fontWeight: '700',
    color: '#A7F3D0',
    letterSpacing: 4,
    marginTop: 2,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  sincePill: {
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  sinceText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#D1FAE5',
    letterSpacing: 1.5,
  },
  bottomArea: {
    position: 'absolute',
    bottom: 42,
    alignItems: 'center',
    width: '100%',
  },
  progressTrack: {
    width: 140,
    height: 3,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.18)',
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: '#A7F3D0',
    borderRadius: 2,
  },
  footer: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.55)',
    letterSpacing: 0.5,
  },
});
