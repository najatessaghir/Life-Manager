import type { PropsWithChildren } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { PrimaryButton, TextAction } from '@/components/ui/controls';
import { ui } from '@/components/ui/layout';
import { useTheme } from '@/hooks/use-theme';
import { palette, radii, shadows, sizing, space } from '@/constants/design-tokens';

export function FormSheet({ visible, title, children, onClose, onSave, error }: PropsWithChildren<{
  visible: boolean; title: string; onClose: () => void; onSave: () => void; error: string | null;
}>) {
  const theme = useTheme();
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <SafeAreaView style={{ flex: 1, backgroundColor: palette.scrim }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1, justifyContent: 'center', padding: 16 }}>
        <View accessibilityViewIsModal aria-modal style={{ backgroundColor: theme.backgroundElement, borderRadius: radii.hero, boxShadow: shadows.raised, width: '100%', maxWidth: 500, maxHeight: '100%', alignSelf: 'center' }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 24, gap: 18 }}>
            <View style={ui.between}><ThemedText type="subtitle" accessibilityRole="header">{title}</ThemedText><TextAction label="Cancel" onPress={onClose} /></View>
            {children}
            {error && <ThemedText accessibilityRole="alert" themeColor="danger" type="small">{error}</ThemedText>}
            <PrimaryButton label="Save" onPress={onSave} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}

export function FormField({ label, value, onChangeText, placeholder, time = false }: {
  label: string; value: string; onChangeText: (value: string) => void; placeholder?: string; time?: boolean;
}) {
  const theme = useTheme();
  return <View style={{ gap: 8 }}><ThemedText type="smallBold">{label}</ThemedText>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChangeText} placeholder={placeholder}
      maxLength={time ? 5 : 80} autoCapitalize={time ? 'none' : 'sentences'} placeholderTextColor={theme.textSecondary}
      style={{ minHeight: sizing.touch, borderWidth: 1, borderColor: theme.border, borderRadius: radii.control, padding: space.lg, color: theme.text, backgroundColor: theme.background, fontSize: 16 }} />
  </View>;
}
