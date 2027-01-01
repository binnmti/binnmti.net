# TechDive

技術ニュース・記事・論文・勉強会を毎日集め、AIが選んで週ごとにまとめるサイト。https://techdive.binnmti.net

- ここにあるのは画面だけ。記事の収集とAIの採点・要約は別の処理が毎日行い、結果の JSON を Blob（`techdivedata` の `site`）に置く。画面はそれを読む
- 読了・後で読む・非表示は、見ている人のブラウザ（localStorage）に残す
- いいねは `api/` が `techdivedata` の `likes` テーブルに入れる。Static Web App の設定に `LIKES_CONNECTION`（接続文字列）が要る

```
npm test
```
