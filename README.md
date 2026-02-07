# kintone ラベル／罫線／スペースフィールドの表示切り替えサンプルプラグイン

[![Ask DeepWiki](https://deepwiki.com/badge.svg)](https://deepwiki.com/r3-yamauchi/kintone-element-shown-plugin)

これは kintone のラベル・罫線・スペースフィールドの表示状態を切り替えるサンプルプラグインです。
レコード詳細・追加・編集・印刷画面で、要素IDが設定された要素の表示/非表示を動的に切り替えることができます。

## 主な機能

- 要素IDが設定されたラベル・罫線・スペースフィールドの一覧表示
- 要素の現在の表示状態取得（isFieldVisible）
- トグルスイッチによる表示/非表示の切り替え（setFieldShown）
- レコード詳細・追加・編集・印刷画面でのサイドパネル表示

## 動作前提

- kintone 環境（PC 版）でプラグインが利用可能であること
- フォームに要素IDが設定されたラベル・罫線・スペースフィールドが配置されていること

## 使用方法

1. プラグインをインストールして、対象アプリに適用します
2. アプリの設定を更新します
3. フォームにラベル・罫線・スペースフィールドを配置し、各フィールドに要素IDを設定します
4. レコード画面を開きます（詳細・追加・編集・印刷のいずれか）
5. 画面右側にサイドパネルが自動的に表示されます
6. プルダウンから表示を切り替えたい要素を選択します
7. 現在の表示状態がトグルスイッチに反映されます
8. トグルスイッチを切り替えると、要素の表示/非表示が切り替わります
9. パネルを閉じるには、パネル内の×ボタンをクリックします

## 対応画面

- レコード詳細画面（`app.record.detail.show`）
- レコード追加画面（`app.record.create.show`）
- レコード編集画面（`app.record.edit.show`）
- レコード印刷画面（`app.record.print.show`）

## API リファレンス

このプラグインで使用している kintone JavaScript API:

- [kintone.app.getFormLayout()](https://cybozu.dev/ja/kintone/docs/js-api/app/get-form-layout/) - フォームレイアウト情報を取得
- [kintone.app.record.isFieldVisible()](https://cybozu.dev/ja/kintone/docs/js-api/record/is-field-visible/) - 要素の表示状態を取得
- [kintone.app.record.setFieldShown()](https://cybozu.dev/ja/kintone/docs/js-api/record/set-field-shown/) - 要素の表示/非表示を設定

## ビルド方法

```bash
# 秘密鍵の生成（初回のみ）
npm run keygen

# プラグインのビルド
npm run build

# 開発モード（ファイル監視）
npm run develop

# プラグインのアップロード
npm run upload
```

ビルドされたプラグインは `dist/plugin.zip` に出力されます。

## 利用シーン

このサンプルプラグインは以下のような用途で参考になります:

- **要素IDの動作確認**: 要素IDを使った要素の制御方法の学習
- **動的な表示制御**: ユーザー操作に応じた要素の表示/非表示切り替え
- **レイアウト調整**: 条件に応じたフォームレイアウトの動的変更
- **UI/UXの改善**: 不要な要素を非表示にすることでフォームをシンプルに
- **API学習**: isFieldVisible/setFieldShown API の使用方法の学習

## 注意事項

- このプラグインはPC版のみ対応しています。モバイル版では動作しません。
- ラベル・罫線・スペースフィールドのみが対象です。その他のフィールドタイプには対応していません。
- 要素IDが設定されていないフィールドは表示されません。

## ライセンス

- 本プラグインは AGPL-3.0 ライセンスです。

**「kintone」はサイボウズ株式会社の登録商標です。**

ここに記載している内容は情報提供を目的としており、個別のサポートはできません。
設定内容についてのご質問やご自身の環境で動作しないといったお問い合わせをいただいても対応はできませんので、ご了承ください。
