import { LANGS, type Lang } from "@/lib/authors";

/**
 * Every text of the interface. English is the source: the other languages must have exactly
 * the same keys (the compiler checks it), so a text can't be forgotten in one language.
 *
 * - `{name}` is replaced by the value of the same name in the params of `t`.
 * - A key with `_one` and `_other` variants is a plural: pass `count`, and the variant of
 *   the language's plural rules is used (Japanese and Chinese only have `_other`).
 * - Names of sites and tools (Pixiv, Telegram, Mega, ...) are not translated.
 */
const en = {
  "nav.menu": "Menu",
  "nav.close": "Close",
  "theme.toggle": "Toggle theme",
  "theme.light": "Light",
  "theme.dark": "Dark",
  "theme.system": "System",
  "lang.label": "Language",

  "authors.title": "Authors",
  "authors.none": "No authors match your search or filters.",
  "authors.loading": "Loading",
  "authors.loadError": "Could not load the authors: {detail}",
  "backToTop": "Back to top",

  "search.placeholder": "Search by name or alias...",
  "search.aria": "Search authors by name or alias",
  "sort.placeholder": "Sort by",
  "sort.nameAsc": "A-Z",
  "sort.nameDesc": "Z-A",
  "sort.popular": "Most Popular",
  "sort.leastPopular": "Least Popular",

  "series.placeholder": "Filter by series (any language or alias)...",
  "series.aria": "Filter by series",
  "series.empty": "No series found.",

  "character.placeholder": "Filter by character (any language or alias)...",
  "character.aria": "Filter by character",
  "character.empty": "No characters found.",

  "filters.showOnly": "Show only:",
  "filters.hasLink": "Has link:",
  "filters.hasDownload": "Has download:",
  "filters.matchTitle": "Toggle between matching any or all selected links",
  "filters.matchAny": "Match: any (OR)",
  "filters.matchAll": "Match: all (AND)",
  "filters.count": "{shown} of {total} authors",
  "filters.clear": "Clear filters",
  "filters.pixivSearch": "Search on pixiv",

  "flag.favorites": "Favorites",
  "flag.recommended": "Recommended",
  "flag.scenes": "Makes scenes",
  "flag.archive": "In scene archive",
  "flag.telegram": "Telegram tag",

  "card.favorites": "favorites",
  "card.telegramTags": "Telegram: {tags}",
  "dialog.series": "Series",
  "dialog.seriesOnPixiv": "{series} on Pixiv",
  "dialog.characters": "Characters",
  "dialog.characterOnPixiv": "{character} on Pixiv",
  "dialog.aliases": "Also known as",
  "dialog.links": "Links",
  "dialog.prev": "Previous author",
  "dialog.next": "Next author",
  "dialog.position": "{current} of {total}",
  "dialog.hint": "Use A / D or ← / → to switch author",
  "dialog.description": "Details of {name}",
  "card.openDetails": "Open details of {name}",
  "card.linkOn": "{author} on {label}",
  "card.sceneArchive": "Pepper's Scene Archive (magnet)",
  "card.searchOnTelegram": "Search on Telegram",
  "card.searchNameOnTelegram": "Search {name} on Telegram",
  "card.telegramTagsCount_one": "{count} Telegram tag",
  "card.telegramTagsCount_other": "{count} Telegram tags",
  "card.telegramTagsAria": "{author} Telegram tags",
  "card.download": "Download",
  "card.downloadAuthor": "Download {author}",
  "card.downloadFrom": "Download {author} from {label}",
  "card.downloadLinks_one": "{count} download link",
  "card.downloadLinks_other": "{count} download links",
  "card.addFavorite": "Add to favorites",
  "card.removeFavorite": "Remove from favorites",
  "card.addFavoriteAria": "Add {name} to favorites",
  "card.removeFavoriteAria": "Remove {name} from favorites",

  "import.button": "Import favorites",
  "import.title":
    "Import the favorites file made by KKAFIO's Export Favorite Authors task",
  "import.drop": "Drop the KKAFIO favorites file to import it",
  "import.stillLoading": "The authors are still loading. Try again in a moment.",
  "import.noMatch": "None of the links in the file match an author in the list.",
  "import.added_one": "Added {count} author to your favorites.",
  "import.added_other": "Added {count} authors to your favorites.",
  "import.addedAlready_one":
    "Added {count} author to your favorites ({already} already were).",
  "import.addedAlready_other":
    "Added {count} authors to your favorites ({already} already were).",
  "import.unmatched_one": "{count} link in the file is not in the list.",
  "import.unmatched_other": "{count} links in the file are not in the list.",
  "import.readError": "Could not read that file.",
  "import.invalidJson": "That file is not valid JSON.",
  "import.notFavorites":
    "That doesn't look like a KKAFIO favorites file (no pixiv or pawchive links).",
} as const;

