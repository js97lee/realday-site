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
const avoraWordmark = '<img class="avora-wordmark" src="/assets/avora-logo.webp" width="1024" height="202" alt="AVORA">';
const navItems = [
 ['/about/', '회사 소개'],
 ['/avora/', avoraWordmark],
 ['/ax-education/', 'AX 교육'],
 ['/ventures/', '프로젝트'],
 ['/press/', '보도자료']
];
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
   .replace(/href="(\/(?:avora\/|ax-education\/|ventures\/|press\/|about\/|lab\/)?(?:#[^"]*)?)"/g,
    (_, route) => 'href="' + language.prefix + route + '"');
 }).join('');
}
const email = 'studio.realday@gmail.com';
function languageMenu(current, language) {
 const label = translate('언어 선택', language.code);
 return `<details class="language-menu"><summary aria-label="${label} (${language.name})">${language.short}</summary><div>${languages.map(option => `<a href="${option.prefix}${current}" lang="${option.code}" hreflang="${option.code}" ${option === language ? 'aria-current="true"' : ''}>${option.name}</a>`).join('')}</div></details>`;
}
function header(current){return `<a class="skip" href="#main">본문으로 건너뛰기</a><header class="site-header"><a class="logo" href="/" aria-label="REALDAY 홈">REALDAY<span class="logo-dot" aria-hidden="true"></span></a><span class="header-caption" lang="en">AI MEDIA TECH GROUP</span><nav id="navigation" aria-label="주요 메뉴">${navItems.map(([u,n])=>`<a href="${u}" ${current===u?'aria-current="page"':''}>${n}</a>`).join('')}</nav><a class="header-contact" data-contact-open aria-haspopup="dialog" href="mailto:${email}">문의하기</a><!--language-menu--><button data-open-label="메뉴 열기" data-close-label="메뉴 닫기" class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" aria-label="메뉴 열기"><span></span><span></span></button></header>`;}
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
const sloganLines = ['FROM VISION', 'TO INFINITE', 'CREATION'];
const brandSlogan = sloganLines.join(' ');
function footer(){return `<footer class="site-footer"><div class="footer-top"><a href="#top" class="back-top">Back to top ↑</a></div><a class="footer-word" href="/">REALDAY<span aria-hidden="true">✳</span></a><p class="footer-slogan" lang="en">${brandSlogan}</p><div class="footer-grid"><div><span class="micro">AI MEDIA GROUP</span><p>AVORA · AI Content · Digital Service · Experience</p></div><div><a class="footer-contact" data-contact-open aria-haspopup="dialog" href="mailto:${email}">문의하기</a><a href="mailto:${email}">${email}</a><address class="footer-location"><a href="https://naver.me/FTXbudrx" target="_blank" rel="noopener"><strong>오시는 길 ↗</strong><span>서울특별시 성동구 아차산로5길 19, KL빌딩 503호</span></a></address></div><div class="footer-links"><a href="/assets/documents/REALDAY-company-profile.pdf" target="_blank" rel="noopener">회사소개서 ↗</a><a href="/lab/">R&D Lab ↗</a></div></div><div class="footer-bottom"><span>© 2026 REALDAY</span></div></footer>`;}
function page(title,description,body,current,language){
 const lang = language.code;
 title = translate(title, lang);
 description = translate(description, lang);
 const masthead = localize(header(current), language).replace('<!--language-menu-->', languageMenu(current, language));
 const homeStyle = current === '/' ? '<link rel="stylesheet" href="/home.css?v=20261207j">' : '';
 const aboutStyle = current === '/about/' ? '<link rel="stylesheet" href="/about.css?v=20261207e">' : '';
 const projectStyle = ['/', '/ventures/', '/press/'].includes(current) ? '<link rel="stylesheet" href="/project.css?v=20261207g">' : '';
 const expertiseStyle = current === '/ax-education/' ? '<link rel="stylesheet" href="/expertise.css?v=20261207b">' : '';
 return `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#f7f8fa"><meta name="description" content="${description}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:type" content="website"><title>${title}</title><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/styles.css?v=20261206"><link rel="stylesheet" href="/company.css?v=20261207f">${homeStyle}${projectStyle}${expertiseStyle}${aboutStyle}</head><body id="top">${masthead}<main id="main">${localize(body, language)}</main>${localize(footer(), language)}${localize(contactDialog, language)}<script src="/company.js?v=20261207b" defer></script></body></html>`;}
function banner({name, titleId, title, description, image, slogan, lead, actions, note}) {
 return `<section class="page-banner ${name}" aria-labelledby="${titleId}">
  ${img(image, '', 'banner-media', true)}
  <div class="wrap banner-copy">
   ${slogan ? `<p class="banner-slogan" lang="en">${slogan}</p>` : ''}<h1 id="${titleId}">${title}</h1>
   ${lead ? `<p class="banner-lead">${lead}</p>` : ''}<p class="banner-description">${description}</p>
   ${actions ? `<div class="banner-actions">${actions}</div>` : ''}${note || ''}</div>
 </section>`;
}

