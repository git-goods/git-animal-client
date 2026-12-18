import type { ReactNode } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { Canvas, LinearGradient, Rect, vec } from '@shopify/react-native-skia';
import { colors } from '@gitanimals/ui-tailwind/theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const BG = colors.gray['050'];
// 스크롤 내용이 버튼에 가리지 않게 화면이 아래 여백으로 쓴다
export const BOTTOM_BAR_HEIGHT = 160;

// 피그마 bottom: 160px dim(위 절반 투명→배경색, 아래 절반 배경색) 위에 버튼
export function BottomBar({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return (
    <>
      <Canvas pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: BOTTOM_BAR_HEIGHT }}>
        <Rect x={0} y={0} width={width} height={BOTTOM_BAR_HEIGHT}>
          <LinearGradient start={vec(0, 0)} end={vec(0, BOTTOM_BAR_HEIGHT)} colors={['rgba(24, 26, 29, 0)', BG, BG]} positions={[0, 0.5, 1]} />
        </Rect>
      </Canvas>
      <View className="absolute inset-x-0 bottom-0" style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 8 }}>
        {children}
      </View>
    </>
  );
}
