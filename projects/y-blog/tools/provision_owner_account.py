#!/usr/bin/env python3
"""Attach a first server login to the existing owner, using hidden stdin prompts.

No login identifier or password is accepted through command arguments. This is a
local maintenance command; it does not grant an ordinary registered user a role.
"""
import argparse
import getpass
import json
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))


def main():
    from blog_service import BlogStore, RuleError
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--data-directory', default=str(ROOT / 'data/blog'))
    args = parser.parse_args()
    directory = Path(args.data_directory).resolve()
    recovery_path = directory / 'owner-account-recovery.txt'
    if recovery_path.exists():
        raise SystemExit('恢复码文件已存在。请保留现有文件；本命令不会覆盖或重复设置账号。')
    if not (directory / 'blog.sqlite3').is_file():
        raise SystemExit('现有博客数据库不存在。本命令只为已有站主设置首次登录。')
    phone = getpass.getpass('站主登录手机号（输入不回显）：')
    password = getpass.getpass('站主登录密码（输入不回显）：')
    seed = json.loads((ROOT / 'backend/content-seed.json').read_text())
    store = BlogStore(directory, seed)
    try:
        before = dict(store.db.execute('SELECT * FROM accounts WHERE is_owner=1').fetchone())
        result = store.auth.provision_owner(phone, password)
        after = dict(store.db.execute('SELECT * FROM accounts WHERE is_owner=1').fetchone())
        # A running service may add legitimate heartbeat time during this command.
        # Identity fields stay identical, and cultivation must never decrease.
        preserved = all(after[key] == value for key, value in before.items()
                        if key not in ('qi', 'dwell_ms')) and all(
                            after[key] >= before[key] for key in ('qi', 'dwell_ms'))
        account = result['account']
        normalized_phone = account['username']
        masked_phone = normalized_phone[:3] + '****' + normalized_phone[-4:]
        text = (
            '博客站主账号恢复码\n'
            f'档案：{after["name"]}\n账号：{masked_phone}\n'
            f'恢复码：{result["recoveryCode"]}\n\n'
            '请妥善保管，不要上传仓库或发送给他人。\n'
            '该恢复码在使用或重新生成后失效；登录密码没有保存在此文件。\n'
        )
        fd = os.open(recovery_path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, 'w', encoding='utf-8') as output:
            output.write(text)
        if not preserved:
            raise RuntimeError('站主档案发生意外变化，请保留数据库并检查迁移；恢复码已存入私密文件。')
        print(json.dumps({'created': True, 'profilePreserved': preserved,
                          'name': after['name'], 'phone': masked_phone,
                          'recoveryFile': str(recovery_path)}, ensure_ascii=False))
    except RuleError as error:
        # Service messages deliberately contain no password or recovery value.
        raise SystemExit(str(error)) from None
    finally:
        store.db.close()


if __name__ == '__main__':
    main()