const works=[
 {id:'art',category:'creative',tag:'AI CONTENT / MEDIA ART',title:'AI 콘텐츠·미디어 아트',image:'work-ai-art.jpg',alt:'리얼데이 AI 아트워크와 디저트 미디어 아트',desc:'비주얼 스토리텔링과 생성형 AI를 활용한 아트워크.',role:'비주얼 스토리텔링 · AI 아트워크',output:'비주얼 콘텐츠 · 미디어 아트',scope:'리얼데이 대표의 제작 포트폴리오',detail:'콘텐츠의 주제와 시각 언어를 정하고, 생성형 AI를 활용해 이미지의 표현을 탐구한 작업입니다. 디저트와 감각을 소재로 한 미디어 아트 작업을 포함합니다.'},
 {id:'xr',category:'creative',tag:'XR / HCI',title:'공간으로 확장한 사용자 경험',image:'work-xr.jpg',alt:'인터랙티브 미디어 전시 공간과 디지털 작품',desc:'공간과 인터랙션을 연결하는 미디어 전시 경험.',role:'XR · HCI · 사용자 경험 설계',output:'인터랙티브 미디어 · 공간 경험',scope:'리얼데이 대표의 제작 포트폴리오',detail:'화면의 정보와 실제 공간에서의 행동을 함께 살피며 인터랙티브 미디어 경험을 구성합니다. 사용자의 동선과 반응, 콘텐츠를 접하는 방식을 같은 설계 범위로 다룹니다.'},
 {id:'virtual',category:'creative',tag:'VIRTUAL IP',title:'버추얼 IP KXIZY',image:'work-virtual-ip.jpg',alt:'버추얼 아이돌 KXIZY의 그룹 비주얼',desc:'캐릭터의 세계관을 콘텐츠와 운영으로 연결.',role:'IP 기획 · 콘텐츠 제작 · 운영',output:'캐릭터 IP · 비주얼 콘텐츠',scope:'리얼데이 대표의 제작 포트폴리오',detail:'버추얼 아이돌 KXIZY 프로젝트의 IP 기획과 콘텐츠 제작·운영 경험입니다. 캐릭터의 표현과 콘텐츠 발행을 연결해 IP를 지속해서 경험할 수 있는 구성을 다룹니다.'},
 {id:'broadcast',category:'development',tag:'REALTIME / WEBRTC',title:'실시간 교육 방송 플랫폼',image:'work-broadcast.jpg',alt:'개발그룹의 실시간 교육 방송 플랫폼 화면',desc:'배우·연습생 교육을 위한 실시간 강의와 피드백.',role:'WebRTC 기반 P2P 화상 강의 구축',output:'실시간 방송 플랫폼 · 교육 콘텐츠 관리',scope:'개발그룹 기존 소개자료의 구축 사례',metric:'최대 동시 접속 244명',detail:'배우와 연습생의 비대면 트레이닝을 위한 실시간 방송 플랫폼 구축 경험입니다. 강의와 피드백, 교육 콘텐츠 관리가 이어지는 환경을 구성했습니다.'},
 {id:'marketing',category:'development',tag:'PLATFORM / CONTENT',title:'마케팅 플랫폼 운영',image:'work-marketing.jpg',alt:'미션과 리워드 기반 마케팅 플랫폼 화면',desc:'미션·리워드와 브랜드 콘텐츠를 연결한 운영 구조.',role:'미션·리워드 · 캠페인 · 콘텐츠 운영',output:'마케팅 플랫폼 · 캠페인 운영 체계',scope:'개발그룹 기존 소개자료의 운영 이력',metric:'회원 규모 37만 명',detail:'미션 수행형 리워드와 브랜드 캠페인, AI 콘텐츠 소재를 연결한 플랫폼 운영 경험입니다. 회원 규모는 개발그룹의 기존 자료에 기재된 해당 플랫폼 이력입니다.'},
 {id:'branding',category:'development',tag:'BRANDING / WEB & APP',title:'브랜드와 디지털 서비스',image:'work-branding.jpg',alt:'개발그룹의 브랜딩과 웹·앱 서비스 작업 모음',desc:'브랜드의 첫인상과 실제 서비스의 사용자 흐름.',role:'로고·그래픽 · 웹·앱 · 관리자',output:'브랜드 디자인 · 디지털 서비스',scope:'개발그룹 기존 소개자료의 수행·수주 이력',metric:'SW·디자인 외주 21건 / 브랜딩 14개 업체',detail:'로고와 카탈로그, 그래픽 시스템부터 웹·모바일 앱과 관리자·캠페인 페이지까지 이어지는 작업 경험입니다. 21건과 14개 업체는 각각 SW·디자인 수행과 브랜딩 수주에 대한 기존 이력입니다.'}
];
function projectCard(project, description, featured = false) {
 return `<article class="work-card project-card" id="${project.id}" data-category="${project.category}">
  <button class="project-open" type="button" data-work="${project.id}" aria-haspopup="dialog" aria-label="${project.title} 사례 보기">
   <span class="project-image">${img(project.image, project.alt)}${featured ? `<span class="showcase-scope" aria-hidden="true">${project.role}</span>` : ''}</span>
   <span class="project-name">${project.title}</span>
   <span class="project-discipline">${project.tag}</span>
   <span class="project-description">${description}</span>
   <span class="project-more">자세히 보기</span>
  </button>
 </article>`;
}
const workDialog=`<dialog data-role-label="수행 분야" data-output-label="산출물" data-error-label="사례 정보를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요." class="work-dialog" aria-labelledby="work-dialog-title"><button class="dialog-close" aria-label="사례 닫기" type="button">닫기 <span aria-hidden="true">×</span></button><div id="work-dialog-content"></div></dialog>`;
const teams=`<div class="team-grid"><article><span class="micro">PLANNING & DESIGN</span><h3>기획/디자인팀</h3><p class="team-lead">콘텐츠의 목적과<br>사용자 경험을 설계합니다.</p><ul><li>브랜드 방향과 메시지</li><li>서비스 흐름·UX/UI</li><li>스토리보드·비주얼 연출</li><li>AI 콘텐츠·XR·실무 교육</li></ul><p class="team-output">기획안 · 화면 시안 · 스토리보드</p></article><article><span class="micro">DEVELOPMENT GROUP</span><h3>개발팀</h3><p class="team-lead">작동하는 서비스와<br>운영 구조를 구현합니다.</p><ul><li>AI 기능·웹/앱 개발</li><li>API·관리자·외부 서비스 연동</li><li>권한과 데이터의 흐름</li><li>프로토타입·배포·운영 개선</li></ul><p class="team-output">프로토타입 · 서비스 · 운영자료</p></article></div>`;
const processRows=[['01','기획·요건','목적과 사용자, 서비스·콘텐츠 범위 정리','요구사항 정의서·기획안'],['02','디자인·연출','UX/UI와 비주얼, 스토리·장면 구성','화면 시안·스토리보드'],['03','프로토타입·개발','AI·웹/앱·관리자·미디어 기능 구현','프로토타입·테스트 버전'],['04','제작·출시','콘텐츠 검수와 서비스 배포','최종 제작물·서비스·사용 안내'],['05','운영·개선','사용자 반응과 기능, 콘텐츠 성과 검토','운영 리포트·개선안']];
const process=`<div class="process-table" role="table" aria-label="프로젝트 수행 과정과 산출물"><div class="process-table-head" role="row"><span role="columnheader">단계</span><span role="columnheader">주요 활동</span><span role="columnheader">대표 산출물</span></div>${processRows.map(r=>`<div class="process-row" role="row"><h3 role="cell"><span>${r[0]}</span>${r[1]}</h3><p role="cell">${r[2]}</p><p role="cell">${r[3]}</p></div>`).join('')}</div><p class="note">프로젝트 목적과 범위에 따라 산출물의 종류와 수준을 조정합니다.</p>`;

