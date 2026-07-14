import React from 'react';
import { Text, View } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { getArticle } from '@/content/articles';
import { LearnStackParamList } from '@/navigation/types';

type Route = RouteProp<LearnStackParamList, 'ArticleDetail'>;

export function ArticleDetailScreen() {
  const { theme } = useTheme();
  const route = useRoute<Route>();
  const article = getArticle(route.params.articleId);

  if (!article) {
    return (
      <ScreenContainer>
        <Text style={[typography.body, { color: theme.text }]}>Article not found.</Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={{ alignItems: 'center', marginBottom: spacing.md }}>
        <Ionicons name={article.icon} size={36} color={theme.primary} />
      </View>
      <Text style={[typography.caption, { color: theme.secondary, textTransform: 'uppercase', textAlign: 'center' }]}>
        {article.category}
      </Text>
      <Text style={[typography.headline, { color: theme.text, textAlign: 'center', marginTop: spacing.xs }]}>
        {article.title}
      </Text>

      <View style={{ marginTop: spacing.lg }}>
        {article.body.map((paragraph, i) => (
          <Text
            key={i}
            style={[typography.bodyLarge, { color: theme.text, marginBottom: spacing.md }]}
          >
            {paragraph}
          </Text>
        ))}
      </View>
    </ScreenContainer>
  );
}
