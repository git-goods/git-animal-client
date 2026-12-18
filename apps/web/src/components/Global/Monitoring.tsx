'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Script from 'next/script';
import { GoogleAnalytics, GoogleTagManager } from '@next/third-parties/google';
import { Analytics } from '@vercel/analytics/react';

import { config, MONITORING_KEY } from '@/constants/config';
import { isProd } from '@/constants/env';
import { useSyncAnalyticsUser } from '@/hooks/useSyncAnalyticsUser';
import { usePathname } from '@/i18n/routing';
import { initAnalytics, trackPageView } from '@/lib/analytics';

function Monitoring() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useSyncAnalyticsUser();

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    const url = pathname + searchParams.toString();
    trackPageView(url);
  }, [pathname, searchParams]);

  if (!isProd) return <></>;

  return (
    <>
      <GoogleAnalytics gaId={config.monitoring.GA} />
      <GoogleTagManager gtmId={config.monitoring.GTM} />
      <Analytics />
      <Script id="clarity-init" strategy="afterInteractive">
        {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${config.monitoring.CLARITY}");`}
      </Script>

      <Script
        strategy="afterInteractive"
        src={`https://d-collect.jennifersoft.com/${MONITORING_KEY.JENNIFER}/demian.js`}
      />
      <Script
        id="jennifer-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
                (function(j,ennifer) {
                    j['dmndata']=[];j['jenniferFront']=function(args){window.dmndata.push(args)};
                    j['dmnaid']=ennifer;j['dmnatime']=new Date();j['dmnanocookie']=false;j['dmnajennifer']='JENNIFER_FRONT@INTG';
                }(window, '${config.monitoring.JENNIFER}'));
      `,
        }}
      />
    </>
  );
}

export default Monitoring;
