import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'운·돈 | 나를 읽고, 내일을 만나는 곳',description:'평생사주부터 인연, 재물과 직업, 타로와 손금까지. 나의 이야기를 읽는 개인 맞춤 운세 상담.'};
export default function RootLayout({children}:LayoutProps<'/'>){return <html lang="ko"><head><link rel="stylesheet" href="/undon-v2/app.css"/></head><body>{children}</body></html>}
