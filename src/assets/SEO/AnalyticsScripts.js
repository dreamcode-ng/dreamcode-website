// src/components/SEO/AnalyticsScripts.js
import React from 'react';
import Script from 'next/script';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';

const AnalyticsScripts = () => {
  return (
    <>
      {/* Google Analytics */}
      <Script
        async
        src="https://www.googletagmanager.com/gtag/js?id=G-TVBBE1WWWG"
        strategy="afterInteractive"
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-TVBBE1WWWG');
          `,
        }}
      />

      {/* Google Tag Manager */}
      <Script
        id="gtm-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            (function(w,d,s,l,i){w[l]=w[l]||[];
            w[l].push({'gtm.start': new Date().getTime(),event:'gtm.js'});
            var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';
            j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
            f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-W768FRC');
          `,
        }}
      />

      {/* Apollo Tracker */}
      <Script
        id="apollo-tracker"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            function initApollo(){
              var n=Math.random().toString(36).substring(7),
              o=document.createElement("script");
              o.src="https://assets.apollo.io/micro/website-tracker/tracker.iife.js?nocache="+n,
              o.async=!0,
              o.defer=!0,
              o.onload=function(){
                if(window.trackingFunctions){
                  window.trackingFunctions.onLoad({appId:"66549e0374e97d01ec2ddf69"})
                }
              };
              o.onerror=function(){
                // Third-party tracker unavailable — silently ignore (ad blockers, network, or domain downtime)
              };
              document.head.appendChild(o)
            }
            initApollo();
          `,
        }}
      />

      {/* Metricool Tracker */}
      <Script
        id="metricool-tracker"
        strategy="afterInteractive"
        src="https://tracker.metricool.com/resources/be.js"
        onLoad={() => {
          if(window.beTracker){
            window.beTracker.t({ hash: "1383e59c3327956f39c5068660123ff2" });
          }
        }}
        onError={() => {
          // Third-party tracker unavailable — silently ignore (ad blockers, network, or domain downtime)
        }}
      />

      {/* Vercel Web Analytics */}
      <Analytics />
      {/* Vercel Speed Insights */}
      <SpeedInsights />
    </>
  );
};

export default AnalyticsScripts;
