# binnmti.net

構成は `README.md`。このリポジトリは公開されているので、個人的なことや非公開リポジトリの内容は書かない。

- 全サイトに効かせるものは `.github/workflows/` と `tools/` に置く。ビルドとテストは必須。SEOチェックと公開は、外したいサイトだけ `site.json` の `skip` に書く
- `home`（一覧ページ）は各サイトの `site.json` の `card` から作る。サイトの名前・説明・URLを変えたら `card` も直す
- フォルダごとの決まりは、そのフォルダの `CLAUDE.md` に従う
