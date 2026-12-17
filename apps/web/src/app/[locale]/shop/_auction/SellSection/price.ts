export const MAX_PRICE = 100_000_000;

export const clampPrice = (value: number) => Math.min(value, MAX_PRICE);

export const priceInputStyle =
  'flex h-[55px] pt-[14px] pr-[14px] pb-[13px] pl-[20px] items-start gap-[8px] w-full outline-none rounded-[8px] border border-white-alpha-25 glyph16-regular text-white placeholder:glyph16-regular placeholder:text-white-alpha-75 [&::-webkit-outer-spin-button]:[-webkit-appearance:none] [&::-webkit-outer-spin-button]:m-0 [&::-webkit-inner-spin-button]:[-webkit-appearance:none] [&::-webkit-inner-spin-button]:m-0';
