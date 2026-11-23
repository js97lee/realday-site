import fs from 'node:fs/promises';
import path from 'node:path';

const root=path.resolve(import.meta.dirname,'../dist');
const asset=(name)=>`/assets/${name}`;
const img=(file,alt,cls='',eager=false)=>`<img src="${asset(file)}" alt="${alt}" class="${cls}" ${eager?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
const arrow='<span aria-hidden="true">↗</span>';
const link=(url,label,cls='text-link')=>`<a class="${cls}" href="${url}">${label}${arrow}</a>`;
const label=(n,t)=>`<div class="section-label"><span>${n}</span><span>${t}</span></div>`;
const sectionHead=(n,en,heading,desc='')=>`${label(n,en)}<div class="section-heading"><h2>${heading}</h2>${desc?`<p>${desc}</p>`:''}</div>`;
const avoraURL = 'https://www.avora.ai.kr/';
const navItems=[['/expertise/','Expertise'],['/ventures/','Work'],['/about/','About']];
const languages = [
 { code: 'ko', prefix: '', name: '한국어', short: 'KO' },
 { code: 'en', prefix: '/en', name: 'English', short: 'EN' },
 { code: 'zh-CN', prefix: '/zh', name: '简体中文', short: '中文' }
];
const catalog = JSON.parse(await fs.readFile(new URL('./translations.json', import.meta.url), 'utf8'));
function translate(source, lang) {
 if (lang === 'ko') return source;
 const entry = catalog[source.trim()];
 if (entry) return source.replace(source.trim(), () => entry[lang === 'en' ? 0 : 1]);
 if (/[가-힣]/.test(source)) throw new Error('Missing translation for ' + source);
 return source;
}

// The templates contain only trusted static markup. Keep soft editorial breaks
// inside the translation unit so each language can choose its own line breaks.
function localize(markup, language) {
 if (language.code === 'ko') return markup;
 return markup.split(/(<(?!br>)[^>]*>)/g).map((part, i) => {
  if (i % 2 === 0) return translate(part, language.code);
  return part.replace('href="/assets/documents/REALDAY-company-profile.pdf"', `href="/assets/documents/REALDAY-company-profile-${language.code}.pdf"`)
   .replace(/(alt|aria-label|data-(?:open|close|role|output|error)-label)="([^"]*)"/g,
   (_, name, value) => name + '="' + translate(value, language.code) + '"')
   .replace(/href="(\/(?:avora\/|expertise\/|ventures\/|about\/|lab\/)?(?:#[^"]*)?)"/g,
    (_, route) => 'href="' + language.prefix + route + '"');
 }).join('');
}
const email = 'studio.realday@gmail.com';
function languageMenu(current, language) {
 const label = translate('언어 선택', language.code);
 return `<details class="language-menu"><summary aria-label="${label} (${language.name})">${language.short}</summary><div>${languages.map(option => `<a href="${option.prefix}${current}" lang="${option.code}" hreflang="${option.code}" ${option === language ? 'aria-current="true"' : ''}>${option.name}</a>`).join('')}</div></details>`;
}
function header(current){return `<a class="skip" href="#main">본문으로 건너뛰기</a><header class="site-header"><a class="logo" href="/" aria-label="REALDAY 홈">REALDAY<span class="logo-dot" aria-hidden="true"></span></a><span class="header-caption">AI MEDIA GROUP<br>SEOUL, SOUTH KOREA</span><nav id="navigation" aria-label="주요 메뉴"><details class="product-menu"><summary>프로덕트</summary><div><a href="/avora/" ${current==='/avora/'?'aria-current="page"':''}>AVORA</a></div></details>${navItems.map(([u,n])=>`<a href="${u}" ${current===u?'aria-current="page"':''}>${n}</a>`).join('')}</nav><a class="header-contact" data-contact-open aria-haspopup="dialog" href="mailto:${email}">문의하기</a><!--language-menu--><button data-open-label="메뉴 열기" data-close-label="메뉴 닫기" class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" aria-label="메뉴 열기"><span></span><span></span></button></header>`;}
const contactDialog = `<dialog class="contact-dialog" aria-labelledby="contact-title">
 <form class="contact-form">
  <div class="contact-heading"><h2 id="contact-title">문의하기</h2><button class="contact-close" type="button" aria-label="닫기">×</button></div>
  <p class="contact-recipient">${email}</p>
  <label>제목<input name="subject" required maxlength="180"></label>
  <label>문의 내용<textarea name="message" required rows="5"></textarea></label>
  <p class="contact-help">메일 앱에서 내용을 확인한 뒤 보내주세요.</p>
  <button class="header-contact" type="submit">메일 초안 열기</button>
 </form>
</dialog>`;
function footer(){return `<footer class="site-footer"><div class="footer-top"><a href="#top" class="back-top">Back to top ↑</a></div><a class="footer-word" href="/">REALDAY<span aria-hidden="true">✳</span></a><p class="footer-slogan" lang="en">FROM VISION TO INFINITE CREATION</p><div class="footer-grid"><div><span class="micro">AI MEDIA GROUP</span><p>AVORA · AI Content · Digital Service · Experience</p></div><div><a class="footer-contact" data-contact-open aria-haspopup="dialog" href="mailto:${email}">문의하기</a><a href="mailto:${email}">${email}</a><address class="footer-location"><a href="https://naver.me/FTXbudrx" target="_blank" rel="noopener"><strong>오시는 길 ↗</strong><span>서울특별시 성동구 아차산로5길 19, KL빌딩 503호</span></a></address></div><div class="footer-links"><a href="/assets/documents/REALDAY-company-profile.pdf" target="_blank" rel="noopener">회사소개서 ↗</a><a href="/lab/">R&D Lab ↗</a></div></div><div class="footer-bottom"><span>© 2026 REALDAY</span></div></footer>`;}
function page(title,description,body,current,language){
 const lang = language.code;
 if (lang !== 'ko') body = body.replace('<span lang="en">Jisu Lee</span>', '');
 title = translate(title, lang);
 description = translate(description, lang);
 const masthead = localize(header(current), language).replace('<!--language-menu-->', languageMenu(current, language));
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f7f8fa"><meta name="description" content="${description}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><title>${title}</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css?v=20261022"><link rel="stylesheet" href="/company.css?v=20261123g"></head><body id="top">${masthead}<main id="main">${localize(body, language)}</main>${localize(footer(), language)}${localize(contactDialog, language)}<script src="/company.js?v=20261123g" defer></script></body></html>`;}
const hero=(en,title,desc)=>`<section class="page-heading wrap"><div class="breadcrumb"><a href="/">REALDAY</a><span>/ ${en}</span></div><h1>${title}</h1><p class="page-description">${desc}</p></section>`;

const works=[
 {id:'art',category:'creative',tag:'AI CONTENT / MEDIA ART',title:'AI 콘텐츠·미디어 아트',image:'work-ai-art.jpg',alt:'리얼데이 AI 아트워크와 디저트 미디어 아트',desc:'비주얼 스토리텔링과 생성형 AI를 활용한 아트워크.',role:'비주얼 스토리텔링 · AI 아트워크',output:'비주얼 콘텐츠 · 미디어 아트',scope:'리얼데이 대표의 제작 포트폴리오',detail:'콘텐츠의 주제와 시각 언어를 정하고, 생성형 AI를 활용해 이미지의 표현을 탐구한 작업입니다. 디저트와 감각을 소재로 한 미디어 아트 작업을 포함합니다.'},
 {id:'xr',category:'creative',tag:'XR / HCI',title:'공간으로 확장한 사용자 경험',image:'work-xr.jpg',alt:'인터랙티브 미디어 전시 공간과 디지털 작품',desc:'공간과 인터랙션을 연결하는 미디어 전시 경험.',role:'XR · HCI · 사용자 경험 설계',output:'인터랙티브 미디어 · 공간 경험',scope:'리얼데이 대표의 제작 포트폴리오',detail:'화면의 정보와 실제 공간에서의 행동을 함께 살피며 인터랙티브 미디어 경험을 구성합니다. 사용자의 동선과 반응, 콘텐츠를 접하는 방식을 같은 설계 범위로 다룹니다.'},
 {id:'virtual',category:'creative',tag:'VIRTUAL IP',title:'버추얼 IP KXIZY',image:'work-virtual-ip.jpg',alt:'버추얼 아이돌 KXIZY의 그룹 비주얼',desc:'캐릭터의 세계관을 콘텐츠와 운영으로 연결.',role:'IP 기획 · 콘텐츠 제작 · 운영',output:'캐릭터 IP · 비주얼 콘텐츠',scope:'리얼데이 대표의 제작 포트폴리오',detail:'버추얼 아이돌 KXIZY 프로젝트의 IP 기획과 콘텐츠 제작·운영 경험입니다. 캐릭터의 표현과 콘텐츠 발행을 연결해 IP를 지속해서 경험할 수 있는 구성을 다룹니다.'},
 {id:'broadcast',category:'development',tag:'REALTIME / WEBRTC',title:'실시간 교육 방송 플랫폼',image:'work-broadcast.jpg',alt:'개발그룹의 실시간 교육 방송 플랫폼 화면',desc:'배우·연습생 교육을 위한 실시간 강의와 피드백.',role:'WebRTC 기반 P2P 화상 강의 구축',output:'실시간 방송 플랫폼 · 교육 콘텐츠 관리',scope:'개발그룹 기존 소개자료의 구축 사례',metric:'최대 동시 접속 244명',detail:'배우와 연습생의 비대면 트레이닝을 위한 실시간 방송 플랫폼 구축 경험입니다. 강의와 피드백, 교육 콘텐츠 관리가 이어지는 환경을 구성했습니다.'},
 {id:'marketing',category:'development',tag:'PLATFORM / CONTENT',title:'마케팅 플랫폼 운영',image:'work-marketing.jpg',alt:'미션과 리워드 기반 마케팅 플랫폼 화면',desc:'미션·리워드와 브랜드 콘텐츠를 연결한 운영 구조.',role:'미션·리워드 · 캠페인 · 콘텐츠 운영',output:'마케팅 플랫폼 · 캠페인 운영 체계',scope:'개발그룹 기존 소개자료의 운영 이력',metric:'회원 규모 37만 명',detail:'미션 수행형 리워드와 브랜드 캠페인, AI 콘텐츠 소재를 연결한 플랫폼 운영 경험입니다. 회원 규모는 개발그룹의 기존 자료에 기재된 해당 플랫폼 이력입니다.'},
 {id:'branding',category:'development',tag:'BRANDING / WEB & APP',title:'브랜드와 디지털 서비스',image:'work-branding.jpg',alt:'개발그룹의 브랜딩과 웹·앱 서비스 작업 모음',desc:'브랜드의 첫인상과 실제 서비스의 사용자 흐름.',role:'로고·그래픽 · 웹·앱 · 관리자',output:'브랜드 디자인 · 디지털 서비스',scope:'개발그룹 기존 소개자료의 수행·수주 이력',metric:'SW·디자인 외주 21건 / 브랜딩 14개 업체',detail:'로고와 카탈로그, 그래픽 시스템부터 웹·모바일 앱과 관리자·캠페인 페이지까지 이어지는 작업 경험입니다. 21건과 14개 업체는 각각 SW·디자인 수행과 브랜딩 수주에 대한 기존 이력입니다.'}
];
function workCard(w){return `<article class="work-card" id="${w.id}" data-category="${w.category}"><button class="work-open" type="button" data-work="${w.id}" aria-label="${w.title} 사례 보기"><span class="work-image">${img(w.image,w.alt)}<span class="work-arrow" aria-hidden="true">↗</span></span><span class="work-tag">${w.tag}</span><span class="work-title">${w.title}</span><span class="work-desc">${w.desc}</span></button></article>`;}
const workDialog=`<dialog data-role-label="수행 분야" data-output-label="산출물" data-error-label="사례 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." class="work-dialog" aria-labelledby="work-dialog-title"><button class="dialog-close" aria-label="사례 닫기" type="button">닫기 <span aria-hidden="true">×</span></button><div id="work-dialog-content"></div></dialog>`;
const teams=`<div class="team-grid"><article><span class="micro">PLANNING & DESIGN</span><h3>기획/디자인팀</h3><p class="team-lead">콘텐츠의 목적과<br>사용자 경험을 설계합니다.</p><ul><li>브랜드 방향과 메시지</li><li>서비스 흐름·UX/UI</li><li>스토리보드·비주얼 연출</li><li>AI 콘텐츠·XR·실무 교육</li></ul><p class="team-output">기획안 · 화면 시안 · 스토리보드</p></article><article><span class="micro">DEVELOPMENT GROUP</span><h3>개발팀</h3><p class="team-lead">작동하는 서비스와<br>운영 구조를 구현합니다.</p><ul><li>AI 기능·웹/앱 개발</li><li>API·관리자·외부 서비스 연동</li><li>권한과 데이터의 흐름</li><li>프로토타입·배포·운영 개선</li></ul><p class="team-output">프로토타입 · 서비스 · 운영자료</p></article></div>`;
const processRows=[['01','기획·요건','목적과 사용자, 서비스·콘텐츠 범위 정리','요구사항 정의서·기획안'],['02','디자인·연출','UX/UI와 비주얼, 스토리·장면 구성','화면 시안·스토리보드'],['03','프로토타입·개발','AI·웹/앱·관리자·미디어 기능 구현','프로토타입·테스트 버전'],['04','제작·출시','콘텐츠 검수와 서비스 배포','최종 제작물·서비스·사용 안내'],['05','운영·개선','사용자 반응과 기능, 콘텐츠 성과 검토','운영 리포트·개선안']];
const process=`<div class="process-table" role="table" aria-label="프로젝트 수행 과정과 산출물"><div class="process-table-head" role="row"><span role="columnheader">단계</span><span role="columnheader">주요 활동</span><span role="columnheader">대표 산출물</span></div>${processRows.map(r=>`<div class="process-row" role="row"><h3 role="cell"><span>${r[0]}</span>${r[1]}</h3><p role="cell">${r[2]}</p><p role="cell">${r[3]}</p></div>`).join('')}</div><p class="note">프로젝트 목적과 범위에 따라 산출물의 종류와 수준을 조정합니다.</p>`;

const home=`<section class="hero wrap"><div class="hero-wordmark"><h1>REALDAY</h1><span class="wordmark-star" aria-hidden="true">✳</span></div><div class="hero-meta"><span>AI MEDIA GROUP</span><a href="#product">IMAGINATION, MADE REAL. ↓</a></div><div class="hero-stage"><div class="hero-copy"><span class="eyebrow">DESIGN × AI × EXPERIENCE</span><h2>상상을 설계하고,<br>경험으로 만듭니다.</h2><p>자체 제품 AVORA를 중심으로<br>AI 콘텐츠와 디지털 서비스를 연결합니다.</p>${link('/avora/','메인 프로덕트 AVORA')}</div><figure class="hero-art">${img('realday-silver-blue.png','블루 평면과 실버 루프가 교차하는 리얼데이 브랜드 아트','',true)}<figcaption>REALDAY EXPLORATIONS <span>FORM × FUNCTION</span></figcaption></figure></div></section>
<section class="section wrap intro-section" id="about">${label('01','ABOUT REALDAY')}<div class="intro-layout"><h2>Creative thinking.<br>Real technology.<br><span>One experience.</span></h2><div><p class="lead">콘텐츠의 의도를<br>사용자 경험과 AI 서비스로.</p><p class="body-copy">리얼데이는 기획/디자인팀과 개발팀이 함께하는 AI 미디어 그룹입니다. 브랜드와 콘텐츠의 기획부터 실제로 작동하는 제품, 서비스의 운영까지 연결합니다.</p>${link('/about/','리얼데이의 관점')}</div></div></section>
<section class="product-section section" id="product"><div class="wrap">${label('02','OUR MAIN PRODUCT')}<div class="product-heading"><div><span class="product-kicker">BRAND AVATAR PLATFORM</span><h2>AVORA</h2></div><div><h3>브랜드의 얼굴이 되는<br>AI 아바타.</h3><p>캐릭터의 표정과 말투를 정하고, 브랜드 채널에 맞는 숏폼 콘텐츠를 기획합니다.</p>${link(avoraURL,'AVORA 공식 사이트')}</div></div><figure class="product-screen"><a href="${avoraURL}">${img('avora-live.jpg','AVORA 공식 홈의 아바타와 릴스 제작 시작 화면')}</a><figcaption><span>AVORA</span><span>공식 사이트 화면</span></figcaption></figure><div class="product-features"><div><span>01</span><h4>Avatar</h4><p>브랜드 캐릭터 설계</p></div><div><span>02</span><h4>Reels</h4><p>채널형 숏폼 제작</p></div><div><span>03</span><h4>Campaign</h4><p>캠페인 콘텐츠 기획</p></div></div></div></section>
<section class="section wrap work-section" id="ventures">${sectionHead('03','SELECTED WORK','만들어 온 경험.','콘텐츠와 공간, 서비스에서 축적한 작업.')}<div class="work-grid">${works.slice(0,3).map(workCard).join('')}</div><div class="section-end">${link('/ventures/','개발 사례까지 모두 보기')}</div></section>
<section class="section expertise-home" id="expertise"><div class="wrap">${sectionHead('04','OUR EXPERTISE','Different skills.<br><span>Connected work.</span>','기획의 의도와 구현의 완성도를 함께 봅니다.')}<div class="expertise-rows">${[['01','AI Content & IP','브랜드 콘텐츠 · 숏폼 · 가상 인물 · 버추얼 IP','content'],['02','Digital Service','AI 서비스 · 웹/앱 · API · 관리자 · Web3','software'],['03','Experience & Education','UX/UI · XR·HCI · 제작 실습 · 멘토링','design']].map(r=>`<a href="/expertise/#${r[3]}"><span>${r[0]}</span><h3>${r[1]}</h3><p>${r[2]}</p>${arrow}</a>`).join('')}</div></div></section>
<section class="section wrap team-section">${sectionHead('05','HOW WE WORK','기획과 디자인,<br>개발을 하나의 흐름으로.')} ${teams}<div class="section-end"><p>기획안부터 프로토타입, 콘텐츠와 운영자료까지 함께 검토합니다.</p>${link('/expertise/#process','수행 과정과 산출물')}</div></section>
<section class="profile-band wrap"><span class="micro">MORE ABOUT REALDAY</span><h2>리얼데이의 이야기를<br>한눈에.</h2>${link('/assets/documents/REALDAY-company-profile.pdf','회사소개서 PDF 보기','button-link')}</section>${workDialog}`;

const avoraGallery = [
 ['avora-start.jpg','브랜드 캐릭터와 채널 콘텐츠','아바타, 릴스, 캠페인 예시를 보여 주는 AVORA 화면'],
 ['avora-features.jpg','아바타 스타일과 브랜드 카피','아바타 스타일과 콘텐츠 운영 기능을 소개하는 AVORA 화면'],
 ['avora-reels.jpg','브랜드별 릴스 예시','세로형 브랜드 영상 샘플을 보여 주는 AVORA 화면']
];
const avora=`${hero('AVORA','AVORA','브랜드 전용 AI 아바타를 만들고, 채널에 맞는 콘텐츠를 기획하는 플랫폼.')}
<section class="avora-intro wrap">
 <div class="avora-entry">${link(avoraURL,'AVORA 공식 사이트')}</div>
 <figure class="product-screen"><a href="${avoraURL}">${img('avora-live.jpg','AVORA 공식 홈의 아바타와 릴스 제작 시작 화면','',true)}</a><figcaption><span>AVORA</span><span>공식 사이트 화면</span></figcaption></figure>
 <div class="avora-gallery">${avoraGallery.map(([file,caption,alt])=>`<figure>${img(file,alt)}<figcaption>${caption}</figcaption></figure>`).join('')}</div>
</section><section class="section avora-flow"><div class="wrap">${sectionHead('01','FILM STUDIO · v4.1.1','기획을 장면으로,<br>장면을 영상으로.','Film Studio v4.1.1 가이드의 영상 제작 단계입니다.')}<div class="stage-tabs" role="tablist" aria-label="AVORA 제작 단계"><button type="button" id="tab-plan" role="tab" aria-selected="true" aria-controls="panel-plan" tabindex="0">01 / 기획</button><button type="button" id="tab-scene" role="tab" aria-selected="false" aria-controls="panel-scene" tabindex="-1">02 / 장면 구성</button><button type="button" id="tab-edit" role="tab" aria-selected="false" aria-controls="panel-edit" tabindex="-1">03 / 편집·내보내기</button></div><div class="stage-panel guide-panel" id="panel-plan" role="tabpanel" aria-labelledby="tab-plan"><div><h3>콘텐츠의 목표와<br>메시지부터.</h3><p>연출 상담과 상세 스크립트로 목표 길이, 인물, 장면의 행동과 연출을 정합니다. 기획 내용을 버전으로 관리하며 제작의 기준을 구체화합니다.</p><ul><li>콘텐츠 목표와 로그라인</li><li>스크립트와 스토리보드</li><li>장면별 인물·행동·환경</li></ul></div></div><div class="stage-panel guide-panel" id="panel-scene" role="tabpanel" aria-labelledby="tab-scene" hidden><div><h3>인물과 자산을<br>장면의 맥락에 연결.</h3><p>이미지와 인물 자산을 참조하고 Shot별 제작을 진행합니다. 작품의 구성은 Film, Sequence, Scene, Shot의 구조로 관리합니다.</p><ul><li>인물·이미지 참조 관리</li><li>시작 이미지와 Shot 제작</li><li>장면별 자산 연결</li></ul></div></div><div class="stage-panel guide-panel" id="panel-edit" role="tabpanel" aria-labelledby="tab-edit" hidden><div><h3>컷과 소리, 자막을<br>한 편의 영상으로.</h3><p>컷의 순서와 길이, 전환을 조정합니다. 음성과 배경음악, 수동 자막과 SRT를 편집하고 내보내기 옵션을 설정합니다.</p><ul><li>컷 순서·트림·전환</li><li>음성·음악·자막 편집</li><li>해상도·프레임·MP4 내보내기</li></ul></div></div></div></section><section class="section wrap"><div class="split-heading"><h2>함께 만드는<br>프로젝트의 구조.</h2><div><p class="lead">개인 작업과 공동 제작을 연결합니다.</p><p class="body-copy">비공개 프로젝트와 클라우드 방, 이메일 초대와 역할 관리를 통해 공동 작업의 범위를 정합니다. 제작에 필요한 자산과 편집 과정을 프로젝트 단위로 다룹니다.</p><p class="note">기능 설명은 AVORA v4.1.1 사용자 가이드 기준입니다.</p></div></div></section><section class="next-section wrap"><span class="micro">EXPLORE REALDAY</span><h2>제품을 만드는 팀.</h2>${link('/about/#teams','리얼데이 팀 알아보기')}</section>`;

const capability=[
 ['content','01','AI Content & IP','브랜드의 메시지를<br>콘텐츠의 장면으로.','브랜드의 목적과 표현 기준을 정하고 AI 이미지·영상, 숏폼과 가상 인물 콘텐츠를 제작합니다. 캐릭터의 세계관과 콘텐츠 운영을 함께 다룹니다.',['콘텐츠 기획·스토리보드','AI 비주얼·브랜드 콘텐츠','MetaHuman·AI Influencer','버추얼 IP·콘텐츠 운영'],'스토리보드 · 비주얼 가이드 · 제작 콘텐츠','work-ai-art.jpg'],
 ['software','02','Digital Service','보이는 화면부터<br>운영하는 시스템까지.','웹·앱의 사용자 흐름과 AI 기능, API와 관리자 화면을 연결합니다. 개발그룹의 AX·SW SI와 블록체인 분야 경험을 바탕으로 서비스의 구현과 운영 구조를 구성합니다.',['웹·앱·백엔드·관리자','LLM·크롤링·벡터 DB','외부 API·업무 자동화','Web3·AI Contract'],'요구사항 정의서 · 프로토타입 · 서비스 · 운영자료','work-broadcast.jpg'],
 ['design','03','Experience & Education','직접 경험하고,<br>직접 만드는 배움.','UX/UI와 XR·HCI를 통해 콘텐츠를 접하는 환경을 설계합니다. 제작 과정에서 축적한 경험을 실습형 AI 교육, 멘토링과 해커톤으로 연결합니다.',['서비스 기획·UX/UI','공간·인터랙티브 미디어','AI 콘텐츠·바이브 코딩 교육','AI Agent 실무·멘토링'],'화면 시안 · 인터랙션 프로토타입 · 교육 결과물','work-xr.jpg']
];
const expertise=`${hero('EXPERTISE','Creative intent.<br><span>Working systems.</span>','콘텐츠의 기획과 디자인, 실제 서비스 구현을 연결합니다.<br>프로젝트의 목적에 맞춰 두 팀의 역량을 구성합니다.')}<nav class="chapter-nav wrap" aria-label="전문 분야"><a href="#content">AI Content & IP</a><a href="#software">Digital Service</a><a href="#design">Experience & Education</a><a href="#process">Process</a></nav>${capability.map((r,i)=>`<section class="section capability-section ${i%2?'tinted':''}" id="${r[0]}"><div class="wrap">${label(r[1],r[2].toUpperCase())}<div class="capability-layout"><div><h2>${r[3]}</h2><p>${r[4]}</p><ul>${r[5].map(t=>`<li>${t}</li>`).join('')}</ul><div class="deliverable"><span class="micro">DELIVERABLES</span><p>${r[6]}</p></div></div><figure>${img(r[7],r[2]+' 작업 예시')}<figcaption>${i===1?'개발그룹 기존 자료의 구축 사례':'리얼데이 대표 제작 포트폴리오'}</figcaption></figure></div></div></section>`).join('')}<section class="section wrap" id="process">${sectionHead('04','PROCESS & DELIVERABLES','과정마다,<br>확인할 수 있는 결과물.')} ${process}</section><section class="section education-section" id="education"><div class="wrap">${sectionHead('05','EDUCATION EXPERIENCE','제작 현장을<br>실습 교육으로.','대표 이지수의 강의·멘토링·퍼실리테이션 이력.')}<div class="education-list">${[['단국대학교','XR·AI 콘텐츠 프로그램 / AI 콘텐츠·바이브 코딩 워크숍 주강사'],['홍익대학교','XR·AI 콘텐츠 강의'],['연세대학교 / HUSS','AI 해커톤 / 2026 HUSS 인문융합 해커톤 퍼실리테이터'],['차세대 디스플레이 COSS','기업 멘토'],['카카오임팩트','협력 멘토'],['대전세무사회','AI Agent 워크숍 퍼실리테이터']].map(r=>`<div><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join('')}</div></div></section><section class="next-section wrap" id="hardware"><span class="micro">FURTHER EXPLORATIONS</span><h2 id="lifestyle">일상의 다음 쓰임을 연구합니다.</h2>${link('/lab/','하드웨어·라이프스타일 R&D')}</section>`;

const work=`${hero('SELECTED WORK','Made to be<br><span>experienced.</span>','콘텐츠와 공간, 브랜드와 서비스.<br>기획의 의도를 실제 결과물로 이어 온 작업을 소개합니다.')}<section class="section wrap work-index"><div class="work-toolbar"><span class="micro">SELECTED PROJECTS <span id="work-count">06</span></span><div class="work-filters" role="group" aria-label="사례 분야 필터"><button type="button" data-filter="all" aria-pressed="true">전체</button><button type="button" data-filter="creative" aria-pressed="false">콘텐츠·경험</button><button type="button" data-filter="development" aria-pressed="false">개발그룹</button></div></div><div class="work-grid work-grid-large">${works.map(workCard).join('')}</div><p class="note">콘텐츠·경험 사례는 리얼데이 대표 포트폴리오, 개발 사례는 개발그룹 기존 소개자료 기준입니다. 사례별 수치는 해당 프로젝트의 이력입니다.</p></section><section class="next-section wrap" id="avora"><span class="micro">OUR MAIN PRODUCT</span><h2>AVORA Film Studio</h2>${link('/avora/','기획부터 영상 완성까지')}</section><section class="related-links wrap" id="edu"><a href="/expertise/#education">AI 교육·멘토링 이력 ${arrow}</a><a href="/expertise/#design">XR·HCI 경험 설계 ${arrow}</a></section>${workDialog}`;

const about=`${hero('ABOUT REALDAY','Ideas into<br><span>real experiences.</span>','자체 제품 AVORA를 중심으로,<br>기획과 디자인, AI 개발을 연결하는 회사.')}<section class="section wrap about-statement">${label('01','OUR PERSPECTIVE')}<div class="split-heading"><h2>콘텐츠의 의도를<br>경험의 완성도로.</h2><div><p class="lead">우리는 브랜드와 서비스가<br>사용자에게 닿는 방식을 설계합니다.</p><p class="body-copy">리얼데이는 AI 영상·콘텐츠 제작과 디지털 서비스 개발을 함께 전개하는 AI 미디어 그룹입니다. 기획/디자인팀과 개발팀이 목적과 표현, 구현 가능성을 함께 검토합니다.</p><p class="body-copy">자체 제품 AVORA, 콘텐츠·버추얼 IP, 웹·앱과 AI 시스템, XR 경험과 교육으로 이 역량을 연결합니다.</p></div></div></section><section class="section team-about" id="teams"><div class="wrap">${sectionHead('02','OUR TEAMS','다른 전문성,<br>같은 프로젝트.')} ${teams}<div class="team-connection"><span>REALDAY</span><p>메인 프로덕트 AVORA<br>기획/디자인팀과 개발그룹의 개발팀</p></div></div></section><section class="section wrap founder-section" id="founder">${label('03','FOUNDER')}<div class="founder-layout"><figure>${img('founder-profile.jpg','리얼데이 대표 이지수')}<figcaption>Founder / REALDAY</figcaption></figure><div><span class="micro">디자이너 출신 대표</span><h2 class="founder-name">이지수<span lang="en">Jisu Lee</span></h2><p class="founder-description">UX/UI와 모션그래픽 디자이너로 일한 경험을 바탕으로 리얼데이를 이끌고 있습니다.</p><dl class="founder-facts"><div><dt>전문 분야</dt><dd>AI Agent · Physical AI<br>XR Media · HCI · UX/UI</dd></div><div><dt>주요 수상</dt><dd>Asia Design Award 2022<br>국립재활원 최우수상<br>OpenAI DevDay 1등상<br>국방 D4D 우수상</dd></div></dl></div></div></section><section class="section history-section"><div class="wrap">${sectionHead('04','DEVELOPMENT GROUP HISTORY','축적한 기술,<br>확장하는 경험.','개발그룹 기존 소개자료의 연혁을 소개합니다.')}<div class="history-grid">${[['2020','핀테크 예비창업팀 결성'],['2021','SW·디자인 외주 21건<br>글로벌 핀테크 제휴'],['2022','대학교 협력<br>LLM 기반 블록체인'],['2023','예비창업패키지<br>부안군 TP 스마트시티 SIROO 선정'],['2024','AI Contract 플랫폼<br>AX 기반 SW SI 운영'],['2026','MetaHuman·AI Influencer<br>콘텐츠 사업 확장']].map(r=>`<div><span>${r[0]}</span><p>${r[1]}</p></div>`).join('')}</div></div></section><section class="next-section wrap"><span class="micro">COMPANY PROFILE</span><h2>리얼데이 더 알아보기.</h2>${link('/assets/documents/REALDAY-company-profile.pdf','회사소개서 PDF 보기')}</section>`;

const research=[['robot','AI COMPANION','DaengDaeng Robot Lab','AI 반려로봇','대화와 움직임, 캐릭터의 표현과 물리적 제품의 구성을 함께 탐구합니다.','음성·행동 반응 시나리오 / 회로·센서·구동부와 AI 통합'],['glasses','WEARABLE','Smart Glasses','시선 가까이의 정보와 AI','착용 맥락과 정보 전달 방식을 살피며, 필요한 순간에 적절한 정보를 전달하는 사용 흐름을 연구합니다.','착용 상황과 동선 / 음성·시각 인터페이스'],['sachet','SENSORY LIFESTYLE','Sachet','향과 소재, 생활의 감각','향·소재·형태·패키지가 만드는 경험과 보관·휴대·사용 과정을 함께 연구합니다.','브랜드와 감각의 연결 / 패키지 프로토타입'],['wellness','HEALTHCARE','Tennis Wellness','운동을 이어가는 경험','테니스 활동의 준비와 플레이, 회복과 기록을 연결하는 웰니스 경험을 연구합니다.','운동 전후의 사용자 여정 / 활동 기록과 피드백'],['farm','SMART LIVING','Smart Farm','관찰에서 관리까지','환경을 관찰하는 센서와 관리 시스템, 사용자가 확인하는 화면을 연결하는 방향을 탐구합니다.','환경 데이터와 상태 표현 / 센서·소프트웨어 통합']];
const lab=`${hero('R&D LAB','Still curious.<br><span>Always exploring.</span>','화면 밖의 일상으로 확장하는 연구.<br>리얼데이가 탐구하는 하드웨어와 라이프스타일의 다음 쓰임.')}<section class="lab-visual wrap"><figure>${img('design-engineering.jpg','알루미늄 제품 부품과 블루 회로를 조합한 연구 콘셉트 이미지','',true)}<figcaption>하드웨어 연구 · AI 생성 콘셉트 이미지</figcaption></figure></section><section class="section wrap research-list">${research.map((r,i)=>`<article id="${r[0]}"><span class="micro">0${i+1} / ${r[1]}</span><div><h2>${r[2]}</h2><h3>${r[3]}</h3><p>${r[4]}</p><p class="research-scope">${r[5]}</p></div><span class="research-label">RESEARCH</span></article>`).join('')}</section><section class="next-section wrap" id="method"><span class="micro">QUESTION / PROTOTYPE / OBSERVE</span><h2>작동하는 형태로<br>질문을 확인합니다.</h2><p>사용 장면을 구체적인 질문으로 바꾸고, 작은 프로토타입으로 동작과 사용 과정을 관찰합니다.</p>${link('/expertise/','리얼데이의 구현 역량')}</section>`;

const pages=[['index.html','REALDAY — AI Media Group','AI 영상 제작 제품 AVORA를 중심으로 기획·디자인과 AI 개발을 연결하는 리얼데이.',home,'/'],['avora/index.html','AVORA — REALDAY','브랜드 전용 AI 아바타를 만들고, 채널에 맞는 콘텐츠를 기획하는 플랫폼.',avora,'/avora/'],['expertise/index.html','Expertise — REALDAY','AI 콘텐츠와 IP, 디지털 서비스, XR 경험과 교육. 리얼데이의 전문 분야와 수행 과정.',expertise,'/expertise/'],['ventures/index.html','Selected Work — REALDAY','리얼데이의 AI 콘텐츠, XR, 버추얼 IP와 개발그룹의 실시간 방송·플랫폼·브랜딩 사례.',work,'/ventures/'],['about/index.html','About — REALDAY','AVORA를 중심으로 기획/디자인팀과 개발팀을 연결하는 리얼데이. 대표 이지수와 조직의 경험.',about,'/about/'],['lab/index.html','R&D Lab — REALDAY','AI 반려로봇, 스마트 글래스, 감각과 웰니스, 스마트팜. 리얼데이의 연구 주제.',lab,'/lab/']];
for (const language of languages) {
 const output = path.join(root, language.prefix);
 for (const [file, title, desc, body, current] of pages) {
  const dest = path.join(output, file);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, page(title, desc, body, current, language));
 }
 const localizedWorks = works.map(work => {
  const result = { ...work };
  for (const key of ['tag', 'title', 'alt', 'desc', 'role', 'output', 'scope', 'detail', 'metric']) {
   if (result[key]) result[key] = translate(result[key], language.code);
  }
  return result;
 });
 await fs.writeFile(path.join(output, 'work-data.json'), JSON.stringify(localizedWorks));
}
console.log(`Rendered ${pages.length} pages in ${languages.length} languages.`);
