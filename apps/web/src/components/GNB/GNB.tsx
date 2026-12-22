import { MediaQuery } from '../MediaQuery';

import { DesktopGNB } from './DesktopGNB';
import { MobileGNB } from './MobileGNB';
import { XmasEventPromo } from './XmasEventPromo';

// dark: 검은 배경 페이지(이벤트·홈·상점)용. 흰 헤더가 화면과 따로 놀지 않게 한다.
// eventPromo: 크리스마스 이벤트 팝업(하루 한 번)과 왼쪽 아래 바로가기. 이벤트 페이지는 끈다.
// eventPill: 바로가기만 끈다(이벤트 버튼이 이미 있는 홈).
async function GNB({
  mobileHideAtTop = false,
  dark = false,
  eventPromo = true,
  eventPill = true,
}: {
  mobileHideAtTop?: boolean;
  dark?: boolean;
  eventPromo?: boolean;
  eventPill?: boolean;
}) {
  return (
    <>
      <MediaQuery mobile={<MobileGNB hideAtTop={mobileHideAtTop} dark={dark} />} desktop={<DesktopGNB dark={dark} />} />
      {eventPromo && <XmasEventPromo pill={eventPill} />}
    </>
  );
}

export default GNB;
