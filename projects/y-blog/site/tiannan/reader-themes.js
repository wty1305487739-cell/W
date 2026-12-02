/* A small accent palette for each realm. No ornamental assets are generated. */
(() => {
  'use strict';
  const records = [
    ['anying', '#365d4e', '#f0f2ee'],
    ['tiantian', '#745737', '#f3f0ea'],
    ['huayi', '#365d4e', '#f0f2ee'],
    ['linglong', '#675776', '#f2eff4'],
    ['guiling', '#466144', '#f0f2ee'],
    ['yuling', '#53643b', '#f0f2ee'],
    ['moyan', '#89533f', '#f5efeb'],
    ['luoyun', '#3d6271', '#eef3f4'],
    ['gujian', '#4f626d', '#eef1f3'],
    ['baiqiao', '#365d4e', '#f0f2ee'],
    ['haoran', '#526244', '#f0f2ee']
  ];
  window.READER_THEMES = Object.fromEntries(records.map(([id, accent, soft]) => [id, {
    accent, soft, paper: '#fafaf8', ink: '#25312d', muted: '#616d66', rule: '#dce1dc'
  }]));
})();
