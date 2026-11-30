import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import type { Persona } from '@gitanimals/api';
import { personaImageUrl } from '../home/pickHomePets';
import { PixelSprite } from './pixel';
import { fitScale } from './pixel/scale';
import { sans } from './sans';

const BORDER = 1.5;

type Props = { persona: Persona; selected: boolean; size: number; onToggle: (id: string) => void };

// 피그마 banner-pet-select: 고르면 밝은 면 + 테두리, 아니면 어두운 면. 펫 PNG 전체를 칸 크기에 맞춘다
export const PetCell = memo(function PetCell({ persona, selected, size, onToggle }: Props) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={persona.type}
      onPress={() => onToggle(persona.id)}
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        overflow: 'hidden',
        backgroundColor: selected ? colors['white-alpha']['25'] : colors['white-alpha']['10'],
        borderWidth: BORDER,
        borderColor: selected ? colors['white-alpha']['50'] : 'transparent',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <PixelSprite source={personaImageUrl(persona.type)} maxWidth={size} maxHeight={size} scale={fitScale} />
      <View style={{ position: 'absolute', right: 3 - BORDER, bottom: 3 - BORDER, backgroundColor: colors['black-alpha']['25'], borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 }}>
        <Text style={[sans(10, 1.5), { color: colors['white-alpha']['75'] }]}>{`Lv.${persona.level}`}</Text>
      </View>
    </Pressable>
  );
});
