/* Public walkthrough only. No Salesforce session or API calls. */
(() => {
  const mode=document.body.dataset.mode||'mc';
  const guides={
    mc:{title:'1번: 발송 사전 검증',doc:'MC_README.md',steps:[
      ['번호만 수정','고객 A의 CRM은 3판, 이메일은 2판입니다. 오른쪽의 “견적 버전만 맞추기”를 누른 뒤 재검증하세요. 본문이 이전 옵션이면 계속 보류됩니다.'],
      ['내용 수정과 재검증','“MC 입력 갱신”, “이메일 재생성”, “재검증 실행” 순서로 진행하세요. 최신 옵션이 맞아야 통과합니다.'],
      ['통과의 유효 기간','통과 뒤 “동의 철회 수신” 또는 “새 견적 수신”을 눌러 이전 통과의 만료를 확인하세요. “검증 이력”에서 첫 보류 당시 본문을 확인할 수 있습니다.']],scope:'연결판에서는 실제 CRM 레코드를 조회하고 Apex가 오래된 승인을 차단합니다. MC 명단과 이메일은 연결판에서도 가상입니다.'},
    drive:{title:'2번: 시승 안내 명단 대조',doc:'TD_INBOUND.md',steps:[
      ['고객 단위 보류','고객 A의 R2가 일치해도 이전 R1이 CRM에 남아 있어 고객 A의 안내를 보류합니다. 정상 고객 C와 구분해 보세요.'],
      ['수정안 확인과 재검사','“선택 고객 수정안 검토”, “변경 내용 반영”, “전체 재검사”를 진행하세요. 다른 고객의 예약은 유지합니다.'],
      ['통과 후 예약 변경','“가상 원본 변경 수신” 후 “이전 판정으로 저장 시도”를 누르세요. 거절 후 다시 수정하고 검사합니다. “늦은 취소와 중복 수신” 사례에서는 이벤트 재수신을 체험할 수 있습니다.']],scope:'연결판은 실제 Contact와 REST 수신, 실패 후 재전송과 중복 방지를 구현했습니다. 공개판의 이벤트 처리는 브라우저 모의 실행이며 HTTP 수신 실습은 아래 문서에서 확인합니다.'},
    release:{title:'3번: 법인별 변경 영향 검사',doc:'CI_README.md',steps:[
      ['다른 법인 영향 확인','일본은 1건 변경 예정이지만, 인도네시아는 변경이 없어야 합니다. R3가 10시에서 11시로 바뀌어 전체가 보류됩니다. 일본을 선택해도 전체 보류는 유지됩니다.'],
      ['수정과 전체 재검사','“변경안 수정 내용 검토”에서 수정 전후를 확인하고 반영하세요. 재검사 전에는 통과하지 않습니다. 독립 원본 대조도 확인하세요.'],
      ['기존 판정 무효화','통과 후 “통과 후 변경안 변경 실습”을 눌러 기존 판정 저장이 거절되는지 확인하세요. “검사 이력”에는 첫 보류가 남습니다.']],scope:'연결판은 Apex가 실제 레코드에 규칙을 실행하고 명세와 결과를 검사합니다. 기술 검증 통과는 실제 운영 배포 허가가 아니며 이 앱은 배포를 수행하지 않습니다.'}
  };
  const guide=guides[mode];if(!guide)return;
  const link=document.createElement('link');link.rel='stylesheet';link.href='../shared/demo-guide.css?v=20261208-1';document.head.append(link);
  const brand=document.querySelector('.topbar>b');if(brand){const a=document.createElement('a');a.href='../?v=20261208-2';a.className='showcase-home';a.textContent='CRM Lab';a.setAttribute('aria-label','세 아이템 소개로 돌아가기');brand.replaceWith(a);}
  const footer=document.querySelector('main>footer');footer.replaceChildren();const label=document.createElement('span');label.textContent='공개 체험 / 브라우저 모의 실행 / 새로 고침 시 초기화';
  const button=document.createElement('button');button.id='openGuide';button.className='guide-button';button.textContent='체험 순서와 연동 범위';button.setAttribute('aria-haspopup','dialog');footer.append(label,button);
  const dialog=document.createElement('dialog');dialog.className='demo-guide';dialog.setAttribute('aria-labelledby','guideTitle');
  dialog.innerHTML='<div class="guide-top"><span>기본 사례 확인 순서 / 가상 체험</span><button id="closeGuide" autofocus>닫고 체험하기</button></div><h2 id="guideTitle">'+guide.title+'</h2><ol>'+guide.steps.map(([title,detail])=>'<li><strong>'+title+'</strong><p>'+detail+'</p></li>').join('')+'</ol><aside><strong>실제 Salesforce 연결 범위</strong><p>'+guide.scope+'</p></aside><div class="guide-links"><a href="https://github.com/jhheo51-arch/togo-hyundaiautoever/blob/master/salesforce/'+guide.doc+'" target="_blank" rel="noopener">실제 연동 검증 기록</a><a href="../?v=20261208-2">세 아이템 소개</a></div>';
  document.body.append(dialog);button.onclick=()=>dialog.showModal();dialog.querySelector('#closeGuide').onclick=()=>dialog.close();dialog.addEventListener('close',()=>button.focus({preventScroll:true}));
  if(new URLSearchParams(location.search).get('guide')==='1')dialog.showModal();
})();
