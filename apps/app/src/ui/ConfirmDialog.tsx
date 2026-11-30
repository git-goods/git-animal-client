import { Text, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { Dialog } from './Dialog';
import { sans } from './sans';

type Props = {
  visible: boolean;
  message: string;
  confirmLabel: string;
  variant?: 'primary' | 'danger';
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onDismiss?: () => void;
};

// 피그마 dialog: 취소(흰)·확인 버튼
export function ConfirmDialog({ visible, message, confirmLabel, variant = 'primary', busy = false, onCancel, onConfirm, onDismiss }: Props) {
  const { t } = useTranslation();
  return (
    <Dialog visible={visible} gap={20} onRequestClose={onCancel} onDismiss={onDismiss}>
      <Text style={[sans(20, 1.2), { color: colors['white-alpha']['90'] }]}>{message}</Text>
      <View className="flex-row" style={{ gap: 8 }}>
        <Button variant="secondary" size="small" fill label={t('common.cancel')} onPress={onCancel} />
        <Button variant={variant} size="small" fill label={confirmLabel} onPress={onConfirm} disabled={busy} />
      </View>
    </Dialog>
  );
}
