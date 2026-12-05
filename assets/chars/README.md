# キャラ画像の差し替え・追加

このフォルダの画像は、SVGのオリジナルアートの代わりに表示されます。

## 手順
※ GitHub から画像をアップロードするときは `assets/chars/` フォルダに入れると整理しやすくなります（リポジトリ直下でも取り込めます）。

1. 画像を用意する（背景は透明が望ましい。黒背景の場合は背景除去してから置く）
2. このフォルダに置く（例：`lydia.webp`。WebP/PNG推奨、長辺720px程度）
3. `js/art.js` の `TD.CUSTOM_ART` に1行追加する
   ```js
   lydia: { src: 'assets/chars/lydia.webp', ratio: 1.5, face: [0.5, 0.2, 0.5] },
   ```
   - `ratio`：画像の 高さ ÷ 幅
   - `face`：丸いアイコンに使う範囲 [顔の中心x, 顔の中心y, 切り抜く幅]（画像の幅・高さに対する割合）
4. `sw.js` の `VERSION` を上げ、`ASSETS` に画像を追加してから公開する

画像はWeb上で誰でもダウンロードできる状態になります。利用規約で「Webゲームでの使用」が認められているものだけを使ってください。

## 登録済み
| ファイル | キャラ | 元画像 |
|---|---|---|
| meltia.webp | メルティア（★5 闇・癒） | AI生成（背景除去：isnet-anime） |
| kagura.webp | カグラ（★5 火・盾） | AI生成（背景除去：isnet-anime） |
| nereia.webp | ネレイア（★5 闇・魔） | AI生成（背景除去：BiRefNet） |
| akane.webp | アカネ（★4 風・剣） | AI生成（背景除去：isnet-anime） |
| shizuku.webp | シズク（★4 闇・弓） | AI生成（背景除去：isnet-anime） |
| sylphina.webp | （未使用）もとはシルフィナ（★5 風・魔）。シルフィナはゲームから外したが、絵は今後のキャラに使い回せるよう残している | AI生成（背景除去：isnet-anime） |
| seira.webp | セイラ（★5 水・剣） | AI生成（背景除去：BiRefNet） |
| xeno.webp | ゼノ（★4 闇・盾） | AI生成（背景除去：BiRefNet） |
| karin.webp | カリン（★4 火・癒） | AI生成（背景除去：BiRefNet） |
| lydia.webp | リディア（★5 光・剣） | AI生成（背景除去：BiRefNet） |
| soyo.webp | ソヨ（★3 風・癒） | AI生成（背景除去：isnet-anime） |
| rune.webp | ルーン（★4 風・魔導士。もとはハヤテに使っていた絵） | AI生成（背景除去：BiRefNet） |
| zephyr.webp | ゼファー（★4 風・弓） | AI生成（背景除去：isnet-anime） |
| viola.webp | ヴィオラ（★3 闇・魔） | AI生成（背景除去：BiRefNet） |
| aster.webp | アステル（★4 光・盾） | AI生成（背景除去：BiRefNet） |
| minamo.webp | ミナモ（★5 水・弓） | AI生成・オリジナル（背景除去：isnet-anime。元はシグレ用の絵） |
| celes.webp | セレス（★4 水・魔導士） | AI生成（背景除去：BiRefNet） |
| lumina_god.webp | ルミナ（神の姿・第二部） | AI生成（背景除去：BiRefNet-general） |
| astrea.webp | 天秤の災厄 アストレア（第二部） | AI生成（背景除去：BiRefNet-general。左上の文字は消去） |
| argos.webp | 千眼の災厄 アルゴス（第二部） | AI生成（背景除去：BiRefNet-general） |
| kurena.webp | 時の魔女 クレア（★6・火・魔導士。第三部で仲間になる） | AI生成（背景除去：BiRefNet-general） |
| noel.webp | 星屑の聖女 ノエル（★4・光・僧侶。フィンと差し替え） | AI生成（背景は透過済みのものをそのまま使用） |
| leviath.webp | 氷鱗の災厄 リヴァイア（第一部の敵・第二部） | AI生成（背景除去：BiRefNet-general） |
| ordra.webp | 原初の災厄 オルドラ（第一部の敵・第二部） | AI生成（背景除去：BiRefNet-general） |
| verumina.webp | 腐蝕の災厄 ヴェルミナ（第二部） | AI生成（背景除去：BiRefNet-general） |
| rin.webp | リン（★6 闇・剣士） | AI生成（背景除去：BiRefNet-general） |
| nox.webp | ノクス（★4 闇・剣士） | AI生成（背景除去：BiRefNet-general、短剣は元画像から手作業で復元） |
| ciel.webp | シエル（★4 光・魔導士、イベント限定） | AI生成（背景除去：BiRefNet） |
| chloe.webp | クロエ（★4 闇・盾、イベント限定） | AI生成（背景除去：BiRefNet） |
| eterna.webp | 永夜の女帝 エテルナ（★6・闇・魔導士。真の隠された英雄） | AI生成（背景除去：BiRefNet-general） |
| shigure.webp | 時雨の射手 シグレ（★4・水・弓。番傘のSVGアートから差し替え） | AI生成（背景除去：BiRefNet-general。元画像は透過の市松模様が描き込まれていたため、水の帯の中に模様が少し残る） |
