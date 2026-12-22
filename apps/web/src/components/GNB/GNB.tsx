import { MediaQuery } from '../MediaQuery';

import { DesktopGNB } from './DesktopGNB';
import { MobileGNB } from './MobileGNB';

// dark: 검은 배경 페이지(XMAS_2026 이벤트)용. 흰 헤더가 화면과 따로 놀지 않게 한다.
async function GNB({ mobileHideAtTop = false, dark = false }: { mobileHideAtTop?: boolean; dark?: boolean }) {
  return (
    <MediaQuery mobile={<MobileGNB hideAtTop={mobileHideAtTop} dark={dark} />} desktop={<DesktopGNB dark={dark} />} />
  );
}

export default GNB;
