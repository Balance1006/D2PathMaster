'use strict';

const repo = 'Balance1006/D2PathMaster';
const api = 'https://api.github.com/repos/' + repo + '/releases/latest';

// Use only assets attached to this release. Do not guess the tag from the version,
// follow arbitrary links from release notes, or use GitHub source archives.
const editions = new Map([
  ['lite', 'Lite'], ['arrow', 'Lite'], ['standard', 'Standard'], ['decal', 'Standard'], ['full', 'Full']
]);
const archiveName = /^d2[ ._-]*path[ ._-]*master[ ._-]*(?:(lite|arrow|standard|decal|full)[ ._-]+)?v?(\d{1,9}\.\d{1,9}\.\d{1,9})(?:[ ._-]*\(?(?:revision|rev|r)[ ._-]*(\d{1,18})\)?)?(?:-(lite|standard|full))?\.(7z|zip)$/i;

function editionFromName(name) {
  const match = archiveName.exec(name);
  if (!match) return null;
  // Current archives end in -Lite, -Standard or -Full. Keep older releases
  // readable, but never accept two edition labels or a mixed naming scheme.
  if (match[4]) return match[1] || match[3] ? null : editions.get(match[4].toLowerCase());
  if (match[1]) return match[3] ? editions.get(match[1].toLowerCase()) : null;
  const [major, minor, patch] = match[2].split('.').map(Number);
  if (major < 2 || (major === 2 && minor < 3)) return 'Lite';
  if (major === 2 && minor === 3 && patch < 2) return patch === 0 ? 'Full' : 'Standard';
  // Keep older fixed links working when a single unlabelled archive was published.
  return 'Legacy';
}

