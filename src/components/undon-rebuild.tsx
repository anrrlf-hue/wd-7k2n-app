import Script from 'next/script';
import UndonPalmBridge from './undon-palm-bridge';
import UndonLiveBridge from './undon-live-bridge';
export default function UndonRebuild({initialEntrance=false}:{initialEntrance?:boolean}){return <><div id="undon-rebuild" className="ud2">{initialEntrance?<main className="ud2-quiet-boot" aria-live="polite"><span className="ud2-sr-only">서재 입장 화면을 준비하고 있습니다.</span></main>:<><header className="ud2-boot"><strong>운·돈</strong><span>당신의 이야기가 시작되는 곳</span></header><main className="ud2-boot-main" aria-live="polite">서재를 열고 있습니다.</main></>}</div><UndonLiveBridge/><UndonPalmBridge/><Script src="/undon-v2/app.js" strategy="afterInteractive"/></>}