const mediaEngineSteps = [
 ['plan', '연출 입력', '장면과 대사를 입력합니다.'],
 ['models', '모델 선택', '엔진이 컷에 맞는 모델을 고릅니다.'],
 ['scene', '미디어 생성', '이미지·영상·음성을 생성합니다.'],
 ['edit', 'AVORA 편집', '제작팀이 컷을 고르고 다듬습니다.']
];
const realAI = `<section class="real-ai" id="real-ai" aria-labelledby="real-ai-title"><div class="wrap">
 <div class="engine-heading"><h2 id="real-ai-title" lang="en">REAL AI</h2>
  <p>RealAI는 리얼데이의 자체 미디어 엔진입니다. 연출 지시를 컷별 작업으로 나누고, 필요한 AI 모델을 순서대로 연결합니다.</p>
 </div>
 <div class="engine-body"><ol class="engine-workflow" role="list">
  ${mediaEngineSteps.map(([icon, title, text]) => `<li>
   <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/assets/avora-stage-icons.svg?v=20261207#${icon}"></use></svg>
   <h3>${title}</h3><p>${text}</p>
  </li>`).join('')}
 </ol><figure class="engine-output">
  <video width="1080" height="1920" controls playsinline preload="none" aria-label="안동사과 쇼호스트 영상" poster="/assets/avora-films/andong-apples.webp">
   <source src="/assets/avora-films/andong-apples.mp4" type="video/mp4"><a href="/assets/avora-films/andong-apples.mp4">안동사과 쇼호스트 영상</a>
  </video>
 </figure></div>
</div></section>`;