export type MessageKey = keyof typeof en;
type PluralBase = MessageKey extends infer K
  ? K extends `${infer B}_other`
    ? B
    : never
  : never;
// Only `_other` is required of a plural. The other variants depend on the language: English
// has `_one`; Japanese, Chinese and Korean have none; Russian has `_one`, `_few` and `_many`.
type OptionalKey = `${PluralBase}_${"zero" | "one" | "two" | "few" | "many"}`;
type Messages = Omit<Record<MessageKey, string>, OptionalKey> &
  Partial<Record<OptionalKey, string>>;

const ja: Messages = {
  "nav.menu": "メニュー",
  "nav.close": "閉じる",
  "theme.toggle": "テーマを切り替え",
  "theme.light": "ライト",
  "theme.dark": "ダーク",
  "theme.system": "システム",
  "lang.label": "言語",

  "authors.title": "作者",
  "authors.none": "検索条件やフィルターに一致する作者はいません。",
  "authors.loading": "読み込み中",
  "authors.loadError": "作者を読み込めませんでした: {detail}",
  "backToTop": "ページの先頭へ",

  "search.placeholder": "名前またはエイリアスで検索...",
  "search.aria": "名前またはエイリアスで作者を検索",
  "sort.placeholder": "並べ替え",
  "sort.nameAsc": "名前 (昇順)",
  "sort.nameDesc": "名前 (降順)",
  "sort.popular": "人気順",
  "sort.leastPopular": "人気の低い順",

  "series.placeholder": "シリーズで絞り込み (どの言語・別名でも可)...",
  "series.aria": "シリーズで絞り込み",
  "series.empty": "シリーズが見つかりません。",

  "character.placeholder": "キャラクターで絞り込み (どの言語・別名でも可)...",
  "character.aria": "キャラクターで絞り込み",
  "character.empty": "キャラクターが見つかりません。",

  "filters.showOnly": "絞り込み:",
  "filters.hasLink": "リンクあり:",
  "filters.hasDownload": "ダウンロードあり:",
  "filters.matchTitle": "選択したリンクのいずれか／すべてに一致を切り替え",
  "filters.matchAny": "一致条件: いずれか (OR)",
  "filters.matchAll": "一致条件: すべて (AND)",
  "filters.count": "{total} 人中 {shown} 人",
  "filters.clear": "フィルターをクリア",
  "filters.pixivSearch": "pixivで検索",

  "flag.favorites": "お気に入り",
  "flag.recommended": "おすすめ",
  "flag.scenes": "シーンを制作",
  "flag.archive": "シーンアーカイブ掲載",
  "flag.telegram": "Telegramタグ",

  "card.favorites": "お気に入り",
  "card.telegramTags": "Telegram: {tags}",
  "dialog.series": "シリーズ",
  "dialog.seriesOnPixiv": "Pixiv の {series}",
  "dialog.characters": "キャラクター",
  "dialog.characterOnPixiv": "Pixiv の {character}",
  "dialog.aliases": "別名",
  "dialog.links": "リンク",
  "dialog.prev": "前の作者",
  "dialog.next": "次の作者",
  "dialog.position": "{current} / {total}",
  "dialog.hint": "A / D または ← / → で作者を切り替え",
  "dialog.description": "{name} の詳細",
  "card.openDetails": "{name} の詳細を開く",
  "card.linkOn": "{author} の {label}",
  "card.sceneArchive": "Pepper's Scene Archive (マグネット)",
  "card.searchOnTelegram": "Telegramで検索",
  "card.searchNameOnTelegram": "Telegramで {name} を検索",
  "card.telegramTagsCount_other": "Telegramタグ {count} 件",
  "card.telegramTagsAria": "{author} のTelegramタグ",
  "card.download": "ダウンロード",
  "card.downloadAuthor": "{author} をダウンロード",
  "card.downloadFrom": "{author} を {label} からダウンロード",
  "card.downloadLinks_other": "ダウンロードリンク {count} 件",
  "card.addFavorite": "お気に入りに追加",
  "card.removeFavorite": "お気に入りから削除",
  "card.addFavoriteAria": "{name} をお気に入りに追加",
  "card.removeFavoriteAria": "{name} をお気に入りから削除",

  "import.button": "お気に入りをインポート",
  "import.title":
    "KKAFIOの「Export Favorite Authors」タスクで作成したお気に入りファイルをインポート",
  "import.drop": "KKAFIOのお気に入りファイルをドロップしてインポート",
  "import.stillLoading":
    "作者を読み込み中です。しばらくしてからもう一度お試しください。",
  "import.noMatch": "ファイル内のリンクに一致する作者がリストにありません。",
  "import.added_other": "{count} 人の作者をお気に入りに追加しました。",
  "import.addedAlready_other":
    "{count} 人の作者をお気に入りに追加しました (登録済み {already} 人)。",
  "import.unmatched_other": "ファイル内の {count} 件のリンクはリストにありません。",
  "import.readError": "ファイルを読み込めませんでした。",
  "import.invalidJson": "このファイルは有効なJSONではありません。",
  "import.notFavorites":
    "KKAFIOのお気に入りファイルではないようです (pixivまたはpawchiveのリンクがありません)。",
};

