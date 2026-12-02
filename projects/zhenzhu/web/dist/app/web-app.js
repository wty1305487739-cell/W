(() => {
  'use strict';
  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-web-app]');
    if (!button) return;
    if (button.dataset.webApp === 'forget-model') {
      await window.ZhenzhuWebModel.request('modelForget');
      await window.SketchLocal.refreshStatus();
      return;
    }
    const dialog = document.getElementById('preview-dialog');
    document.getElementById('dialog-title').textContent = '添加到手机主屏幕';
    document.getElementById('dialog-content').innerHTML = '<p class="dialog-copy">iPhone：先用 Safari 打开此页面，点「分享」，选择「添加到主屏幕」，再点「添加」。如果出现「作为网页 App 打开」，请保持开启。</p><p class="dialog-copy">微信内打不开添加入口时，请从右上角菜单选择在浏览器中打开。安卓可使用浏览器菜单中的「安装应用」或「添加到主屏幕」。</p><p class="settings-footnote">首次打开请保持联网，等离线资源准备完成。请在添加后使用的主屏幕图标内开始记账；Safari 与主屏幕应用的数据可能分开保存。已有记录可通过备份导入。</p><a class="button" href="#settings/data/backup" data-action="close-dialog">备份与换机</a>';
    dialog.showModal();
  });
})();