const home=`${banner({
 name: 'landing-banner', titleId: 'cover-title', title: `<span lang="en">${sloganLines.map(line => `<span class="slogan-line">${line}</span>`).join(' ')}</span>`,
 lead: '상상을 설계하고, 경험으로 만듭니다.',
 description: '자체 제품 AVORA를 중심으로 AI 콘텐츠와 디지털 서비스를 연결합니다.',
 image: 'realday-silver-blue.png',
 actions: '<a href="#ventures">프로젝트 보기<span aria-hidden="true">↓</span></a><a href="/avora/">AVORA<span aria-hidden="true">↗</span></a>'
})}
<section class="section wrap showcase" id="ventures" aria-labelledby="showcase-title">
 <div class="showcase-heading"><h2 id="showcase-title" lang="en">Our Project</h2>${link('/ventures/','전체 프로젝트 보기')}</div>
 <div class="project-grid">${[works[0], works[3]].map(project => projectCard(project, project.desc, true)).join('')}</div>
</section>
<section class="section wrap intro-section" id="about">${label('01','ABOUT REALDAY')}<div class="intro-layout"><h2>Creative thinking.<br>Real technology.<br><span>One experience.</span></h2><div><p class="lead">콘텐츠의 의도를<br>사용자 경험과 AI 서비스로.</p><p class="body-copy">리얼데이는 기획/디자인팀과 개발팀이 함께하는 AI 미디어 그룹입니다. 브랜드와 콘텐츠의 기획부터 실제로 작동하는 제품, 서비스의 운영까지 연결합니다.</p>${link('/about/','리얼데이의 관점')}</div></div></section>
<section class="section product-feature" id="product"><div class="wrap">
 ${label('02','OUR MAIN PRODUCT')}
 <div class="product-spread">
  <div class="product-story"><span class="product-kicker">BRAND AVATAR PLATFORM</span><h2>${avoraWordmark}</h2><h3>브랜드의 얼굴이 되는<br>AI 아바타.</h3>
   <p>캐릭터의 표정과 말투를 정하고, 브랜드 채널에 맞는 숏폼 콘텐츠를 기획합니다.</p>
   <div class="product-actions">${link('/avora/','메인 프로덕트 AVORA','product-primary')}${link(avoraURL,'AVORA 공식 사이트')}</div>
  </div>
  <figure class="product-preview"><a href="${avoraURL}">${img('avora-live.jpg','AVORA 공식 홈의 아바타와 릴스 제작 시작 화면')}</a></figure>
 </div>
 <div class="feature-list"><div><h4>Avatar</h4><p>브랜드 캐릭터 설계</p></div><div><h4>Reels</h4><p>채널형 숏폼 제작</p></div><div><h4>Campaign</h4><p>캠페인 콘텐츠 기획</p></div></div>
</div></section>
${realAI}
<section class="section wrap team-section" id="process">
 ${sectionHead('03','HOW WE WORK','기획과 디자인,<br>개발을 하나의 흐름으로.','기획안부터 프로토타입, 콘텐츠와 운영자료까지 함께 검토합니다.')}
 ${process}<div class="section-end">${link('/about/#teams','기획·디자인팀과 개발팀 보기')}</div>
</section>
<section class="profile-band wrap"><span class="micro">MORE ABOUT REALDAY</span><h2>리얼데이의 이야기를<br>한눈에.</h2>${link('/assets/documents/REALDAY-company-profile.pdf','회사소개서 PDF 보기','button-link')}</section>${workDialog}`;

