import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../../../theme/ThemeContext';
import { BOOK_SUBJECTS, type BookSubjectKey } from '../types/book.types';

interface CategoryFilterBarProps {
  selected: BookSubjectKey;
  onSelect: (subject: BookSubjectKey) => void;
}

export const CategoryFilterBar: React.FC<CategoryFilterBarProps> = ({
  selected,
  onSelect,
}) => {
  const { theme } = useTheme();

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: theme.colors.background,
          borderBottomColor: theme.colors.border,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: theme.spacing.md },
        ]}
      >
        {BOOK_SUBJECTS.map(option => {
          const isSelected = option.key === selected;
          return (
            <Pressable
              key={option.key}
              onPress={() => onSelect(option.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Filter by ${option.label}`}
              style={({ pressed }) => [
                styles.chip,
                {
                  minHeight: theme.minTouchTarget,
                  borderRadius: theme.radii.full,
                  paddingHorizontal: theme.spacing.md,
                  backgroundColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.surface,
                  borderColor: isSelected
                    ? theme.colors.primary
                    : theme.colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text
                style={[
                  theme.typography.captionMedium,
                  {
                    color: isSelected
                      ? theme.colors.primaryText
                      : theme.colors.textPrimary,
                  },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    borderBottomWidth: 1,
    paddingVertical: 10,
  },
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chip: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
});
