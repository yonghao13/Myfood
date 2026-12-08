import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ChevronDownIcon } from '../icons';
import { palette, spacing, type } from '../theme';

type Props = {
  title: string;
  children: React.ReactNode;
  initiallyOpen?: boolean;
};

/**
 * Keeps long, secondary content on the page without letting it push the important content off
 * screen. The full ingredient list is the case this exists for: it has to stay available and
 * verifiable, but it must not sit between the score and the flags.
 */
export default function Collapsible({ title, children, initiallyOpen = false }: Props) {
  const [open, setOpen] = useState(initiallyOpen);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => setOpen((wasOpen) => !wasOpen)}
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={title}
        hitSlop={spacing.md}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed]}
      >
        <Text style={styles.title}>{title}</Text>
        <View style={open && styles.chevronOpen}>
          <ChevronDownIcon size={14} color={palette.sageStrong} />
        </View>
      </Pressable>
      {open && <View>{children}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
  },
  pressed: {
    opacity: 0.6,
  },
  title: {
    ...type.overline,
    color: palette.sageStrong,
  },
  chevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
});
