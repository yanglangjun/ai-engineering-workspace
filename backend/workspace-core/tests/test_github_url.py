import pytest

from workspace_core.github import GitHubRepositoryError, normalize_repository_url


def test_normalizes_github_repository_url():
    assert normalize_repository_url("https://github.com/owner/repository.git") == (
        "https://github.com/owner/repository", "owner", "repository"
    )


@pytest.mark.parametrize("value", [
    "http://github.com/owner/repo",
    "https://github.com/owner/repo/issues",
    "https://user:secret@github.com/owner/repo",
    "https://github.com/owner/repo?token=secret",
    "https://example.com/owner/repo",
])
def test_rejects_non_repository_or_credential_bearing_urls(value):
    with pytest.raises(GitHubRepositoryError):
        normalize_repository_url(value)
