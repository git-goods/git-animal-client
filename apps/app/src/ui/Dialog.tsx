import type { ReactNode } from 'react';
import { Modal, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';

type Props = { visible: boolean; gap: number; onRequestClose?: () => void; children: ReactNode };

// 피그마 dialog: 검정 75% 덮개 위 300 폭 상자
export function Dialog({ visible, gap, onRequestClose, children }: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onRequestClose}>
      <View className="flex-1 items-center justify-center" style={{ backgroundColor: colors['black-alpha']['75'] }}>
        <View accessibilityViewIsModal style={{ width: 300, gap, padding: 24, borderRadius: 16, backgroundColor: colors.gray['150'] }}>
          {children}
        </View>
      </View>
    </Modal>
  );
}
