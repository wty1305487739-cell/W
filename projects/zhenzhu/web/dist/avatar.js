(function () {
  'use strict';

  const paths = {
    home: '<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
    ledger: '<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M5 7H3m2 5H3m2 5H3m6-9h7m-7 4h7m-7 4h4"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    family: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3m1-16a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-3-5"/>',
    settings: '<path d="m9.5 3-.6 2.5-2.3 1L4 5.8 2.5 8.4l1.8 1.8-.3 2.5-2 1.7 1.5 2.7 2.5-.5 2 1.5.4 2.9h3.2l.8-2.6 2.3-1 2.6.6 1.5-2.6-1.8-1.8.3-2.5 2-1.7-1.5-2.7-2.5.5-2-1.5-.4-2.7z" transform="translate(1 .3) scale(.96)"/><circle cx="12" cy="12" r="3"/>',
    chevronLeft: '<path d="m14 6-6 6 6 6"/>',
    chevronRight: '<path d="m10 6 6 6-6 6"/>',
    arrowRight: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="m3 3 18 18M10.6 5.1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-3.1 4.1M6.2 6.2A21 21 0 0 0 2 12s3.5 7 10 7a12 12 0 0 0 5.4-1.3M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 11h18m-13 4h1m5 0h1m-7 3h1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.1"/>',
    lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
    wallet: '<path d="M20 7V5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h14V7H6a1 1 0 0 1 0-2"/><path d="M20 11h-5a3 3 0 0 0 0 6h5"/><path d="M16 14h.01"/>',
    bank: '<path d="m3 8 9-5 9 5H3Zm2 3v7m7-7v7m7-7v7M3 21h18M2 18h20"/>',
    credit: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M2 9h20M6 15h4m4 0h1"/>',
    food: '<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18m10 0V3c-4 2-5 6-5 10h5"/>',
    shopping: '<path d="M5 7h14l2 14H3L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
    transport: '<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M4 10h16M8 3v7m8-7v7M7 19v2m10-2v2M8 15h.01M16 15h.01"/>',
    homeBill: '<path d="m3 10 9-7 9 7v10H3V10Z"/><path d="m13 9-4 6h4l-2 4 5-7h-4z"/>',
    health: '<path d="M20.8 5.5a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 22l8.8-8.7a5.5 5.5 0 0 0 0-7.8Z" transform="translate(1 0) scale(.92)"/><path d="M9 12h6m-3-3v6"/>',
    gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/>',
    salary: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12c5 3 13 3 18 0m-9 0v4"/>',
    refund: '<path d="M5 4v6h6M5 10a8 8 0 1 1-.5 7"/><path d="M12 9v7m-3-5h5a1.5 1.5 0 0 1 0 3H9"/>',
    transfer: '<path d="M3 7h17l-4-4m5 14H4l4 4M3 7l4 4m14 6-4-4"/>',
    dots: '<circle cx="5" cy="12" r="1" fill="currentColor"/><circle cx="12" cy="12" r="1" fill="currentColor"/><circle cx="19" cy="12" r="1" fill="currentColor"/>',
    edit: '<path d="m15 4 5 5M4 20l5-1 11-11a3.5 3.5 0 0 0-5-5L4 14l-1 7 7-2"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
    shield: '<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3Z"/><path d="m8 12 3 3 5-6"/>',
    leaf: '<path d="M20 3C9 2 2 8 4 15c2 7 16 4 16-12Z"/><path d="M3 21 15 9m-7 7v-5m0 5h5"/>',
    arrowUpRight: '<path d="M6 18 18 6M6 6h12v12"/>',
    arrowDownRight: '<path d="m6 6 12 12M6 18h12V6"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 8.5a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 1.5-1.5 2.5m0 3v.1"/>',
    bell: '<path d="M5 17h14l-2-3V9a5 5 0 0 0-10 0v5l-2 3Zm5 3a2 2 0 0 0 4 0M12 2v2"/>',
    refresh: '<path d="M20 4v5h-5M4 20v-5h5M20 9a8 8 0 0 0-14-4M4 15a8 8 0 0 0 14 4"/>',
    copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m7.5 12 3 3 6-6"/>',
    warning: '<path d="m12 3 10 18H2L12 3Z"/><path d="M12 9v5m0 3v.1"/>'
  };

  function icon(name, size) {
    const dim = Math.max(8, Math.min(128, Number(size) || 20));
    return '<svg xmlns="http://www.w3.org/2000/svg" class="icon icon--' + (paths[name] ? name : 'help') + '" width="' + dim + '" height="' + dim + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (paths[name] || paths.help) + '</svg>';
  }

  const labels = {
    welcome: '猪管家微笑招手，欢迎你记账',
    working: '猪管家正在认真整理小账本',
    review: '猪管家请你核对这笔账',
    success: '猪管家确认账目已保存',
    remind: '猪管家轻声提醒你查看预算',
    error: '猪管家说明操作尚未完成'
  };

  function pig(state, size) {
    const mood = labels[state] ? state : 'welcome';
    const dim = Math.max(40, Math.min(640, Number(size) || 180));
    const happy = mood === 'success';
    const focused = mood === 'working';
    const concerned = mood === 'error';
    const eyes = happy
      ? '<path d="M94 91q7-8 14 0m35 0q7-8 14 0" fill="none"/>'
      : '<ellipse cx="101" cy="91" rx="4.1" ry="5.7" fill="#4D4F42" stroke="none"/><ellipse cx="150" cy="91" rx="4.1" ry="5.7" fill="#4D4F42" stroke="none"/><circle cx="102" cy="89.4" r="1.3" fill="#FFFDF7" stroke="none"/><circle cx="151" cy="89.4" r="1.3" fill="#FFFDF7" stroke="none"/>';
    const brows = focused
      ? '<path d="m93 79 14 2m36 0 14-2" fill="none" stroke-width="2.7"/>'
      : concerned
        ? '<path d="m94 80 12-4m37 0 12 4" fill="none" stroke-width="2.7"/>'
        : mood === 'review'
          ? '<path d="m93 79 14-3m36 3h13" fill="none" stroke-width="2.7"/>'
          : '';
    const mouth = concerned
      ? '<path d="M119 139q8-5 16 0" fill="none" stroke-width="2.5"/>'
      : '<path d="M116 136q10 9 20 0" fill="none" stroke-width="2.7"/>';
    const accessories = {
      welcome: '<path d="m204 68 3-6m11 16 6-2m-6-13 4-4" fill="none" stroke="#B9B99A" stroke-width="3"/>',
      working: '<g fill="#A7B69A" stroke="none"><circle cx="216" cy="70" r="4"/><circle cx="228" cy="83" r="3"/><circle cx="232" cy="98" r="2"/></g>',
      review: '<path d="M203 27h27a12 12 0 0 1 12 12v16a12 12 0 0 1-12 12h-10l-11 9v-9h-6a12 12 0 0 1-12-12V39a12 12 0 0 1 12-12Z" fill="#FFF9EC" stroke="#D7CDAE" stroke-width="2"/><path d="M211 41a6 6 0 1 1 10 4c-4 3-5 4-5 8m0 6v.1" fill="none" stroke="#8C8D61" stroke-width="3"/>',
      success: '<circle cx="218" cy="48" r="23" fill="#DCE8D2" stroke="none"/><path d="m206 48 8 8 15-17" fill="none" stroke="#62805A" stroke-width="4"/><path d="m186 37-3-7m54 38 6 4" fill="none" stroke="#BEC69D" stroke-width="3"/>',
      remind: '<circle cx="218" cy="49" r="25" fill="#F5EACF" stroke="none"/><path d="M205 57h26l-4-6v-9a9 9 0 0 0-18 0v9l-4 6Zm10 6a4 4 0 0 0 7 0M218 29v4" fill="none" stroke="#A7915F" stroke-width="2.7"/>',
      error: '<rect x="195" y="27" width="44" height="41" rx="15" fill="#F8E9DC" stroke="#E3C5B2" stroke-width="2"/><path d="M217 37v12m0 8v.1" fill="none" stroke="#AA7C63" stroke-width="3.4"/>'
    };
    const rightArm = {
      welcome: '<path d="M167 174q23 0 39-31" fill="none" stroke="#F0B2AC" stroke-width="21"/><path d="M170 174q22-1 34-25" fill="none" stroke="#D6928D" stroke-width="2.5"/><path d="M205 148c-10-1-16-9-12-15 3-4 7 1 9 2l-2-17c-1-5 6-7 8-1l2 13 1-16c1-5 7-4 7 1l-1 16 4-11c2-5 8-2 6 3l-6 18q-5 12-16 7Z" fill="#F4C0B9" stroke-width="2.6"/>',
      working: '<path d="M168 174q33 6 25 35l-29 15" fill="none" stroke="#F0B2AC" stroke-width="20"/><path d="m184 199-30 34" stroke="#78896D" stroke-width="6"/><path d="m153 234-4 8 8-4" fill="#D3B48B" stroke-width="1.8"/><ellipse cx="177" cy="216" rx="13" ry="10" fill="#F4C0B9" transform="rotate(-20 177 216)" stroke-width="2.6"/>',
      review: '<path d="M171 174q25 11 20 27l-26 7" fill="none" stroke="#F0B2AC" stroke-width="20"/><ellipse cx="166" cy="204" rx="13" ry="11" fill="#F4C0B9" stroke-width="2.6"/><path d="m167 201-10-7" fill="none" stroke-width="2.5"/>',
      success: '<path d="M169 176q23 8 32-10" fill="none" stroke="#F0B2AC" stroke-width="21"/><path d="M196 173v-19l8-16c3-6 10-2 8 3l-3 12h12c6 0 8 4 6 9l-6 16q-2 5-8 5h-12q-5 0-5-10Z" fill="#F4C0B9" stroke-width="2.6"/>',
      remind: '<path d="M170 176q26 8 34-15" fill="none" stroke="#F0B2AC" stroke-width="20"/><path d="M198 171v-14l3-21c1-6 8-5 8 1v15l7-2c7-1 11 5 9 11l-3 12c-2 7-20 9-24-2Z" fill="#F4C0B9" stroke-width="2.6"/>',
      error: '<path d="M170 178q22 14 37-1" fill="none" stroke="#F0B2AC" stroke-width="21"/><path d="M200 180c-5-7-4-17 1-19 4-2 5 5 6 6l1-13c1-5 7-5 7 1l1 13 3-10c2-5 8-3 6 3l-2 10 4-5c4-4 8 1 4 6-9 12-18 17-31 8Z" fill="#F4C0B9" stroke-width="2.6"/>'
    };
    return '<svg xmlns="http://www.w3.org/2000/svg" class="pig-avatar pig-avatar--' + mood + '" width="' + dim + '" height="' + Math.round(dim * 290 / 260) + '" viewBox="0 0 260 290" role="img" aria-label="' + labels[mood] + '" focusable="false">' +
      '<ellipse cx="128" cy="273" rx="75" ry="10" fill="#DADCCB" opacity=".55"/>' +
      '<g stroke="#7C7461" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
      accessories[mood] +
      '<path d="M90 234v28q-18 13-3 15h25l3-39m35-4 1 28q-2 14 12 15h16c14-1 10-10-6-16l-4-25" fill="#E8ADAA"/>' +
      '<path d="M89 260q9 5 24 0m39 0q9 5 23 0" fill="none" stroke="#936E65" stroke-width="2"/>' +
      '<path d="M81 169q-23 13-20 47c2 12 11 17 18 9l20-35" fill="#F0B2AC"/>' +
      '<path d="M101 152q-36 14-29 77c2 22 107 23 110 0 8-64-25-78-25-78Z" fill="#FFF9EB"/>' +
      '<path d="m103 157-18 13-5 65c15 13 34 11 47 0 13 11 34 12 50 0l-7-65-17-13-26 30-24-30Z" fill="#8B9F7E"/>' +
      '<path d="m108 155-9 11 18 21 10-15 11 15 17-21-9-11" fill="#FFFDF6" stroke="#DADAC5" stroke-width="2"/>' +
      '<path d="m126 169-13-5c-7-2-7 15 0 13l13-5 14 5c7 2 7-15 0-13l-14 5Z" fill="#506E57" stroke="#506E57" stroke-width="2"/><circle cx="127" cy="170" r="3" fill="#E6E8CF" stroke="none"/>' +
      '<path d="M127 187v40" fill="none" stroke="#627C5D" stroke-width="2"/><circle cx="128" cy="196" r="2" fill="#D7DCC2" stroke="none"/><circle cx="128" cy="211" r="2" fill="#D7DCC2" stroke="none"/>' +
      '<path d="M76 62C57 38 61 21 71 24l35 23m46 0 33-23c13-7 16 18-1 39" fill="#F1BAB3" stroke="#C68F87"/><path d="m73 36 22 16-20 7m102-23-21 16 22 7" fill="#DB9694" stroke="none"/>' +
      '<path d="M67 83c0-37 23-52 60-52 38 0 64 16 65 51 7 13 7 36-1 48-9 24-36 35-63 35-31 0-60-12-66-38-6-16-3-33 5-44Z" fill="#F8CEC3" stroke="#C68F87"/>' +
      '<path d="M120 33c-2-12 15-14 17-5 2 7-9 12-11 5" fill="none" stroke="#D4A098" stroke-width="2.6"/>' +
      brows + eyes +
      '<ellipse cx="83" cy="115" rx="13" ry="7" fill="#EBA6A3" opacity=".65" stroke="none"/><ellipse cx="169" cy="115" rx="13" ry="7" fill="#EBA6A3" opacity=".65" stroke="none"/>' +
      '<ellipse cx="126" cy="115" rx="28" ry="19" fill="#F0AAA6" stroke="#D49A91" stroke-width="2.5"/><ellipse cx="116" cy="115" rx="3.7" ry="5.7" fill="#B77D78" stroke="none"/><ellipse cx="137" cy="115" rx="3.7" ry="5.7" fill="#B77D78" stroke="none"/>' + mouth +
      '<g transform="rotate(-9 98 220)"><rect x="70" y="194" width="57" height="62" rx="6" fill="#F4ECD7" stroke="#697B5E"/><path d="M79 194v62" fill="none" stroke="#8F9D79" stroke-width="4"/><rect x="87" y="205" width="29" height="22" rx="3" fill="#E0E5CB" stroke="none"/><path d="M93 213h16m-16 7h10m-10 17h16" fill="none" stroke="#8F9D79" stroke-width="2"/></g>' +
      '<ellipse cx="74" cy="218" rx="11" ry="13" fill="#F4C0B9" stroke="#C68F87" stroke-width="2.6"/>' +
      '<g stroke="#C68F87">' + rightArm[mood] + '</g>' +
      '</g></svg>';
  }

  window.PigArt = Object.freeze({ icon: icon, pig: pig });
}());
