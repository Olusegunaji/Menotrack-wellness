import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing, radius, shadow } from '@/constants/spacing';
import { ARTICLES, LEARN_DISCLAIMER } from '@/content/articles';
import { LearnStackParamList } from '@/navigation/types';

type Navigation = NativeStackNavigationProp<LearnStackParamList>;

export function LearnListScreen() {
  const { theme } = useTheme();
  const navigation = useNavigation<Navigation>();

  return (
    <ScreenContainer>
      <Text style={[typography.headline, { color: theme.text }]}>Learn</Text>
      <Text style={[typography.small, { color: theme.textMuted, marginTop: spacing.xs, marginBottom: spacing.md }]}>
        {LEARN_DISCLAIMER}
      </Text>

      {ARTICLES.map((article) => (
        <Pressable
          key={article.id}
          onPress={() => navigation.navigate('ArticleDetail', { articleId: article.id })}
          style={[
            styles.row,
            { backgroundColor: theme.card, borderColor: theme.border },
            theme.mode === 'light' ? shadow.card : null,
          ]}
        >
          <View style={[styles.iconCircle, { backgroundColor: theme.surfaceAlt }]}>
            <Ionicons name={article.icon} size={22} color={theme.primary} />
          </View>
          <View style={styles.textWrap}>
            <Text style={[typography.caption, { color: theme.secondary, textTransform: 'uppercase' }]}>{article.category}</Text>
            <Text style={[typography.bodyMedium, { color: theme.text, marginTop: 2 }]}>{article.title}</Text>
            <Text style={[typography.small, { color: theme.textSecondary, marginTop: 2 }]}>{article.summary}</Text>
          </View>
        </Pressable>
      ))}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    marginLeft: spacing.sm,
  },
});
