import React, { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface WellnessRingProps {
  /** 0–1 fill amount around the ring. */
  progress: number;
  size?: number;
  strokeWidth?: number;
  centerLabel: string;
  centerSubLabel: string;
}

export function WellnessRing({ progress, size = 132, strokeWidth = 12, centerLabel, centerSubLabel }: WellnessRingProps) {
  const { theme } = useTheme();
  const [reduceMotion, setReduceMotion] = useState(false);
  const [animatedProgress] = useState(() => new Animated.Value(0));
  const clamped = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      animatedProgress.setValue(clamped);
      return;
    }
    Animated.timing(animatedProgress, { toValue: clamped, duration: 700, useNativeDriver: false }).start();
    // reduceMotion is read once per mount via the effect above; re-running this on every
    // reduceMotion flip would fight the branch above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clamped]);

  const radiusPx = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radiusPx;
  const strokeDashoffset = animatedProgress.interpolate({
    inputRange: [0, 1],
    outputRange: [circumference, 0],
  });

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <Defs>
          <LinearGradient id="wellnessRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={theme.primary} />
            <Stop offset="100%" stopColor={theme.secondary} />
          </LinearGradient>
        </Defs>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusPx}
          stroke={theme.border}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radiusPx}
          stroke="url(#wellnessRingGradient)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={[typography.headline, { color: theme.text, fontSize: 26, lineHeight: 30 }]}>{centerLabel}</Text>
        <Text style={[typography.caption, { color: theme.textSecondary }]}>{centerSubLabel}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
