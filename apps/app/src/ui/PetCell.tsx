import { memo } from 'react';
import { Pressable, Text, View } from 'react-native';
import { colors } from '@gitanimals/ui-tailwind/theme';
import type { Persona } from '@gitanimals/api';
import { personaImageUrl } from '../home/pickHomePets';
import { PET_SIZE } from '../home/WanderingPet';
import { PixelSprite } from './pixel';
import { sans } from './sans';

type Props = { persona: Persona; selected: boolean; size: number; onToggle: (id: string) => void };

// 피그마 banner-pet-select: 고르면 밝은 면 + 테두리, 아니면 어두운 면. 펫 PNG 를 1배로 가운데 두고 잘라 낸다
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
        borderWidth: selected ? 1.5 : 0,
        borderColor: colors['white-alpha']['50'],
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <View style={{ position: 'absolute', left: (size - PET_SIZE) / 2, top: (size - PET_SIZE) / 2 }}>
        <PixelSprite source={personaImageUrl(persona.type)} maxWidth={PET_SIZE} maxHeight={PET_SIZE} />
      </View>
      <View style={{ position: 'absolute', right: 2, top: 57, backgroundColor: colors['black-alpha']['25'], borderRadius: 12, paddingHorizontal: 8, paddingVertical: 2 }}>
        <Text style={[sans(10, 1.5), { color: colors['white-alpha']['75'] }]}>{`Lv.${persona.level}`}</Text>
      </View>
    </Pressable>
  );
});
