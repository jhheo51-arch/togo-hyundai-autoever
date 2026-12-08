"""쓰기 실패를 만드는 작은 연습. P1 구현이나 운영 저장의 원자성 검사가 아닙니다."""
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch


def save_training_note(path: Path, text: str) -> None:
    """연습용 저장 함수입니다. 실패를 정상 반환값으로 감추지 않습니다."""
    path.write_text(text, encoding="utf-8")


class WriteFailurePractice(unittest.TestCase):
    def test_normal_save(self):
        with TemporaryDirectory(prefix="crm-write-practice-") as folder:
            target = Path(folder) / "note.txt"
            save_training_note(target, "가상 학습 기록")
            self.assertEqual(target.read_text(encoding="utf-8"), "가상 학습 기록")

    def test_failure_before_write_preserves_existing_file(self):
        with TemporaryDirectory(prefix="crm-write-practice-") as folder:
            target = Path(folder) / "note.txt"
            save_training_note(target, "기존 가상 기록")
            # 실제 디스크를 손상시키지 않고, 쓰기 직전에 오류를 돌려줍니다.
            with patch.object(Path, "write_text", side_effect=OSError("검증용 쓰기 실패")):
                with self.assertRaises(OSError):
                    save_training_note(target, "새 가상 기록")
            self.assertEqual(target.read_text(encoding="utf-8"), "기존 가상 기록")


if __name__ == "__main__":
    unittest.main(verbosity=2)