const zhCN: Messages = {
  "nav.menu": "菜单",
  "nav.close": "关闭",
  "theme.toggle": "切换主题",
  "theme.light": "浅色",
  "theme.dark": "深色",
  "theme.system": "跟随系统",
  "lang.label": "语言",

  "authors.title": "作者",
  "authors.none": "没有符合搜索或筛选条件的作者。",
  "authors.loading": "加载中",
  "authors.loadError": "无法加载作者列表：{detail}",
  "backToTop": "回到顶部",

  "search.placeholder": "按名称或别名搜索...",
  "search.aria": "按名称或别名搜索作者",
  "sort.placeholder": "排序方式",
  "sort.nameAsc": "名称 (升序)",
  "sort.nameDesc": "名称 (降序)",
  "sort.popular": "最受欢迎",
  "sort.leastPopular": "最不受欢迎",

  "series.placeholder": "按系列筛选 (任意语言或别名)...",
  "series.aria": "按系列筛选",
  "series.empty": "未找到系列。",

  "character.placeholder": "按角色筛选 (任意语言或别名)...",
  "character.aria": "按角色筛选",
  "character.empty": "未找到角色。",

  "filters.showOnly": "仅显示：",
  "filters.hasLink": "有链接：",
  "filters.hasDownload": "有下载：",
  "filters.matchTitle": "切换匹配任一或全部所选链接",
  "filters.matchAny": "匹配：任一 (OR)",
  "filters.matchAll": "匹配：全部 (AND)",
  "filters.count": "共 {total} 位作者，显示 {shown} 位",
  "filters.clear": "清除筛选",
  "filters.pixivSearch": "在 pixiv 搜索",

  "flag.favorites": "收藏",
  "flag.recommended": "推荐",
  "flag.scenes": "制作场景",
  "flag.archive": "在场景存档中",
  "flag.telegram": "Telegram 标签",

  "card.favorites": "收藏",
  "card.telegramTags": "Telegram：{tags}",
  "dialog.series": "系列",
  "dialog.seriesOnPixiv": "Pixiv 上的 {series}",
  "dialog.characters": "角色",
  "dialog.characterOnPixiv": "Pixiv 上的 {character}",
  "dialog.aliases": "别名",
  "dialog.links": "链接",
  "dialog.prev": "上一位作者",
  "dialog.next": "下一位作者",
  "dialog.position": "{current} / {total}",
  "dialog.hint": "使用 A / D 或 ← / → 切换作者",
  "dialog.description": "{name} 的详情",
  "card.openDetails": "打开 {name} 的详情",
  "card.linkOn": "{author} 的 {label}",
  "card.sceneArchive": "Pepper's Scene Archive (磁力链接)",
  "card.searchOnTelegram": "在 Telegram 上搜索",
  "card.searchNameOnTelegram": "在 Telegram 上搜索 {name}",
  "card.telegramTagsCount_other": "{count} 个 Telegram 标签",
  "card.telegramTagsAria": "{author} 的 Telegram 标签",
  "card.download": "下载",
  "card.downloadAuthor": "下载 {author}",
  "card.downloadFrom": "从 {label} 下载 {author}",
  "card.downloadLinks_other": "{count} 个下载链接",
  "card.addFavorite": "加入收藏",
  "card.removeFavorite": "取消收藏",
  "card.addFavoriteAria": "将 {name} 加入收藏",
  "card.removeFavoriteAria": "将 {name} 取消收藏",

  "import.button": "导入收藏",
  "import.title": "导入由 KKAFIO 的“Export Favorite Authors”任务生成的收藏文件",
  "import.drop": "拖放 KKAFIO 收藏文件以导入",
  "import.stillLoading": "作者列表仍在加载，请稍后再试。",
  "import.noMatch": "文件中的链接与列表中的作者均不匹配。",
  "import.added_other": "已将 {count} 位作者加入收藏。",
  "import.addedAlready_other":
    "已将 {count} 位作者加入收藏（另有 {already} 位已在收藏中）。",
  "import.unmatched_other": "文件中有 {count} 个链接不在列表中。",
  "import.readError": "无法读取该文件。",
  "import.invalidJson": "该文件不是有效的 JSON。",
  "import.notFavorites":
    "这似乎不是 KKAFIO 的收藏文件（没有 pixiv 或 pawchive 链接）。",
};

