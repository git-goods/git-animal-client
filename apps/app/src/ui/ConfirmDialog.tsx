import { Modal, Pressable, Text, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { sans } from './sans';

type Props = {
  visible: boolean;
  message: string;
  confirmLabel: string;
  variant?: 'primary' | 'danger';
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

// 피그마 dialog: 검정 75% 덮개 위 300 폭, 취소(흰)·확인 버튼
export function ConfirmDialog({ visible, message, confirmLabel, variant = 'primary', busy = false, onCancel, onConfirm }: Props) {
  const { t } = useTranslation();
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <Pressable className="flex-1 items-center justify-center" style={{ backgroundColor: colors['black-alpha']['75'] }} onPress={onCancel}>
        <Pressable style={{ width: 300, gap: 20, padding: 24, borderRadius: 16, backgroundColor: colors.gray['150'] }}>
          <Text style={[sans(20, 1.2), { color: colors['white-alpha']['90'] }]}>{message}</Text>
          <View className="flex-row" style={{ gap: 8 }}>
            <Button variant="secondary" size="small" fill label={t('common.cancel')} onPress={onCancel} />
            <Button variant={variant} size="small" fill label={confirmLabel} onPress={onConfirm} disabled={busy} />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
