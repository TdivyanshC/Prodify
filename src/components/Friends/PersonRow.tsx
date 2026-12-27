import Feather from '@expo/vector-icons/Feather';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { FriendProfile } from '../../types/social';
import { colors, fonts, radii } from '../../theme';

interface PersonRowProps {
  profile: FriendProfile;
  requested: boolean;
  onAdd: () => void;
}

// One person in the "Everyone on Prodify" list: who they are, and Add.
export function PersonRow({ profile, requested, onAdd }: PersonRowProps) {
  return (
    <View style={styles.row}>
      <View style={styles.avatar}>
        <Text style={styles.initial}>{profile.avatarInitial}</Text>
      </View>
      <View style={styles.text}>
        <Text style={styles.name} numberOfLines={1}>
          {profile.displayName}
        </Text>
        <Text style={styles.sub} numberOfLines={1}>
          {profile.handle ? `@${profile.handle}` : profile.tagline}
        </Text>
      </View>
      <Pressable
        onPress={onAdd}
        disabled={requested}
        style={[styles.add, requested && styles.requested]}
        accessibilityRole="button"
        accessibilityLabel={requested ? `Request sent to ${profile.displayName}` : `Add ${profile.displayName}`}
      >
        <Feather name={requested ? 'check' : 'user-plus'} size={13} color={requested ? colors.textSecondary : colors.textPrimary} />
        <Text style={[styles.addLabel, requested && styles.requestedLabel]}>{requested ? 'Requested' : 'Add'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.primaryDeep, alignItems: 'center', justifyContent: 'center' },
  initial: { fontFamily: fonts.headingBold, fontSize: 16, color: colors.textPrimary },
  text: { flex: 1, gap: 2 },
  name: { fontFamily: fonts.headingSemiBold, fontSize: 14.5, color: colors.textPrimary },
  sub: { fontFamily: fonts.bodyRegular, fontSize: 12.5, color: colors.textSecondary },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  requested: { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
  addLabel: { fontFamily: fonts.bodySemiBold, fontSize: 12.5, color: colors.textPrimary },
  requestedLabel: { color: colors.textSecondary },
});