const zhTW: Messages = {
  "nav.menu": "選單",
  "nav.close": "關閉",
  "theme.toggle": "切換主題",
  "theme.light": "淺色",
  "theme.dark": "深色",
  "theme.system": "跟隨系統",
  "lang.label": "語言",

  "authors.title": "作者",
  "authors.none": "沒有符合搜尋或篩選條件的作者。",
  "authors.loading": "載入中",
  "authors.loadError": "無法載入作者清單：{detail}",
  "backToTop": "回到頂端",

  "search.placeholder": "依名稱或別名搜尋...",
  "search.aria": "依名稱或別名搜尋作者",
  "sort.placeholder": "排序方式",
  "sort.nameAsc": "名稱 (升冪)",
  "sort.nameDesc": "名稱 (降冪)",
  "sort.popular": "最受歡迎",
  "sort.leastPopular": "最不受歡迎",

  "series.placeholder": "依系列篩選 (任意語言或別名)...",
  "series.aria": "依系列篩選",
  "series.empty": "找不到系列。",

  "character.placeholder": "依角色篩選 (任意語言或別名)...",
  "character.aria": "依角色篩選",
  "character.empty": "找不到角色。",

  "filters.showOnly": "僅顯示：",
  "filters.hasLink": "有連結：",
  "filters.hasDownload": "有下載：",
  "filters.matchTitle": "切換符合任一或全部所選連結",
  "filters.matchAny": "符合：任一 (OR)",
  "filters.matchAll": "符合：全部 (AND)",
  "filters.count": "共 {total} 位作者，顯示 {shown} 位",
  "filters.clear": "清除篩選",
  "filters.pixivSearch": "在 pixiv 搜尋",

  "flag.favorites": "收藏",
  "flag.recommended": "推薦",
  "flag.scenes": "製作場景",
  "flag.archive": "在場景存檔中",
  "flag.telegram": "Telegram 標籤",

  "card.favorites": "收藏",
  "card.telegramTags": "Telegram：{tags}",
  "dialog.series": "系列",
  "dialog.seriesOnPixiv": "Pixiv 上的 {series}",
  "dialog.characters": "角色",
  "dialog.characterOnPixiv": "Pixiv 上的 {character}",
  "dialog.aliases": "別名",
  "dialog.links": "連結",
  "dialog.prev": "上一位作者",
  "dialog.next": "下一位作者",
  "dialog.position": "{current} / {total}",
  "dialog.hint": "使用 A / D 或 ← / → 切換作者",
  "dialog.description": "{name} 的詳情",
  "card.openDetails": "開啟 {name} 的詳情",
  "card.linkOn": "{author} 的 {label}",
  "card.sceneArchive": "Pepper's Scene Archive (磁力連結)",
  "card.searchOnTelegram": "在 Telegram 上搜尋",
  "card.searchNameOnTelegram": "在 Telegram 上搜尋 {name}",
  "card.telegramTagsCount_other": "{count} 個 Telegram 標籤",
  "card.telegramTagsAria": "{author} 的 Telegram 標籤",
  "card.download": "下載",
  "card.downloadAuthor": "下載 {author}",
  "card.downloadFrom": "從 {label} 下載 {author}",
  "card.downloadLinks_other": "{count} 個下載連結",
  "card.addFavorite": "加入收藏",
  "card.removeFavorite": "取消收藏",
  "card.addFavoriteAria": "將 {name} 加入收藏",
  "card.removeFavoriteAria": "將 {name} 取消收藏",

  "import.button": "匯入收藏",
  "import.title": "匯入由 KKAFIO 的「Export Favorite Authors」任務產生的收藏檔案",
  "import.drop": "拖放 KKAFIO 收藏檔案以匯入",
  "import.stillLoading": "作者清單仍在載入，請稍後再試。",
  "import.noMatch": "檔案中的連結與清單中的作者均不相符。",
  "import.added_other": "已將 {count} 位作者加入收藏。",
  "import.addedAlready_other":
    "已將 {count} 位作者加入收藏（另有 {already} 位已在收藏中）。",
  "import.unmatched_other": "檔案中有 {count} 個連結不在清單中。",
  "import.readError": "無法讀取該檔案。",
  "import.invalidJson": "該檔案不是有效的 JSON。",
  "import.notFavorites":
    "這似乎不是 KKAFIO 的收藏檔案（沒有 pixiv 或 pawchive 連結）。",
};

