# binnmti.net

作ったサイトをまとめたリポジトリ。`site.json` を置いたフォルダが1つのサイトになる。

| フォルダ | URL |
|---|---|
| `home` | https://binnmti.net |
| `cryptocalc` | https://cryptocalc.binnmti.net |
| `chibicsharp` | https://chibicsharp.binnmti.net |
| `ai-yurume-talk` | https://ai-yurume-talk.binnmti.net |
| `techdive` | https://techdive.binnmti.net |

## CI

`.github/workflows/deploy.yml` が、全部のサイトに同じ順番でかかる。途中で失敗したサイトは公開されず、他のサイトは進む。

| 処理 | いつ | 外せるか |
|---|---|---|
| ビルド | PR と `main` | 外せない |
| テスト | PR と `main` | 外せない。`test` を書き忘れると、どのサイトも公開されない |
| SEOチェック | PR と `main` | `"skip": ["seo"]` |
| Azure Static Web Apps へ公開 | `main` だけ | `"skip": ["deploy"]` |

## site.json

| キー | 中身 |
|---|---|
| `url` | 公開先 |
| `build` | フォルダの中で実行するビルド（必須） |
| `test` | ビルドのあとに実行するテスト（必須） |
| `output` | 公開するフォルダ |
| `deploy` | `swa deploy` に足す引数（任意） |
| `card` | binnmti.net の「個人開発」タブに載せる内容。`why` は作った理由（任意）。書けば自動で載る。順番は `home/works.json` |
| `skip` | 外す共通処理（`"seo"`、`"deploy"`）。任意 |

## サイトを足す

公開しないサイトは、`"skip": ["deploy"]` と書けば 1 だけでよい。

1. フォルダと `site.json` を作る
2. Static Web App を作る: `az staticwebapp create -n <名前> -g rg-binnmti-sites -l eastasia --sku Free`
3. 配備トークンを GitHub の Secrets に入れる: `SWA_TOKEN_<フォルダ名を大文字、- は _>`