const avoraGallery = [
 ['avora-start.jpg','브랜드 캐릭터와 채널 콘텐츠','아바타, 릴스, 캠페인 예시를 보여 주는 AVORA 화면'],
 ['avora-features.jpg','아바타 스타일과 브랜드 카피','아바타 스타일과 콘텐츠 운영 기능을 소개하는 AVORA 화면'],
 ['avora-reels.jpg','브랜드별 릴스 예시','세로형 브랜드 영상 샘플을 보여 주는 AVORA 화면']
];
const avoraFilms = [
 {file:'baekho-willowwood', category:'AI 인플루언서', title:'백호 × 윌로우드 위스키'},
 {file:'andong-apples', category:'쇼호스트', title:'안동사과'}
];
const avoraStills = [
 {file:'bag-worn', category:'패션', title:'숄더백', alt:'버건디 숄더백을 어깨에 멘 모델'},
 {file:'serum-model', category:'뷰티', title:'세럼', alt:'분홍색 세럼 병을 든 모델'}
];
const avoraExamples = `<section class="section wrap avora-examples" id="content-examples" aria-labelledby="examples-title">
 <div class="avora-examples-heading"><h2 id="examples-title">콘텐츠 제작 사례</h2>
  ${link(avoraURL, 'Avora 바로가기', 'avora-examples-link')}
 </div>
 <div class="avora-case-grid">
  ${avoraFilms.map(({file, category, title}) => `<article class="avora-case">
   <header><h3>${category}</h3><p id="film-${file}">${title}</p></header>
   <video width="1080" height="1920" controls playsinline preload="none" aria-labelledby="film-${file}" poster="/assets/avora-films/${file}.webp">
    <source src="/assets/avora-films/${file}.mp4" type="video/mp4">
    <a href="/assets/avora-films/${file}.mp4">${title}</a>
   </video>
  </article>`).join('')}
  ${avoraStills.map(({file, category, title, alt}) => `<article class="avora-case">
   <header><h3>${category}</h3><p>${title}</p></header>
   ${img('avora-stills/'+file+'.webp', alt)}
  </article>`).join('')}
 </div>
</section>`;
const avoraStages = [
 ['plan', '01 / 기획'],
 ['scene', '02 / 장면 구성'],
 ['edit', '03 / 편집·내보내기']
];
const avora=`${banner({
 name: 'avora-banner', titleId: 'avora-title', title: avoraWordmark,
 description: '브랜드 전용 AI 아바타를 만들고, 채널에 맞는 콘텐츠를 기획하는 플랫폼.',
 image: 'banners/avora-campaigns.webp', actions: link(avoraURL, 'AVORA 공식 사이트', 'banner-link')
})}
<section class="avora-intro wrap">
 <figure class="product-screen"><a href="${avoraURL}">${img('avora-live.jpg','AVORA 공식 홈의 아바타와 릴스 제작 시작 화면','',true)}</a><figcaption><span>AVORA</span><span>공식 사이트 화면</span></figcaption></figure>
 <div class="avora-gallery">${avoraGallery.map(([file,caption,alt])=>`<figure>${img(file,alt)}<figcaption>${caption}</figcaption></figure>`).join('')}</div>
</section><section class="section avora-flow" id="film-studio"><div class="wrap">${sectionHead('01','FILM STUDIO · v4.1.1','기획을 장면으로,<br>장면을 영상으로.','Film Studio v4.1.1 가이드의 영상 제작 단계입니다.')}<div class="stage-tabs" role="tablist" aria-label="AVORA 제작 단계">${avoraStages.map(([id, title], index) => `
 <button type="button" id="tab-${id}" role="tab" aria-selected="${index === 0}" aria-controls="panel-${id}" tabindex="${index === 0 ? 0 : -1}">
  <svg class="stage-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/assets/avora-stage-icons.svg#${id}"></use></svg>
  <span>${title}</span>
 </button>`).join('')}</div><div class="stage-panel guide-panel" id="panel-plan" role="tabpanel" aria-labelledby="tab-plan"><div><h3>콘텐츠의 목표와<br>메시지부터.</h3><p>연출 상담과 상세 스크립트로 목표 길이, 인물, 장면의 행동과 연출을 정합니다. 기획 내용을 버전으로 관리하며 제작의 기준을 구체화합니다.</p><ul><li>콘텐츠 목표와 로그라인</li><li>스크립트와 스토리보드</li><li>장면별 인물·행동·환경</li></ul></div></div><div class="stage-panel guide-panel" id="panel-scene" role="tabpanel" aria-labelledby="tab-scene" hidden><div><h3>인물과 자산을<br>장면의 맥락에 연결.</h3><p>이미지와 인물 자산을 참조하고 Shot별 제작을 진행합니다. 작품의 구성은 Film, Sequence, Scene, Shot의 구조로 관리합니다.</p><ul><li>인물·이미지 참조 관리</li><li>시작 이미지와 Shot 제작</li><li>장면별 자산 연결</li></ul></div></div><div class="stage-panel guide-panel" id="panel-edit" role="tabpanel" aria-labelledby="tab-edit" hidden><div><h3>컷과 소리, 자막을<br>한 편의 영상으로.</h3><p>컷의 순서와 길이, 전환을 조정합니다. 음성과 배경음악, 수동 자막과 SRT를 편집하고 내보내기 옵션을 설정합니다.</p><ul><li>컷 순서·트림·전환</li><li>음성·음악·자막 편집</li><li>해상도·프레임·MP4 내보내기</li></ul></div></div></div></section><section class="section wrap"><div class="split-heading"><h2>함께 만드는<br>프로젝트의 구조.</h2><div><p class="lead">개인 작업과 공동 제작을 연결합니다.</p><p class="body-copy">비공개 프로젝트와 클라우드 방, 이메일 초대와 역할 관리를 통해 공동 작업의 범위를 정합니다. 제작에 필요한 자산과 편집 과정을 프로젝트 단위로 다룹니다.</p><p class="note">기능 설명은 AVORA v4.1.1 사용자 가이드 기준입니다.</p></div></div></section>
${avoraExamples}`;

