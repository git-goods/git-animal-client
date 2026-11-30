import { Canvas, LinearGradient, Rect, vec } from '@shopify/react-native-skia';

const HEIGHT = 160;

// 피그마 bottom 의 dim: 위는 투명, 절반부터 배경색. 버튼 뒤 내용이 비치지 않게 깐다
export function BottomDim({ width, color }: { width: number; color: string }) {
  return (
    <Canvas pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: HEIGHT }}>
      <Rect x={0} y={0} width={width} height={HEIGHT}>
        <LinearGradient start={vec(0, 0)} end={vec(0, HEIGHT)} colors={[`${color}00`, color, color]} positions={[0, 0.5, 1]} />
      </Rect>
    </Canvas>
  );
}
