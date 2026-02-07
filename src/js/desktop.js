(function(PLUGIN_ID) {
  'use strict';

  // サイドパネルの状態管理
  let sidePanelElement = null;
  let isOpen = false;
  let currentElementId = null;

  /**
   * フォームレイアウトから要素IDが設定された要素を抽出
   * （ラベル、罫線、スペースのみ）
   */
  function extractElementsWithId(layout) {
    const elements = [];
    const seenIds = new Set(); // 重複チェック用

    for (let i = 0; i < layout.length; i++) {
      const row = layout[i];

      if (row.type === 'ROW') {
        // 通常の行の場合
        for (let j = 0; j < row.fields.length; j++) {
          const field = row.fields[j];
          // ラベル、罫線、スペースのうち、要素IDが設定済みの要素のみを抽出
          if ((field.type === 'LABEL' || field.type === 'HR' || field.type === 'SPACER') && field.elementId) {
            if (!seenIds.has(field.elementId)) {
              elements.push({
                elementId: field.elementId,
                type: field.type,
                label: field.label || field.type
              });
              seenIds.add(field.elementId);
            }
          }
        }
      } else if (row.type === 'GROUP') {
        // グループの場合は内部のレイアウトを再帰的に処理
        const groupElements = extractElementsWithId(row.layout);
        for (let k = 0; k < groupElements.length; k++) {
          const element = groupElements[k];
          if (!seenIds.has(element.elementId)) {
            elements.push(element);
            seenIds.add(element.elementId);
          }
        }
      }
    }

    return elements;
  }

  /**
   * 要素IDが設定された要素を取得
   * @param {boolean} isPrintScreen - 印刷画面かどうか
   */
  async function getElementsWithId(isPrintScreen) {
    try {
      let layout;

      if (isPrintScreen) {
        // 印刷画面では kintone.app.getFormLayout() が使用できないため REST API を使用
        const response = await kintone.api(
          kintone.api.url('/k/v1/app/form/layout.json', true),
          'GET',
          { app: kintone.app.getId() }
        );
        layout = response.layout;
      } else {
        // 通常の画面では kintone.app.getFormLayout() を使用
        layout = await kintone.app.getFormLayout();
      }

      console.log('フォームレイアウト:', layout);

      const elements = extractElementsWithId(layout);
      console.log('要素IDが設定された要素:', elements);

      return elements;
    } catch (error) {
      console.error('要素情報の取得に失敗しました', error);
      return [];
    }
  }

  /**
   * HTMLタグを除去してテキストのみを取得
   */
  function stripHtmlTags(html) {
    if (!html) return '';
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html;
    return tempDiv.textContent || tempDiv.innerText || '';
  }

  /**
   * 要素の表示状態を取得してトグルスイッチに反映
   */
  async function updateVisibilityToggle(elementId) {
    try {
      const isVisible = await kintone.app.record.isFieldVisible(elementId);
      console.log(`要素ID ${elementId} の表示状態:`, isVisible);

      const toggle = document.getElementById('visibility-toggle');
      if (toggle) {
        toggle.checked = isVisible;
      }

      const statusText = document.getElementById('visibility-status');
      if (statusText) {
        statusText.textContent = isVisible ? '表示中' : '非表示';
        statusText.className = isVisible ? 'kintone-side-panel__status kintone-side-panel__status--visible' : 'kintone-side-panel__status kintone-side-panel__status--hidden';
      }
    } catch (error) {
      console.error('表示状態の取得に失敗しました', error);

      // エラー時の表示（トグルスイッチは無効化しない）
      const toggle = document.getElementById('visibility-toggle');
      if (toggle) {
        toggle.checked = false;
      }

      const statusText = document.getElementById('visibility-status');
      if (statusText) {
        statusText.textContent = '表示状態の取得に失敗しました';
        statusText.className = 'kintone-side-panel__status kintone-side-panel__status--error';
      }
    }
  }

  /**
   * 要素の表示状態を切り替え
   */
  async function toggleVisibility(elementId, isVisible) {
    try {
      await kintone.app.record.setFieldShown(elementId, isVisible);
      console.log(`要素ID ${elementId} を${isVisible ? '表示' : '非表示'}にしました`);

      const statusText = document.getElementById('visibility-status');
      if (statusText) {
        statusText.textContent = isVisible ? '表示中' : '非表示';
        statusText.className = isVisible ? 'kintone-side-panel__status kintone-side-panel__status--visible' : 'kintone-side-panel__status kintone-side-panel__status--hidden';
      }
    } catch (error) {
      console.error('表示状態の切り替えに失敗しました', error);
      alert('エラー: ' + error.message);
    }
  }

  /**
   * 要素選択UIを作成
   */
  function createElementSelectUI(elements) {
    const container = document.createElement('div');
    container.className = 'kintone-side-panel__element-select-container';

    // ラベル
    const label = document.createElement('label');
    label.className = 'kintone-side-panel__select-label';
    label.textContent = '要素を選択:';
    label.setAttribute('for', 'element-selector');

    // プルダウン
    const select = document.createElement('select');
    select.id = 'element-selector';
    select.className = 'kintone-side-panel__select';

    // デフォルトオプション
    const defaultOption = document.createElement('option');
    defaultOption.value = '';
    defaultOption.textContent = '-- 要素を選択してください --';
    select.appendChild(defaultOption);

    // 要素オプションを追加
    for (let i = 0; i < elements.length; i++) {
      const element = elements[i];
      const option = document.createElement('option');
      option.value = element.elementId;

      // タイプを日本語で表示
      let typeLabel = element.type;
      if (element.type === 'LABEL') {
        typeLabel = 'ラベル';
      } else if (element.type === 'HR') {
        typeLabel = '罫線';
      } else if (element.type === 'SPACER') {
        typeLabel = 'スペース';
      }

      // ラベルのHTMLタグを除去してテキストのみを表示
      const labelText = element.label && element.type === 'LABEL' ? stripHtmlTags(element.label) : '';
      option.textContent = `${typeLabel} (${element.elementId})${labelText ? ' - ' + labelText : ''}`;
      option.dataset.type = element.type;
      select.appendChild(option);
    }

    // 選択イベント
    select.addEventListener('change', async function() {
      const selectedId = this.value;
      currentElementId = selectedId;

      if (selectedId) {
        console.log('選択された要素:', selectedId);

        // トグルスイッチコンテナを表示
        const toggleContainer = document.getElementById('toggle-container');
        if (toggleContainer) {
          toggleContainer.style.display = 'block';
        }

        // 表示状態を取得してトグルスイッチに反映
        await updateVisibilityToggle(selectedId);
      } else {
        // トグルスイッチコンテナを非表示
        const toggleContainer = document.getElementById('toggle-container');
        if (toggleContainer) {
          toggleContainer.style.display = 'none';
        }
      }
    });

    container.appendChild(label);
    container.appendChild(select);

    return container;
  }

  /**
   * トグルスイッチUIを作成
   */
  function createToggleSwitchUI() {
    const container = document.createElement('div');
    container.id = 'toggle-container';
    container.className = 'kintone-side-panel__toggle-container';
    container.style.display = 'none'; // 初期状態は非表示

    // ラベルとトグルスイッチのラッパー
    const toggleWrapper = document.createElement('div');
    toggleWrapper.className = 'kintone-side-panel__toggle-wrapper';

    // トグルスイッチ
    const toggleLabel = document.createElement('label');
    toggleLabel.className = 'kintone-side-panel__toggle-label';

    const toggle = document.createElement('input');
    toggle.type = 'checkbox';
    toggle.id = 'visibility-toggle';
    toggle.className = 'kintone-side-panel__toggle-input';

    const toggleSlider = document.createElement('span');
    toggleSlider.className = 'kintone-side-panel__toggle-slider';

    toggleLabel.appendChild(toggle);
    toggleLabel.appendChild(toggleSlider);

    // 表示状態テキスト
    const statusText = document.createElement('span');
    statusText.id = 'visibility-status';
    statusText.className = 'kintone-side-panel__status';
    statusText.textContent = '表示中';

    toggleWrapper.appendChild(toggleLabel);
    toggleWrapper.appendChild(statusText);

    // トグルスイッチのイベント
    toggle.addEventListener('change', function() {
      if (currentElementId) {
        toggleVisibility(currentElementId, this.checked);
      }
    });

    container.appendChild(toggleWrapper);

    return container;
  }

  /**
   * サイドパネルのHTML要素を作成
   * @param {boolean} isPrintScreen - 印刷画面かどうか
   */
  async function createSidePanelElement(isPrintScreen) {
    const panel = document.createElement('div');
    panel.id = 'kintone-side-panel';
    panel.className = 'kintone-side-panel';

    // パネルヘッダー
    const header = document.createElement('div');
    header.className = 'kintone-side-panel__header';

    const title = document.createElement('h2');
    title.className = 'kintone-side-panel__title';
    title.textContent = 'ラベル／罫線／スペースフィールドの表示切り替え';

    const closeButton = document.createElement('button');
    closeButton.className = 'kintone-side-panel__close-button';
    closeButton.textContent = '×';
    closeButton.addEventListener('click', closeSidePanel);

    header.appendChild(title);
    header.appendChild(closeButton);

    // パネルコンテンツ
    const content = document.createElement('div');
    content.className = 'kintone-side-panel__content';

    // 要素情報を取得
    const elements = await getElementsWithId(isPrintScreen);

    if (elements.length === 0) {
      // 要素がない場合のメッセージ
      const noElementsMessage = document.createElement('div');
      noElementsMessage.className = 'kintone-side-panel__no-elements';
      noElementsMessage.textContent = '要素IDの設定されたラベル・罫線・スペースフィールドがありません。';
      content.appendChild(noElementsMessage);
    } else {
      // 要素選択セクション
      const elementSection = document.createElement('div');
      elementSection.className = 'kintone-side-panel__section';

      const elementSelectUI = createElementSelectUI(elements);
      elementSection.appendChild(elementSelectUI);

      content.appendChild(elementSection);

      // トグルスイッチセクション
      const toggleSection = document.createElement('div');
      toggleSection.className = 'kintone-side-panel__section';

      const toggleUI = createToggleSwitchUI();
      toggleSection.appendChild(toggleUI);

      content.appendChild(toggleSection);

      // 説明セクション
      const descSection = document.createElement('div');
      descSection.className = 'kintone-side-panel__section';

      const descTitle = document.createElement('h3');
      descTitle.textContent = '使い方';
      descSection.appendChild(descTitle);

      const descList = document.createElement('ul');
      descList.className = 'kintone-side-panel__desc-list';

      const desc1 = document.createElement('li');
      desc1.textContent = 'プルダウンから表示を切り替えたい要素を選択します';
      descList.appendChild(desc1);

      const desc2 = document.createElement('li');
      desc2.textContent = '現在の表示状態が取得され、トグルスイッチに反映されます';
      descList.appendChild(desc2);

      const desc3 = document.createElement('li');
      desc3.textContent = 'トグルスイッチを切り替えると、要素の表示/非表示が切り替わります';
      descList.appendChild(desc3);

      descSection.appendChild(descList);
      content.appendChild(descSection);
    }

    panel.appendChild(header);
    panel.appendChild(content);

    return panel;
  }

  /**
   * サイドパネルを開く
   */
  function openSidePanel() {
    if (sidePanelElement && !isOpen) {
      sidePanelElement.classList.add('kintone-side-panel--open');
      isOpen = true;
    }
  }

  /**
   * サイドパネルを閉じる
   */
  function closeSidePanel() {
    if (sidePanelElement && isOpen) {
      sidePanelElement.classList.remove('kintone-side-panel--open');
      isOpen = false;
    }
  }

  /**
   * サイドパネルを初期化してページに追加
   * @param {boolean} isPrintScreen - 印刷画面かどうか
   */
  async function initializeSidePanel(isPrintScreen) {
    // 既存のパネルを削除
    if (sidePanelElement) {
      sidePanelElement.remove();
      sidePanelElement = null;
    }

    // 状態をリセット
    isOpen = false;
    currentElementId = null;

    // サイドパネルを作成（非同期）
    sidePanelElement = await createSidePanelElement(isPrintScreen);
    document.body.appendChild(sidePanelElement);

    // 自動的にパネルを開く
    openSidePanel();
  }

  /**
   * レコード画面（追加・編集・詳細）のイベントハンドラー
   */
  kintone.events.on([
    'app.record.create.show',
    'app.record.edit.show',
    'app.record.detail.show'
  ], async function(event) {
    await initializeSidePanel(false);
    return event;
  });

  /**
   * レコード印刷画面のイベントハンドラー
   */
  kintone.events.on('app.record.print.show', async function(event) {
    await initializeSidePanel(true);
    return event;
  });

})(kintone.$PLUGIN_ID);
