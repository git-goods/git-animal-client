import { useState, type ReactNode } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';

type Props = { visible: boolean; gap: number; onRequestClose?: () => void; onDismiss?: () => void; children: ReactNode };

// 피그마 dialog: 검정 75% 덮개 위 300 폭 상자
export function Dialog({ visible, gap, onRequestClose, onDismiss, children }: Props) {
  // 닫히는 애니메이션 동안 마지막 내용을 남겨 빈 상자가 보이지 않게 한다
  const [shown, setShown] = useState(children);
  if (visible && shown !== children) setShown(children);

  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onRequestClose} onDismiss={onDismiss}>
      <View pointerEvents={visible ? 'auto' : 'none'} className="flex-1 items-center justify-center" style={{ backgroundColor: colors['black-alpha']['75'] }}>
        <Pressable testID="dialog-backdrop" accessible={false} style={StyleSheet.absoluteFill} onPress={onRequestClose} />
        <View accessibilityViewIsModal style={{ width: 300, gap, padding: 24, borderRadius: 16, backgroundColor: colors.gray['150'] }}>
          {visible ? children : shown}
        </View>
      </View>
    </Modal>
  );
}
