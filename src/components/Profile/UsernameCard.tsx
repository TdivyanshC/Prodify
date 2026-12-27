import Feather from '@expo/vector-icons/Feather';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { updateProfile } from '../../services/userService';
import { useUserStore } from '../../store/useUserStore';
import { colors, fonts, radii } from '../../theme';

const VALID = /^[a-z0-9._]{3,20}$/;

// The user's unique @username, editable in place. Friends search for it, so it
// sits on both the Friends screen and Profile. The server has the final say on
// whether a name is free.
export function UsernameCard() {
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const [draft, setDraft] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  const stop = () => {
    setDraft(null);
    setError(null);
  };
  const save = async () => {
    const next = (draft ?? '').trim();
    if (next === user.handle) return stop();
    if (!VALID.test(next)) {
      setError('Use 3–20 letters, numbers, dots or underscores.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      setUser(await updateProfile({ handle: next }));
      setDraft(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  if (draft === null) {
    return (
      <Pressable onPress={() => setDraft(user.handle ?? '')} style={styles.card} accessibilityRole="button" accessibilityLabel="Change your username">
        <View style={styles.text}>
          <Text style={styles.label}>YOUR USERNAME</Text>
          <Text style={styles.handle} numberOfLines={1}>
            {user.handle ? `@${user.handle}` : 'Choose one'}
          </Text>
        </View>
        <Feather name="edit-2" size={14} color={colors.primaryLight} />
        <Text style={styles.edit}>Change</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.card, styles.cardEditing]}>
      <Text style={styles.label}>YOUR USERNAME</Text>
      <View style={styles.row}>
        <View style={styles.inputWrap}>
          <Text style={styles.at}>@</Text>
          <TextInput
            value={draft}
            onChangeText={(t) => {
              setDraft(t.toLowerCase().replace(/[^a-z0-9._]/g, ''));
              setError(null);
            }}
            onSubmitEditing={() => void save()}
            maxLength={20}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            editable={!saving}
            returnKeyType="done"
            style={styles.input}
            accessibilityLabel="Username"
          />
        </View>
        <Pressable onPress={() => void save()} disabled={saving} style={styles.save} accessibilityRole="button">
          {saving ? <ActivityIndicator size="small" color={colors.textPrimary} /> : <Text style={styles.saveLabel}>Save</Text>}
        </Pressable>
        <Pressable onPress={stop} disabled={saving} hitSlop={8} accessibilityLabel="Cancel">
          <Feather name="x" size={18} color={colors.textSecondary} />
        </Pressable>
      </View>
      <Text style={[styles.hint, error !== null && styles.error]}>{error ?? 'Friends can find you by this name.'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radii.cardSmall,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardEditing: { flexDirection: 'column', alignItems: 'stretch', gap: 8 },
  text: { flex: 1, gap: 2 },
  label: { fontFamily: fonts.bodySemiBold, fontSize: 10.5, letterSpacing: 0.6, color: colors.textSecondary },
  handle: { fontFamily: fonts.headingSemiBold, fontSize: 16, color: colors.textPrimary },
  edit: { fontFamily: fonts.bodySemiBold, fontSize: 13, color: colors.primaryLight },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  inputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 12,
    borderRadius: radii.button,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceMuted,
  },
  at: { fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.textSecondary },
  input: { flex: 1, minWidth: 0, paddingVertical: 0, paddingLeft: 2, fontFamily: fonts.bodyMedium, fontSize: 15, color: colors.textPrimary },
  save: { height: 44, minWidth: 68, borderRadius: radii.button, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primary },
  saveLabel: { fontFamily: fonts.bodySemiBold, fontSize: 14, color: colors.textPrimary },
  hint: { fontFamily: fonts.bodyRegular, fontSize: 12, color: colors.textSecondary },
  error: { color: colors.error },
});