const ko: Messages = {
  "nav.menu": "메뉴",
  "nav.close": "닫기",
  "theme.toggle": "테마 전환",
  "theme.light": "라이트",
  "theme.dark": "다크",
  "theme.system": "시스템",
  "lang.label": "언어",

  "authors.title": "작가",
  "authors.none": "검색어 또는 필터와 일치하는 작가가 없습니다.",
  "authors.loading": "로딩 중",
  "authors.loadError": "작가 목록을 불러오지 못했습니다: {detail}",
  "backToTop": "맨 위로",

  "search.placeholder": "이름 또는 별칭으로 검색...",
  "search.aria": "이름 또는 별칭으로 작가 검색",
  "sort.placeholder": "정렬",
  "sort.nameAsc": "이름 (오름차순)",
  "sort.nameDesc": "이름 (내림차순)",
  "sort.popular": "인기순",
  "sort.leastPopular": "인기 낮은 순",

  "series.placeholder": "시리즈로 필터 (모든 언어·별칭 가능)...",
  "series.aria": "시리즈로 필터",
  "series.empty": "시리즈를 찾을 수 없습니다.",

  "character.placeholder": "캐릭터로 필터 (모든 언어·별칭 가능)...",
  "character.aria": "캐릭터로 필터",
  "character.empty": "캐릭터를 찾을 수 없습니다.",

  "filters.showOnly": "다음만 표시:",
  "filters.hasLink": "링크 있음:",
  "filters.hasDownload": "다운로드 있음:",
  "filters.matchTitle": "선택한 링크 중 하나라도 / 모두 일치 전환",
  "filters.matchAny": "일치: 하나라도 (OR)",
  "filters.matchAll": "일치: 모두 (AND)",
  "filters.count": "작가 {total}명 중 {shown}명",
  "filters.clear": "필터 초기화",
  "filters.pixivSearch": "pixiv에서 검색",

  "flag.favorites": "즐겨찾기",
  "flag.recommended": "추천",
  "flag.scenes": "씬 제작",
  "flag.archive": "씬 아카이브 수록",
  "flag.telegram": "Telegram 태그",

  "card.favorites": "즐겨찾기",
  "card.telegramTags": "Telegram: {tags}",
  "dialog.series": "시리즈",
  "dialog.seriesOnPixiv": "Pixiv의 {series}",
  "dialog.characters": "캐릭터",
  "dialog.characterOnPixiv": "Pixiv의 {character}",
  "dialog.aliases": "별칭",
  "dialog.links": "링크",
  "dialog.prev": "이전 작가",
  "dialog.next": "다음 작가",
  "dialog.position": "{current} / {total}",
  "dialog.hint": "A / D 또는 ← / → 로 작가 전환",
  "dialog.description": "{name} 상세 정보",
  "card.openDetails": "{name} 상세 정보 열기",
  "card.linkOn": "{author}의 {label}",
  "card.sceneArchive": "Pepper's Scene Archive (마그넷)",
  "card.searchOnTelegram": "Telegram에서 검색",
  "card.searchNameOnTelegram": "Telegram에서 {name} 검색",
  "card.telegramTagsCount_other": "Telegram 태그 {count}개",
  "card.telegramTagsAria": "{author}의 Telegram 태그",
  "card.download": "다운로드",
  "card.downloadAuthor": "{author} 다운로드",
  "card.downloadFrom": "{label}에서 {author} 다운로드",
  "card.downloadLinks_other": "다운로드 링크 {count}개",
  "card.addFavorite": "즐겨찾기에 추가",
  "card.removeFavorite": "즐겨찾기에서 제거",
  "card.addFavoriteAria": "{name}을(를) 즐겨찾기에 추가",
  "card.removeFavoriteAria": "{name}을(를) 즐겨찾기에서 제거",

  "import.button": "즐겨찾기 가져오기",
  "import.title":
    "KKAFIO의 'Export Favorite Authors' 작업으로 만든 즐겨찾기 파일 가져오기",
  "import.drop": "KKAFIO 즐겨찾기 파일을 여기에 놓아 가져오기",
  "import.stillLoading":
    "작가 목록을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.",
  "import.noMatch": "파일의 링크 중 목록의 작가와 일치하는 항목이 없습니다.",
  "import.added_other": "작가 {count}명을 즐겨찾기에 추가했습니다.",
  "import.addedAlready_other":
    "작가 {count}명을 즐겨찾기에 추가했습니다 (이미 추가됨 {already}명).",
  "import.unmatched_other": "파일의 링크 {count}개가 목록에 없습니다.",
  "import.readError": "파일을 읽을 수 없습니다.",
  "import.invalidJson": "올바른 JSON 파일이 아닙니다.",
  "import.notFavorites":
    "KKAFIO 즐겨찾기 파일이 아닌 것 같습니다 (pixiv 또는 pawchive 링크가 없음).",
};