const education = `${banner({
 name: 'education-cover', titleId: 'education-title', title: '<span lang="en">AX Education</span>',
 lead: 'AI를 쓰는 법을, 직접 만들며 배웁니다.',
 description: '콘텐츠 제작부터 바이브 코딩, 업무에 쓰는 AI 에이전트까지. 리얼데이의 제작 경험을 워크숍과 멘토링으로 연결합니다.',
 image: 'xr-spatial.jpg',
 actions: `<a href="#education">교육 이력 보기 ↓</a><a href="mailto:${email}" data-contact-open aria-haspopup="dialog">교육 문의 ↗</a>`
})}
<section class="section wrap education-topics" aria-labelledby="topics-title">
 ${label('01','WORKSHOPS')}<h2 id="topics-title">교육 주제</h2>
 <div class="topic-grid">
  <article><h3>AI 콘텐츠 제작</h3><p>생성형 AI로 이미지와 영상을 만들고, 이를 XR 콘텐츠에 활용하는 방법을 다룹니다.</p></article>
  <article><h3>바이브 코딩</h3><p>만들고 싶은 기능을 자연어로 설명하고, 실행 결과를 보며 프로토타입을 다듬습니다.</p></article>
  <article><h3>AI 에이전트 실습</h3><p>반복되는 업무를 단계별로 나누고, AI 에이전트를 적용할 지점을 찾아봅니다.</p></article>
 </div>
</section><section class="section education-section" id="education"><div class="wrap">${sectionHead('02','TEACHING EXPERIENCE','강의와 멘토링','대표 이지수의 강의·멘토링·퍼실리테이션 이력.')}<div class="education-list">${[['단국대학교','XR·AI 콘텐츠 프로그램 / AI 콘텐츠·바이브 코딩 워크숍 주강사'],['홍익대학교','XR·AI 콘텐츠 강의'],['연세대학교 / HUSS','AI 해커톤 / 2026 HUSS 인문융합 해커톤 퍼실리테이터'],['차세대 디스플레이 COSS','기업 멘토'],['카카오임팩트','협력 멘토'],['대전세무사회','AI Agent 워크숍 퍼실리테이터']].map(r=>`<div><h3>${r[0]}</h3><p>${r[1]}</p></div>`).join('')}</div></div></section>`;

const pressArticles = [
 {
  date: '2026-11-20', outlet: '빅데이터뉴스', image: 'press-my-pet-nebula.webp', credit: '이미지 제공 이윰',
  title: '이윰, 펫로스 위로하는 판타지 AI 아트 체험 앱 〈마이 펫 네뷸라〉 개인전서 공개',
  summary: '리얼데이는 관람객의 반려동물 사진을 이윰의 작품 속 영상으로 구현하는 AI 기술을 지원했다.',
  url: 'https://www.thebigdata.co.kr/view.php?ud=2026112011100613559aeda69934_23'
 },
 {
  date: '2026-04-08', outlet: '세계비즈', image: 'press-kpop-forum.webp', credit: '사진 제공 리얼데이',
  title: '리얼데이, ‘K-POP 인터랙션과 체화된 경험의 미래’ 포럼 마무리',
  summary: '리얼데이가 언커먼 갤러리에서 K-POP과 AI를 결합한 전시를 바탕으로 교육·기술·예술의 접점을 논의했다.',
  url: 'https://m.segyebiz.com/adxView/20260408506504'
 }
];
function listingHeader(id, title, description) {
 return `<header class="wrap listing-heading"><h1 id="${id}">${title}</h1><p>${description}</p></header>`;
}
const pressSection = `${listingHeader('press-title', '보도자료', '언론에 소개된 리얼데이의 프로젝트와 소식.')}
<section id="press" class="press-section" aria-labelledby="press-title">
 <div class="wrap press-layout">
  <ul class="press-list">${pressArticles.map(article => `<li><a href="${article.url}" hreflang="ko" target="_blank" rel="noopener noreferrer">
   <figure class="press-thumbnail">${img(article.image,'')}<figcaption>${article.credit}</figcaption></figure>
   <div class="press-text"><span class="press-meta"><time datetime="${article.date}">${article.date.replaceAll('-', '.')}</time><span>${article.outlet}</span></span>
   <h3>${article.title}</h3><p>${article.summary}</p></div><span class="press-arrow" aria-hidden="true">↗</span>
  </a></li>`).join('')}</ul>
 </div>
</section>`;