function releaseChoices(release) {
  if (!release || release.draft !== false || release.prerelease !== false ||
      !Array.isArray(release.assets)) return [];
  const tag = release.tag_name;
  if (typeof tag !== 'string' || !tag || /[\\?#\x00-\x1f]/.test(tag) ||
      tag.split('/').some(part => !part || part === '.' || part === '..')) return [];
  const choices = new Map();
  for (const asset of release.assets) {
    if (asset?.state !== 'uploaded' || !Number.isSafeInteger(asset.size) || asset.size <= 0 ||
        typeof asset.name !== 'string' || asset.name.length > 210 ||
        typeof asset.browser_download_url !== 'string') continue;
    const edition = editionFromName(asset.name);
    if (!edition) continue;
    try {
      const url = new URL(asset.browser_download_url);
      if (url.origin !== 'https://github.com' || url.username || url.password || url.search || url.hash ||
          decodeURIComponent(url.pathname) !== '/' + repo + '/releases/download/' + tag + '/' + asset.name) continue;
    } catch { continue; }
    if (choices.has(edition)) return []; // A duplicate edition could download an unintended revision.
    choices.set(edition, asset);
  }
  if (choices.size > 1) choices.delete('Legacy');
  return ['Lite', 'Standard', 'Full', 'Legacy'].filter(k => choices.has(k)).map(k => [k, choices.get(k)]);
}

function chooseAsset(release, requested = null) {
  const choices = releaseChoices(release);
  if (requested === null) return choices.length === 1 ? choices[0][1] : null;
  const edition = editions.get(requested.toLowerCase());
  return choices.find(([key]) => key === edition)?.[1] ?? null;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { chooseAsset, releaseChoices };

function startPage() {
  const byId = id => document.getElementById(id);
  const automatic = document.body.dataset.mode === 'auto';
  const language = (navigator.language || 'ko').toLowerCase();
  const locale = language.startsWith('ko') ? 'ko' : language.startsWith('ja') ? 'ja' :
    language.startsWith('zh') ? (/(hant|tw|hk|mo)/.test(language) ? 'zh-Hant' : 'zh-Hans') : 'en';
  const translations = {
    ko: {
      edition: '설치 구성', Lite: '길찾기 화살표', Standard: '길찾기 화살표 + 데칼', Full: '통합 · 신규 설치 전용',
      choose: '원하는 구성을 누르면 다운로드가 시작됩니다.',
      subtitle: '디아블로 II 레저렉션 모드', title: '최신 버전 다운로드',
      loading: 'GitHub에서 최신 버전을 확인하고 있습니다.',
      requested: '다운로드를 요청했습니다', prompt: '자동으로 시작되지 않으면 아래 버튼을 눌러 주세요.',
      ready: '아래 버튼을 눌러 최신 모드 압축 파일을 받으세요.',
      download: '모드 파일 다운로드', github: 'GitHub에서 다운로드', retry: '다시 확인',
      latest: '최신 릴리스 보기', versions: '모든 버전 보기',
      error: '최신 버전을 확인할 수 없습니다', missing: '다운로드할 파일을 찾을 수 없습니다',
      limited: 'GitHub 조회 한도에 도달했습니다. 최신 릴리스에서 직접 받아 주세요.',
      fallback: '아래 최신 릴리스에서 D2PathMaster로 시작하는 .7z 파일을 선택하세요.'
    },
    en: {
      edition: 'Edition', Lite: 'Route arrows', Standard: 'Route arrows + decals', Full: 'All features · New installs only',
      choose: 'Choose an edition to start your download.',
      subtitle: 'Diablo II: Resurrected mod', title: 'Download the latest version',
      loading: 'Checking GitHub for the latest version…',
      requested: 'Download requested', prompt: 'If the download doesn’t start, use the button below.',
      ready: 'Use the button below to download the latest mod archive.',
      download: 'Download mod', github: 'Download on GitHub', retry: 'Try again',
      latest: 'Latest release', versions: 'All versions',
      error: 'Couldn’t check for updates', missing: 'Download unavailable',
      limited: 'GitHub’s request limit was reached. Download directly from the latest release.',
      fallback: 'Open the latest release and select the .7z file starting with D2PathMaster.'
    },
    ja: {
      edition: 'インストール構成', Lite: '道案内の矢印', Standard: '道案内の矢印 + デカール', Full: '統合版 · 新規インストール専用',
      choose: '構成を選ぶとダウンロードが始まります。',
      subtitle: 'ディアブロ II リザレクテッド MOD', title: '最新版をダウンロード',
      loading: 'GitHub で最新版を確認しています。',
      requested: 'ダウンロードを要求しました', prompt: '自動で始まらない場合は、下のボタンを押してください。',
      ready: '下のボタンから最新版の MOD をダウンロードできます。',
      download: 'MOD をダウンロード', github: 'GitHub でダウンロード', retry: '再試行',
      latest: '最新リリース', versions: '全バージョン',
      error: '最新版を確認できません', missing: 'ファイルが見つかりません',
      limited: 'GitHub のリクエスト上限に達しました。最新リリースから直接ダウンロードしてください。',
      fallback: '最新リリースで D2PathMaster から始まる .7z ファイルを選択してください。'
    },
    'zh-Hans': {
      edition: '安装配置', Lite: '寻路箭头', Standard: '寻路箭头 + 贴花', Full: '整合版 · 仅限全新安装',
      choose: '选择安装配置即可开始下载。',
      subtitle: '暗黑破坏神 II 狱火重生模组', title: '下载最新版本',
      loading: '正在从 GitHub 获取最新版本。',
      requested: '已请求下载', prompt: '如果下载未自动开始，请点击下方按钮。',
      ready: '点击下方按钮下载最新模组压缩包。',
      download: '下载模组文件', github: '从 GitHub 下载', retry: '重试',
      latest: '查看最新版本', versions: '查看所有版本',
      error: '无法获取最新版本', missing: '找不到下载文件',
      limited: '已达到 GitHub 请求上限。请从最新版本页面直接下载。',
      fallback: '请在最新版本页面选择以 D2PathMaster 开头的 .7z 文件。'
    },
    'zh-Hant': {
      edition: '安裝組態', Lite: '尋路箭頭', Standard: '尋路箭頭 + 貼花', Full: '整合版 · 僅限全新安裝',
      choose: '選擇安裝組態即可開始下載。',
      subtitle: '暗黑破壞神 II 獄火重生模組', title: '下載最新版本',
      loading: '正在從 GitHub 取得最新版本。',
      requested: '已送出下載請求', prompt: '若下載未自動開始，請按下方按鈕。',
      ready: '按下方按鈕下載最新模組壓縮檔。',
      download: '下載模組檔案', github: '從 GitHub 下載', retry: '重試',
      latest: '查看最新版本', versions: '查看所有版本',
      error: '無法取得最新版本', missing: '找不到下載檔案',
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
  const params = new URLSearchParams(window.location.search).getAll('edition');
  const requested = params.length > 1 ? '' : (params[0] ?? null);
  const selectedName = editions.get(requested?.toLowerCase());
  if (selectedName) document.title = 'D2 Path Master ' + selectedName + ' · ' + t.title;
  const links = document.createElement('nav');
  links.id = 'editions';
  links.hidden = true;
  links.setAttribute('aria-label', t.edition);
  byId('file').before(links);

  // Keep each link shareable and independent of the current version and tag.
  function addEdition(edition, file) {
    const destination = new URL(automatic ? './' : './download/', window.location.href);
    destination.searchParams.set('edition', edition);
    const link = document.createElement('a');
    link.href = destination.href;
    link.dataset.edition = edition;
    const name = document.createElement('strong');
    name.textContent = edition;
    const version = document.createElement('span');
    version.className = 'version';
    version.textContent = 'v' + archiveName.exec(file.name)[2];
    const info = document.createElement('span');
    info.className = 'description';
    info.textContent = t[edition];
    const size = document.createElement('span');
    size.className = 'size';
    size.textContent = formatSize(file);
    const icon = button.querySelector('svg').cloneNode(true);
    const caption = document.createElement('div');
    caption.append(name, version, info);
    link.append(caption, size, icon);
    link.title = file.name;
    links.append(link);
  }

  function formatSize(file) {
    return (file.size / 1000000).toFixed(2) + ' MB';
  }

  let pending = false;

  function status(title, hint) {
    byId('heading').textContent = title;
    byId('hint').textContent = hint;
  }

  async function loadRelease() {
    if (pending) return;
    pending = true;
    retry.hidden = true;
    links.hidden = true;
    links.replaceChildren();
    button.hidden = true;
    byId('file').hidden = true;
    document.body.dataset.state = 'loading';
    status(t.title, t.loading);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let choices, asset;
    try {
      const response = await fetch(api, {
        headers: { Accept: 'application/vnd.github+json' },
        cache: 'no-store', credentials: 'omit', redirect: 'error', signal: controller.signal
      });
      if (!response.ok) throw new Error([403, 429].includes(response.status) ? 'limit' : 'network');
      const release = await response.json();
      choices = releaseChoices(release);
      asset = chooseAsset(release, requested);
      if (!choices.length || (requested !== null && !asset)) throw new Error('missing');
    } catch (error) {
      document.body.dataset.state = 'failed';
      const heading = error.message === 'missing' ? t.missing : t.error;
      status(selectedName ? selectedName + ' · ' + heading : heading, error.message === 'limit' ? t.limited : t.fallback);
      button.hidden = false;
      button.href = fallback;
      byId('label').textContent = t.github;
      retry.hidden = false;
      return;
    } finally {
      clearTimeout(timeout);
      pending = false;
    }
    if (!asset) {
      for (const [edition, file] of choices) addEdition(edition, file);
      links.hidden = false;
      status(t.title, t.choose);
      document.body.dataset.state = 'ready';
      return;
    }
    byId('filename').textContent = asset.name;
    byId('size').textContent = formatSize(asset);
    button.href = asset.browser_download_url;
    button.hidden = false;
    byId('file').hidden = false;
    byId('label').textContent = selectedName ? selectedName + ' · ' + t.download : t.download;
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
