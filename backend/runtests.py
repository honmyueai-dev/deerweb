import os
from pathlib import Path


def test():
    """運行測試"""
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'deerfarm_project.settings')
    
    import django
    from django.conf import settings
    from django.test.utils import get_runner
    
    django.setup()
    TestRunner = get_runner(settings)
    test_runner = TestRunner()
    failures = test_runner.run_tests(["deerfarm_api"])
    exit(bool(failures))


if __name__ == "__main__":
    test()
