---
name: podcast
description: ポッドキャスト「AIゆるめトーク」の配信作業。新しい回の公開、配信先（Spotify / Apple / Amazon / YouTube）への登録、配信状況の確認、配信元を自前のRSSへ移す作業で使う。「新しい回を出して」「配信状況を見て」「YouTubeに登録して」など。
---

# ポッドキャストの配信作業

目標は、所有者が作業を意識しなくて済むこと。できる所まで自分で進め、本人しかできない所だけ渡す。

配信元は自前のRSS `https://ai-yurume-talk.binnmti.net/feed.xml` に寄せる方針。サイトとコマンドの詳細は `README.md`、配信先のURLは `show.json` にある。

## 本人に渡す所

- 規約への同意、ログイン、パスワード、確認コード、CAPTCHA
- `binnmti@binnmti.net` 宛てのメール。自前RSSの連絡先なので所有確認はここに届くが、接続済みの Gmail（個人用）からは読めない

渡すときは Chrome のタブを開いたまま、「どの画面で、何を押し、そのあと何をするか」を伝える。終わったと言われたら、画面を確かめて続きから再開する。

## 先に確認を取る所

- YouTube の送信先チャンネル（「松井敏」「Pinetree」「CS読書会」がある）と、公開ボタン
- Spotify の転送の変更や削除
- 本番への公開。頼まれた内容に含まれていれば改めて聞かない

## 新しい回を出す

1. `git status` を見る。公開は `main` への push で自動で行われる。自分のものでない変更があれば触らず、自分のファイルだけをパス指定でコミットする
2. 音声、収録日、題名、Show Notes の材料をもらう。番号は `episodes/` の最大 + 1
3. もらった音声に README の `process-audio.ps1` をかけ、処理前と処理後を一度通しで聴いてもらう。個別の箇所を直すことはしない
4. 処理後の音声を `ffprobe` で測って長さを、ファイルサイズで `bytes` を出す。推測で書かない
5. README の `az storage blob upload` で音声を上げ、`curl -sI` で `Content-Length` が `bytes` と同じか見る
6. `episodes/N.md` を前の回と同じ形で書く。収録方法 `recording` は、4回目までは `通話録音`、5回目からは `別録り`。Spotify にも同じ回を出すなら、`guid` をそちらのRSSの値に合わせる
7. `npm test` と `npm run build` を通し、概要と Chapters を見せて確認をもらってからコミットして push し、`gh run watch` で公開の成功を見る
8. 公開中の `feed.xml` に新しい回があるか確かめ、「配信状況を見る」で各サービスへの反映を見る

**公開した回の `guid` は変えない。** 変えると聴く人に二重に届く。

公開した回の音声を差し替えるときは、ファイル名を変える（`1-v2.m4a` など）。同じ名前だと、アプリが古いほうを持ち続けることがある。Chapters の時刻は `.cuts.txt` から計算し直す。YouTube には自動で届かないので、Studio の コンテンツ → ポッドキャスト → 動画 → その回の︙ → 「RSS フィードから再アップロード」でそろえる。新しい動画ができ、前の動画は非公開になる

カバーを変えるときも、ファイル名を変えて（`cover-v4.png` など）`feed.js` を直し、前の画像は残す。古い情報を持つサービスが読みに来るため。YouTube の番組の画像と説明文はRSSから自動で変わらないので、Studio のポッドキャストの「詳細」で直す（画像は `find` で見つかる file input に `file_upload`）。各回の動画の画像は、上の再アップロードで作り直す。その間、YouTube ではその回が聴けない

Spotify・Apple・Amazon は 2026-12-20 に自前のRSSへの転送を設定した。反映は最大7日。届いていなければ、まず下の「配信元を自前のRSSへ移す」の 5 で転送を確かめる。Spotify for Creators には回を上げない。

## 配信状況を見る

「準備中」という表示やメールの有無だけで判断せず、実物を見る。

| 配信先 | 見方 |
|---|---|
| Apple | `https://itunes.apple.com/search?term=<番組名>&entity=podcast&country=jp`。`feedUrl` で、どのRSSを読んでいるかも分かる |
| Amazon | Gmail の `from:podcasters.amazon.com` |
| YouTube | Studio の コンテンツ → ポッドキャスト。「上級者向け機能」のメールは本人確認の承認で、番組の公開ではない |
| Spotify | `show.json` の番組ページ |
| Spotify 側のRSS | `https://anchor.fm/s/11b57b054/podcast/rss` |

配信が始まったら `show.json` に `url` を足す。ないサービスはサイトに「準備中」と出る。

## YouTube に登録する

1. Studio → コンテンツ → ポッドキャスト → 新しいポッドキャスト → RSS フィードを送信する。ボタンは座標でなく `find` の ref で押す（読み込み中は座標クリックが効かないことがあった）
2. 規約は本人に渡す。最後まで読まないと「同意する」が押せない
3. 自前のRSSを入れて「次へ」。検証に10秒ほどかかる
4. 「コードを送信」まで押す。コードはRSSの連絡先に届き、60分で切れる。入力は本人に頼む
5. 「RSS フィード内のすべてのエピソード」を選ぶ。有料プロモーションは初期値が未選択で、そのまま進める。動画ごとに後から変えられる。案件の回があるなら本人に聞く
6. 「保存」。非公開で取り込まれ、数日かかることがある
7. 終わるとメールが届き、ポッドキャストの一覧に「公開する」が出る。動画タブで長さ・題名・指摘の有無を見て、本人に確認を取ってから押す。番組を開いたときの `PL…` を `https://music.youtube.com/playlist?list=` に付けたものが番組のURL。`show.json` に足す

2026-12-20 に全部通した（取り込みは数分で終わった）。以後の新しい回はRSSから自動で取り込まれ、そのまま公開される。
https://support.google.com/youtube/answer/13525207

## 配信元を自前のRSSへ移す

2026-12-20 に 3 まで実行した。2026-12-21 に、Spotify 側のRSSの 301 と、Apple の `feedUrl` が自前のRSSになったことを確認した。残りは、Amazon と Spotify に次の回が届くかの確認。

1. 両方のRSSで、全部の回の `guid` が一致しているか確かめる。違えば止める
2. 自前のRSSに `itunes:new-feed-url` が出ているか、公開中のもので確かめる
3. 本人がログインし、確認を取ってから、Web版 Spotify for Creators の 設定 → ポッドキャスト → 管理 → ポッドキャストのリダイレクト に自前のRSSを入れる。すぐ下に「ポッドキャストを削除」があるので押し間違えない
4. 反映に最大7日。Spotify のアカウントは消さない。Apple は転送とタグを4週間以上残すよう求めている
5. `curl -sI` で Spotify 側のRSSが 301 を返すか、Apple の `feedUrl` が変わったかを見る。Amazon と Spotify は次の回が届くかで確かめる

https://support.spotify.com/us/creators/article/switching-away-from-spotify-for-creators-with-a-301-redirect/
https://podcasters.apple.com/support/837-change-the-rss-feed-url

## 終わったら

試して分かったこと（画面の違い、新しく渡す必要があった所）で、このファイルを直す。
