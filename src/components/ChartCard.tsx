import React from 'react';
import { Dimensions, StyleSheet, Text } from 'react-native';
import { BarChart, LineChart } from 'react-native-chart-kit';
import { useTheme } from '@/contexts/ThemeContext';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';

interface ChartCardProps {
  title: string;
  type: 'line' | 'bar';
  labels: string[];
  data: number[];
  color: string;
  suffix?: string;
  emptyMessage?: string;
}

const screenWidth = Dimensions.get('window').width;

export function ChartCard({ title, type, labels, data, color, suffix = '', emptyMessage }: ChartCardProps) {
  const { theme } = useTheme();
  const hasData = data.some((v) => v > 0);

  const chartConfig = {
    backgroundGradientFrom: theme.card,
    backgroundGradientTo: theme.card,
    decimalPlaces: 1,
    color: (opacity = 1) => hexToRgba(color, opacity),
    labelColor: () => theme.textSecondary,
    propsForBackgroundLines: { stroke: theme.border },
    propsForDots: { r: '3' },
  };

  const chartData = {
    labels,
    datasets: [{ data: data.length > 0 ? data : [0] }],
  };

  return (
    <Card style={styles.card}>
      <Text style={[typography.bodyMedium, { color: theme.text, marginBottom: spacing.sm }]}>{title}</Text>
      {hasData ? (
        type === 'line' ? (
          <LineChart
            data={chartData}
            width={screenWidth - spacing.md * 4}
            height={180}
            yAxisSuffix={suffix}
            chartConfig={chartConfig}
            bezier
            style={styles.chart}
          />
        ) : (
          <BarChart
            data={chartData}
            width={screenWidth - spacing.md * 4}
            height={180}
            yAxisLabel=""
            yAxisSuffix={suffix}
            chartConfig={chartConfig}
            fromZero
            style={styles.chart}
          />
        )
      ) : (
        <EmptyState icon="stats-chart-outline" title={emptyMessage ?? 'Not enough data yet'} />
      )}
    </Card>
  );
}

function hexToRgba(hex: string, opacity: number): string {
  const clean = hex.replace('#', '');
  const bigint = parseInt(clean, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.md,
  },
  chart: {
    borderRadius: 12,
    marginLeft: -spacing.md,
  },
});