const work=`${listingHeader('project-title', '<span lang="en">Project</span>', '리얼데이의 AI 콘텐츠, XR, 버추얼 IP와 개발그룹의 실시간 방송·플랫폼·브랜딩 사례.')}
<section class="wrap project-index" aria-labelledby="project-title">
 <header class="project-toolbar">
  <div class="work-filters" role="group" aria-label="사례 분야 필터">
   <button type="button" data-filter="all" aria-pressed="true">전체</button>
   <button type="button" data-filter="creative" aria-pressed="false">콘텐츠·경험</button>
   <button type="button" data-filter="development" aria-pressed="false">개발그룹</button>
  </div>
  <span id="work-count" aria-live="polite">${String(works.length).padStart(2,'0')}</span>
 </header>
 <div class="project-grid">${works.map(project => projectCard(project, project.detail)).join('')}</div>
 <p class="note">콘텐츠·경험 사례는 리얼데이 대표 포트폴리오, 개발 사례는 개발그룹 기존 소개자료 기준입니다. 사례별 수치는 해당 프로젝트의 이력입니다.</p></section>${workDialog}`;

const companyActivities = [
 { icon: 'studio', title: 'AVORA', description: '브랜드 아바타를 만들고 숏폼 영상을 제작하는 리얼데이의 AI 스튜디오입니다. 스토리보드부터 장면 편집까지 한곳에서 작업합니다.', url: '/avora/' },
 { icon: 'exhibit', title: 'AI 콘텐츠·XR', description: '영상과 인터랙티브 전시를 기획합니다. 이윰의 전시에는 관람객의 반려동물 사진을 작품 속 영상으로 만드는 AI 기술을 제공했습니다.', url: '/ventures/' },
 { icon: 'development', title: '웹·앱 개발', description: '실시간 강의 화면부터 콘텐츠 관리 도구까지, 사용자와 운영자에게 필요한 웹·앱을 설계하고 개발합니다.', url: '/ventures/#broadcast' },
 { icon: 'workshop', title: 'AX Education', description: '기업과 대학에서 AI 콘텐츠 제작, 바이브 코딩, AI 에이전트를 가르칩니다. 참여자는 자기 업무에 쓸 결과물을 직접 만듭니다.', url: '/ax-education/' }
];
const about=`${banner({
 name: 'company-intro', slogan: brandSlogan, titleId: 'company-title', title: '브랜드의 이야기를<br>영상과 서비스로 만듭니다.',
 description: '리얼데이는 기획자, 디자이너, 개발자가 함께 일하는 AI 미디어 그룹입니다.', image: 'realday-glass-gallery.webp'
})}
<section class="company-business" aria-label="사업 영역">
 <div class="wrap business-list">${companyActivities.map(({icon, title, description, url}) => `<a class="business-card" href="${url}" aria-labelledby="activity-${icon}">
  <svg class="business-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><use href="/assets/company-icons.svg?v=20261207#${icon}"></use></svg>
  <h2 id="activity-${icon}">${title}</h2><p>${description}</p>
  <span class="business-arrow" aria-hidden="true">↗</span>
 </a>`).join('')}</div>
</section>
<section class="section team-about" id="teams"><div class="wrap">
 <h2>함께 일하는 방식</h2>
 <p class="company-team-intro">기획 단계부터 두 팀이 사용자와 제작 목표를 함께 정합니다. 디자이너의 화면 시안과 개발자의 프로토타입을 놓고 사용 흐름을 다듬은 뒤, 출시와 운영까지 이어갑니다.</p>
 ${teams}
</div></section>
<section class="section wrap company-history">
 <h2>개발그룹 연혁</h2>
 <div class="history-grid">${[['2020','핀테크 예비창업팀 결성'],['2021','SW·디자인 외주 21건<br>글로벌 핀테크 제휴'],['2022','대학교 협력<br>LLM 기반 블록체인'],['2023','예비창업패키지<br>부안군 TP 스마트시티 SIROO 선정'],['2024','AI Contract 플랫폼<br>AX 기반 SW SI 운영'],['2026','MetaHuman·AI Influencer<br>콘텐츠 사업 확장']].map(r=>`<div><span>${r[0]}</span><p>${r[1]}</p></div>`).join('')}</div>
</section>`;