const ru: Messages = {
  "nav.menu": "Меню",
  "nav.close": "Закрыть",
  "theme.toggle": "Сменить тему",
  "theme.light": "Светлая",
  "theme.dark": "Тёмная",
  "theme.system": "Системная",
  "lang.label": "Язык",

  "authors.title": "Авторы",
  "authors.none": "Нет авторов, подходящих под поиск или фильтры.",
  "authors.loading": "Загрузка",
  "authors.loadError": "Не удалось загрузить авторов: {detail}",
  "backToTop": "Наверх",

  "search.placeholder": "Поиск по имени или псевдониму...",
  "search.aria": "Поиск авторов по имени или псевдониму",
  "sort.placeholder": "Сортировка",
  "sort.nameAsc": "Имя (А–Я)",
  "sort.nameDesc": "Имя (Я–А)",
  "sort.popular": "Самые популярные",
  "sort.leastPopular": "Наименее популярные",

  "series.placeholder": "Фильтр по серии (на любом языке или по псевдониму)...",
  "series.aria": "Фильтр по серии",
  "series.empty": "Серии не найдены.",

  "character.placeholder": "Фильтр по персонажу (на любом языке или по псевдониму)...",
  "character.aria": "Фильтр по персонажу",
  "character.empty": "Персонажи не найдены.",

  "filters.showOnly": "Показать только:",
  "filters.hasLink": "Есть ссылка:",
  "filters.hasDownload": "Есть загрузка:",
  "filters.matchTitle": "Переключить совпадение: любая или все выбранные ссылки",
  "filters.matchAny": "Совпадение: любая (OR)",
  "filters.matchAll": "Совпадение: все (AND)",
  "filters.count": "Авторов: {shown} из {total}",
  "filters.clear": "Сбросить фильтры",
  "filters.pixivSearch": "Искать на pixiv",

  "flag.favorites": "Избранное",
  "flag.recommended": "Рекомендуемые",
  "flag.scenes": "Делает сцены",
  "flag.archive": "В архиве сцен",
  "flag.telegram": "Тег Telegram",

  "card.favorites": "в избранном",
  "card.telegramTags": "Telegram: {tags}",
  "dialog.series": "Серии",
  "dialog.seriesOnPixiv": "{series} на Pixiv",
  "dialog.characters": "Персонажи",
  "dialog.characterOnPixiv": "{character} на Pixiv",
  "dialog.aliases": "Также известен как",
  "dialog.links": "Ссылки",
  "dialog.prev": "Предыдущий автор",
  "dialog.next": "Следующий автор",
  "dialog.position": "{current} из {total}",
  "dialog.hint": "A / D или ← / → — переключение авторов",
  "dialog.description": "Подробности: {name}",
  "card.openDetails": "Открыть подробности: {name}",
  "card.linkOn": "{author} — {label}",
  "card.sceneArchive": "Pepper's Scene Archive (magnet)",
  "card.searchOnTelegram": "Искать в Telegram",
  "card.searchNameOnTelegram": "Искать {name} в Telegram",
  "card.telegramTagsCount_one": "{count} тег Telegram",
  "card.telegramTagsCount_few": "{count} тега Telegram",
  "card.telegramTagsCount_many": "{count} тегов Telegram",
  "card.telegramTagsCount_other": "{count} тега Telegram",
  "card.telegramTagsAria": "Теги Telegram: {author}",
  "card.download": "Скачать",
  "card.downloadAuthor": "Скачать {author}",
  "card.downloadFrom": "Скачать {author} с {label}",
  "card.downloadLinks_one": "{count} ссылка для скачивания",
  "card.downloadLinks_few": "{count} ссылки для скачивания",
  "card.downloadLinks_many": "{count} ссылок для скачивания",
  "card.downloadLinks_other": "{count} ссылки для скачивания",
  "card.addFavorite": "Добавить в избранное",
  "card.removeFavorite": "Удалить из избранного",
  "card.addFavoriteAria": "Добавить {name} в избранное",
  "card.removeFavoriteAria": "Удалить {name} из избранного",

  "import.button": "Импортировать избранное",
  "import.title":
    "Импортировать файл избранного, созданный задачей KKAFIO «Export Favorite Authors»",
  "import.drop": "Перетащите сюда файл избранного KKAFIO, чтобы импортировать его",
  "import.stillLoading":
    "Авторы ещё загружаются. Повторите попытку через минуту.",
  "import.noMatch": "Ни одна ссылка из файла не соответствует автору из списка.",
  "import.added_one": "В избранное добавлен {count} автор.",
  "import.added_few": "В избранное добавлено {count} автора.",
  "import.added_many": "В избранное добавлено {count} авторов.",
  "import.added_other": "В избранное добавлено {count} автора.",
  "import.addedAlready_one":
    "В избранное добавлен {count} автор (уже были в избранном: {already}).",
  "import.addedAlready_few":
    "В избранное добавлено {count} автора (уже были в избранном: {already}).",
  "import.addedAlready_many":
    "В избранное добавлено {count} авторов (уже были в избранном: {already}).",
  "import.addedAlready_other":
    "В избранное добавлено {count} автора (уже были в избранном: {already}).",
  "import.unmatched_other": "Ссылок из файла, которых нет в списке: {count}.",
  "import.readError": "Не удалось прочитать файл.",
  "import.invalidJson": "Файл не является корректным JSON.",
  "import.notFavorites":
    "Это не похоже на файл избранного KKAFIO (нет ссылок на pixiv или pawchive).",
};

const dictionaries: Record<Lang, Messages> = {
  en_us: en,
  ja_jp: ja,
  zh_cn: zhCN,
  zh_tw: zhTW,
  ko_kr: ko,
  ru_ru: ru,
};

type PlainKey = Exclude<MessageKey, `${string}_one` | `${string}_other`>;

/** What `t` accepts: a text, or the base name of a plural. */
export type TranslationKey = PlainKey | PluralBase;

export type TranslateParams = Record<string, string | number>;
export type Translate = (
  key: TranslationKey,
  params?: TranslateParams,
) => string;

/** A `t` function for a language. */
export function createTranslate(lang: Lang): Translate {
  const dict = dictionaries[lang] as Record<string, string | undefined>;
  const fallback = en as Record<string, string>;
  const locale = LANGS.find((l) => l.code === lang)?.locale ?? "en";
  const plural = new Intl.PluralRules(locale);

  return (key, params = {}) => {
    let text: string | undefined;
    if (typeof params.count === "number") {
      text = dict[`${key}_${plural.select(params.count)}`] ?? dict[`${key}_other`];
    }
    text ??= dict[key] ?? fallback[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (whole, name: string) =>
      name in params ? String(params[name]) : whole,
    );
  };
}
