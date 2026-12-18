import { auctionQueries, userQueries } from '@gitanimals/react-query';
import { useQueryClient } from '@tanstack/react-query';

// 거래는 경매 목록·내 판매·히스토리와 내 펫 목록을 함께 바꾼다
export function useInvalidateAuction() {
  const queryClient = useQueryClient();

  return () => {
    queryClient.invalidateQueries({ queryKey: auctionQueries.allKey() });
    queryClient.invalidateQueries({ queryKey: userQueries.allPersonasKey() });
  };
}
