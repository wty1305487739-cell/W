"""Verify the owner maintenance command with a temporary, fictional account."""
import contextlib
import importlib.util
import io
import json
from pathlib import Path
import stat
import sys
import tempfile
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from blog_service import BlogStore


class OwnerProvisionCommandTest(unittest.TestCase):
    def test_private_receipt_and_original_owner_preserved(self):
        spec = importlib.util.spec_from_file_location('owner_command', ROOT / 'tools/provision_owner_account.py')
        command = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(command)
        seed = json.loads((ROOT / 'backend/content-seed.json').read_text())
        with tempfile.TemporaryDirectory(prefix='blog-owner-command-test-') as directory:
            store = BlogStore(directory, seed)
            owner_id = store.db.execute('SELECT id FROM accounts WHERE is_owner=1').fetchone()[0]
            with store.db:
                store.db.execute('UPDATE accounts SET qi=123456,dwell_ms=987654 WHERE id=?', (owner_id,))
            original = dict(store.db.execute('SELECT * FROM accounts WHERE id=?', (owner_id,)).fetchone())
            store.db.close()
            fictional_phone = '199' + '0' * 7 + '8'
            fictional_password = 'isolated-owner-command-password'
            output = io.StringIO()
            with patch.object(sys, 'argv', ['provision_owner_account.py', '--data-directory', directory]), \
                 patch.object(command.getpass, 'getpass', side_effect=[fictional_phone, fictional_password]), \
                 contextlib.redirect_stdout(output):
                command.main()
            receipt = json.loads(output.getvalue())
            self.assertTrue(receipt['created'])
            self.assertTrue(receipt['profilePreserved'])
            self.assertNotIn(fictional_phone, output.getvalue())
            self.assertNotIn(fictional_password, output.getvalue())
            recovery = Path(receipt['recoveryFile'])
            self.assertEqual(stat.S_IMODE(recovery.stat().st_mode), 0o600)
            self.assertNotIn(fictional_password, recovery.read_text())
            store = BlogStore(directory, seed)
            self.assertEqual(original, dict(store.db.execute('SELECT * FROM accounts WHERE id=?', (owner_id,)).fetchone()))
            result, token = store.auth.login({'username': fictional_phone, 'password': fictional_password})
            self.assertEqual(result['profile']['id'], owner_id)
            self.assertTrue(result['profile']['isOwner'])
            store.auth.logout(token)
            store.db.close()


if __name__ == '__main__':
    unittest.main()
