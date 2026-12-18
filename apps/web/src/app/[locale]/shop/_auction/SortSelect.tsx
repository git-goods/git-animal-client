import { Select } from '@gitanimals/ui-tailwind';

type OrderOptionType = 'CREATED_AT' | 'PRICE' | 'LEVEL';

const orderTypeOptions = [
  { label: 'Date', value: 'CREATED_AT' },
  { label: 'Price', value: 'PRICE' },
  { label: 'Level', value: 'LEVEL' },
];

export function OrderTypeSelect({
  value,
  onSelect,
}: {
  value?: OrderOptionType;
  onSelect: (orderType: OrderOptionType) => void;
}) {
  return (
    <Select
      defaultValue={orderTypeOptions[0].value}
      value={value}
      onValueChange={(value) => onSelect(value as OrderOptionType)}
    >
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {orderTypeOptions.map((option) => (
          <Select.Item key={option.value} value={option.value}>
            {option.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );
}

type SortDirectionOptionType = 'DESC' | 'ASC';

const sortDirectionOptions = [
  { label: 'Descending', value: 'DESC' },
  { label: 'Ascending', value: 'ASC' },
];

export function SortDirectionSelect({
  value,
  onSelect,
}: {
  value?: SortDirectionOptionType;
  onSelect: (sortDirection: SortDirectionOptionType) => void;
}) {
  return (
    <Select
      defaultValue={sortDirectionOptions[0].value}
      value={value}
      onValueChange={(value) => onSelect(value as SortDirectionOptionType)}
    >
      <Select.Trigger>
        <Select.Value />
      </Select.Trigger>
      <Select.Content>
        {sortDirectionOptions.map((option) => (
          <Select.Item key={option.value} value={option.value}>
            {option.label}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  );
}
