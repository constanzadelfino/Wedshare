import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PlaceSuggestion } from '../models/Place';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

// Lista de sugerencias de Google Maps debajo de un campo, como en Eventos.
export function PlaceSuggestionList({
  suggestions,
  onSelect,
}: {
  suggestions: PlaceSuggestion[];
  onSelect: (suggestion: PlaceSuggestion) => void;
}) {
  if (suggestions.length === 0) {
    return null;
  }
  return (
    <View style={styles.list}>
      {suggestions.map((suggestion, index) => (
        <Pressable
          key={suggestion.placeId}
          onPress={() => onSelect(suggestion)}
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.item,
            index < suggestions.length - 1 && styles.divider,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.main}>{suggestion.mainText}</Text>
          {suggestion.secondaryText ? <Text style={styles.secondary}>{suggestion.secondaryText}</Text> : null}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    overflow: 'hidden',
  },
  item: {
    minHeight: 52,
    paddingVertical: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: {
    opacity: 0.7,
  },
  main: {
    fontFamily: fonts.semiBold,
    fontStyle: 'normal',
    fontSize: 15,
    color: colors.text,
  },
  secondary: {
    fontFamily: fonts.regular,
    fontStyle: 'normal',
    fontSize: 13,
    color: colors.textSecondary,
  },
});