const research=[['robot','AI COMPANION','DaengDaeng Robot Lab','AI 반려로봇','대화와 움직임, 캐릭터의 표현과 물리적 제품의 구성을 함께 탐구합니다.','음성·행동 반응 시나리오 / 회로·센서·구동부와 AI 통합'],['glasses','WEARABLE','Smart Glasses','시선 가까이의 정보와 AI','착용 맥락과 정보 전달 방식을 살피며, 필요한 순간에 적절한 정보를 전달하는 사용 흐름을 연구합니다.','착용 상황과 동선 / 음성·시각 인터페이스'],['sachet','SENSORY LIFESTYLE','Sachet','향과 소재, 생활의 감각','향·소재·형태·패키지가 만드는 경험과 보관·휴대·사용 과정을 함께 연구합니다.','브랜드와 감각의 연결 / 패키지 프로토타입'],['wellness','HEALTHCARE','Tennis Wellness','운동을 이어가는 경험','테니스 활동의 준비와 플레이, 회복과 기록을 연결하는 웰니스 경험을 연구합니다.','운동 전후의 사용자 여정 / 활동 기록과 피드백'],['farm','SMART LIVING','Smart Farm','관찰에서 관리까지','환경을 관찰하는 센서와 관리 시스템, 사용자가 확인하는 화면을 연결하는 방향을 탐구합니다.','환경 데이터와 상태 표현 / 센서·소프트웨어 통합']];
const lab=`${banner({
 name: 'lab-banner', titleId: 'lab-title', title: 'Still curious.<br><span>Always exploring.</span>',
 description: '화면 밖의 일상으로 확장하는 연구.<br>리얼데이가 탐구하는 하드웨어와 라이프스타일의 다음 쓰임.',
 image: 'design-engineering.jpg', note: '<small class="banner-note">하드웨어 연구 · AI 생성 콘셉트 이미지</small>'
})}
<section class="section wrap research-list">${research.map((r,i)=>`<article id="${r[0]}"><span class="micro">0${i+1} / ${r[1]}</span><div><h2>${r[2]}</h2><h3>${r[3]}</h3><p>${r[4]}</p><p class="research-scope">${r[5]}</p></div><span class="research-label">RESEARCH</span></article>`).join('')}</section><section class="next-section wrap" id="method"><span class="micro">QUESTION / PROTOTYPE / OBSERVE</span><h2>작동하는 형태로<br>질문을 확인합니다.</h2><p>사용 장면을 구체적인 질문으로 바꾸고, 작은 프로토타입으로 동작과 사용 과정을 관찰합니다.</p>${link('/ventures/','전체 프로젝트 보기')}</section>`;

const pages=[['index.html','REALDAY — AI Media Group','AI 영상 제작 제품 AVORA를 중심으로 기획·디자인과 AI 개발을 연결하는 리얼데이.',home,'/'],['avora/index.html','AVORA — REALDAY','브랜드 전용 AI 아바타를 만들고, 채널에 맞는 콘텐츠를 기획하는 플랫폼.',avora,'/avora/'],['ax-education/index.html','AX Education — REALDAY','생성형 AI 콘텐츠 제작, 바이브 코딩, AI 에이전트 실습과 멘토링.',education,'/ax-education/'],['ventures/index.html','Project — REALDAY','리얼데이의 AI 콘텐츠, XR, 버추얼 IP와 개발그룹의 실시간 방송·플랫폼·브랜딩 사례.',work,'/ventures/'],['press/index.html','보도자료 — REALDAY','언론에 소개된 리얼데이의 프로젝트와 소식.',pressSection,'/press/'],['about/index.html','About — REALDAY','AI 미디어 그룹 리얼데이의 제품 AVORA, 콘텐츠·서비스 제작, AX 교육과 팀을 소개합니다.',about,'/about/'],['lab/index.html','R&D Lab — REALDAY','AI 반려로봇, 스마트 글래스, 감각과 웰니스, 스마트팜. 리얼데이의 연구 주제.',lab,'/lab/']];
for (const language of languages) {
 const output = path.join(root, language.prefix);
 for (const [file, title, desc, body, current] of pages) {
  const dest = path.join(output, file);
  await fs.mkdir(path.dirname(dest), { recursive: true });
  await fs.writeFile(dest, page(title, desc, body, current, language));
 }
 // Keep legacy expertise links pointed at their closest current sections.
 const formerExpertise = path.join(output, 'expertise');
 await fs.mkdir(formerExpertise, { recursive: true });
 await fs.writeFile(path.join(formerExpertise, 'index.html'), `<!doctype html><html lang="${language.code}"><head><meta charset="utf-8"><title>AX Education — REALDAY</title><script>
 const section = location.hash.slice(1);
 let destination = '../ax-education/';
 if (['capabilities','expertise','content','software','design'].includes(section)) destination = '../#ventures';
 if (section === 'process') destination = '../#process';
 if (section === 'education') destination += '#education';
 if (section === 'hardware' || section === 'lifestyle') destination = '../lab/';
 location.replace(destination);
 </script><noscript><meta http-equiv="refresh" content="0;url=../ax-education/"></noscript></head><body><a href="../ax-education/">AX Education</a></body></html>`);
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
