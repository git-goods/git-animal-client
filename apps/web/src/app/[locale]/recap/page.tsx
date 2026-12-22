import { getServerAuth } from '@/auth';
import { redirect } from '@/i18n/routing';

// 내 리캡으로 보낸다. 비로그인은 middleware 가 먼저 로그인으로 돌린다.
async function MyRecapPage() {
  const session = await getServerAuth();
  const username = session?.user?.name;
  redirect(username ? `/recap/${encodeURIComponent(username)}` : '/');
}

export default MyRecapPage;
