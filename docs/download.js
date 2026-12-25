'use strict';

const repo = 'Balance1006/D2PathMaster';
const api = 'https://api.github.com/repos/' + repo + '/releases/latest';

// Use only assets attached to this release. Do not guess the tag from the version,
// follow arbitrary links from release notes, or use GitHub source archives.
function chooseAsset(release) {
  if (!release || release.draft !== false || release.prerelease !== false ||
      !Array.isArray(release.assets)) return null;
  const tag = release.tag_name;
  if (typeof tag !== 'string' || !tag || /[\\?#\x00-\x1f]/.test(tag) ||
      tag.split('/').some(part => !part || part === '.' || part === '..')) return null;
  const matches = release.assets.filter(asset => {
    if (asset?.state !== 'uploaded' || !Number.isSafeInteger(asset.size) || asset.size <= 0 ||
        typeof asset.name !== 'string' || typeof asset.browser_download_url !== 'string') return false;
    // Supports versioned archives with dots, hyphens, spaces, or underscores.
    if (!/^d2[ ._-]*path[ ._-]*master(?:[ ._-]*v?\d+(?:\.\d+)+(?:[ ._-]*\(?(?:revision|rev|r)[ ._-]*\d+\)?)?)?\.7z$/i.test(asset.name))
      return false;
    try {
      const url = new URL(asset.browser_download_url);
      return url.origin === 'https://github.com' && !url.username && !url.password &&
        !url.search && !url.hash &&
        decodeURIComponent(url.pathname) === '/' + repo + '/releases/download/' + tag + '/' + asset.name;
    } catch {
      return false;
    }
  });
  return matches.length === 1 ? matches[0] : null;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { chooseAsset };

function startPage() {
  const byId = id => document.getElementById(id);
  const automatic = document.body.dataset.mode === 'auto';
  const language = (navigator.language || 'ko').toLowerCase();
  const locale = language.startsWith('ko') ? 'ko' : language.startsWith('ja') ? 'ja' :
    language.startsWith('zh') ? (/(hant|tw|hk|mo)/.test(language) ? 'zh-Hant' : 'zh-Hans') : 'en';
  const translations = {
    ko: {
      subtitle: '디아블로 II 레저렉션 모드', title: '최신 버전 다운로드',
      loading: 'GitHub에서 최신 버전을 확인하고 있습니다.',
      requested: '다운로드를 요청했습니다', prompt: '자동으로 시작되지 않으면 아래 버튼을 눌러 주세요.',
      ready: '아래 버튼을 눌러 최신 모드 압축 파일을 받으세요.',
      download: '모드 파일 다운로드', github: 'GitHub에서 다운로드', retry: '다시 확인',
      latest: '최신 릴리스 보기', versions: '모든 버전 보기',
      error: '최신 버전을 확인할 수 없습니다', missing: '모드 파일을 확인해 주세요',
      limited: 'GitHub 조회 한도에 도달했습니다. 최신 릴리스에서 직접 받아 주세요.',
      fallback: '아래 최신 릴리스에서 D2PathMaster로 시작하는 .7z 파일을 선택하세요.'
    },
    en: {
      subtitle: 'Diablo II: Resurrected mod', title: 'Download the latest version',
      loading: 'Checking GitHub for the latest version…',
      requested: 'Download requested', prompt: 'If the download doesn’t start, use the button below.',
      ready: 'Use the button below to download the latest mod archive.',
      download: 'Download mod', github: 'Download on GitHub', retry: 'Try again',
      latest: 'Latest release', versions: 'All versions',
      error: 'Couldn’t check for updates', missing: 'Select the mod archive',
      limited: 'GitHub’s request limit was reached. Download directly from the latest release.',
      fallback: 'Open the latest release and select the .7z file starting with D2PathMaster.'
    },
    ja: {
      subtitle: 'ディアブロ II リザレクテッド MOD', title: '最新版をダウンロード',
      loading: 'GitHub で最新版を確認しています。',
      requested: 'ダウンロードを要求しました', prompt: '自動で始まらない場合は、下のボタンを押してください。',
      ready: '下のボタンから最新版の MOD をダウンロードできます。',
      download: 'MOD をダウンロード', github: 'GitHub でダウンロード', retry: '再試行',
      latest: '最新リリース', versions: '全バージョン',
      error: '最新版を確認できません', missing: 'MOD ファイルを選択してください',
      limited: 'GitHub のリクエスト上限に達しました。最新リリースから直接ダウンロードしてください。',
      fallback: '最新リリースで D2PathMaster から始まる .7z ファイルを選択してください。'
    },
    'zh-Hans': {
      subtitle: '暗黑破坏神 II 狱火重生模组', title: '下载最新版本',
      loading: '正在从 GitHub 获取最新版本。',
      requested: '已请求下载', prompt: '如果下载未自动开始，请点击下方按钮。',
      ready: '点击下方按钮下载最新模组压缩包。',
      download: '下载模组文件', github: '从 GitHub 下载', retry: '重试',
      latest: '查看最新版本', versions: '查看所有版本',
      error: '无法获取最新版本', missing: '请选择模组文件',
      limited: '已达到 GitHub 请求上限。请从最新版本页面直接下载。',
      fallback: '请在最新版本页面选择以 D2PathMaster 开头的 .7z 文件。'
    },
    'zh-Hant': {
      subtitle: '暗黑破壞神 II 獄火重生模組', title: '下載最新版本',
      loading: '正在從 GitHub 取得最新版本。',
      requested: '已送出下載請求', prompt: '若下載未自動開始，請按下方按鈕。',
      ready: '按下方按鈕下載最新模組壓縮檔。',
      download: '下載模組檔案', github: '從 GitHub 下載', retry: '重試',
      latest: '查看最新版本', versions: '查看所有版本',
      error: '無法取得最新版本', missing: '請選擇模組檔案',
      limited: '已達 GitHub 請求上限。請直接從最新版本頁面下載。',
      fallback: '請在最新版本頁面選擇以 D2PathMaster 開頭的 .7z 檔案。'
    }
  };
  const t = translations[locale];
  document.documentElement.lang = locale;
  document.title = 'D2 Path Master · ' + t.title;
  byId('brand').textContent = locale === 'ko' ? '밸런스의 디아 연구소' : 'Balance D2 Lab';
  for (const key of ['subtitle', 'latest', 'versions', 'retry']) byId(key).textContent = t[key];
  const button = byId('download');
  const retry = byId('retry');
  const fallback = button.href;
  let pending = false;

  function status(title, hint) {
    byId('heading').textContent = title;
    byId('hint').textContent = hint;
  }

  async function loadRelease() {
    if (pending) return;
    pending = true;
    retry.hidden = true;
    button.hidden = true;
    byId('file').hidden = true;
    document.body.dataset.state = 'loading';
    status(t.title, t.loading);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let asset;
    try {
      const response = await fetch(api, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal
      });
      if (!response.ok) throw new Error([403, 429].includes(response.status) ? 'limit' : 'network');
      asset = chooseAsset(await response.json());
      if (!asset) throw new Error('missing');
    } catch (error) {
      document.body.dataset.state = 'failed';
      status(error.message === 'missing' ? t.missing : t.error, error.message === 'limit' ? t.limited : t.fallback);
      button.href = fallback;
      byId('label').textContent = t.github;
      retry.hidden = false;
      return;
    } finally {
      clearTimeout(timeout);
      pending = false;
      button.hidden = false;
    }
    byId('filename').textContent = asset.name;
    byId('size').textContent = (asset.size / 1000000).toFixed(2) + ' MB';
    byId('file').hidden = false;
    byId('label').textContent = t.download;
    button.href = asset.browser_download_url;
    document.body.dataset.state = 'ready';
    status(t.title, t.ready);
    if (automatic) {
      // A navigation to a release attachment keeps GitHub's original filename.
      // The manual link remains available if an in-app browser blocks the request.
      try {
        window.location.assign(button.href);
        status(t.requested, t.prompt);
      } catch { status(t.title, t.prompt); }
    }
  }
  retry.addEventListener('click', loadRelease);
  loadRelease();
}

if (typeof document !== 'undefined') startPage();
