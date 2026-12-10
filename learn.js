// ==========================================================
// learn.js：学習モード（右下の3つのボタン）を動かすプログラム
//
// ※ このファイルは JavaScript（ページに「動き」を付ける言語）です。
//   自己紹介ページのデザインには関係なく、
//   「HTMLとCSSがどう効いているか」を見えるようにするためだけに使います。
//   HTML/CSSの勉強中は、中身を細かく理解しなくても大丈夫です。
// ==========================================================

// (function () { ... })(); で全体を包むと、
// このファイルの中の名前が、ほかのプログラムとぶつからなくなります
(function () {
  'use strict'; // うっかりミスをエラーとして教えてくれるモード

  // ----------------------------------------------------------
  // 1. ページの中から、使う部品を探して取ってくる
  // ----------------------------------------------------------
  const mainCss = document.getElementById('main-css');   // style.css を読み込んでいる <link>
  const bar = document.getElementById('learn-bar');      // 右下のパネル
  const tip = document.getElementById('learn-tip');      // 吹き出し
  const desc = document.getElementById('learn-desc');    // ボタンの下の説明文
  const buttons = bar.querySelectorAll('button[data-mode]'); // 3つのボタン

  // 何もONになっていないときの説明文
  const DEFAULT_DESC = desc.textContent;

  // 各ボタンをONにしたときの説明文
  const DESCRIPTIONS = {
    nocss: '① style.css を外しました。残っているのが HTML（中身・骨組み）だけの姿です。CSS が「見た目」を担当していることが分かります。',
    boxes: '② すべての要素（タグ）を点線の箱で囲みました。HTML は「箱の中に箱が入る」入れ子でできています。色は入れ子の深さです。',
    inspect: '③ 気になる場所にマウスを乗せてみてください。タグの名前と、そこに効いている CSS が吹き出しで出ます。'
  };

  // 3つのスイッチが今ONかOFFかを覚えておく入れ物
  const state = { nocss: false, boxes: false, inspect: false };


  // ----------------------------------------------------------
  // 2. ちょっとした便利な関数（道具）
  // ----------------------------------------------------------

  // 学習用の部品（右下のパネルなど）かどうかを調べる
  function isLearnUI(el) {
    return el.closest('.learn-ui') !== null;
  }

  // 学習の対象にする要素（自己紹介ページ側の要素）を全部集める
  function getTargets() {
    return Array.from(document.body.querySelectorAll('*')).filter(function (el) {
      return !isLearnUI(el) && el.tagName !== 'SCRIPT' && el.tagName !== 'BR';
    });
  }

  // 「学習モードが自分で付けた class（learn-〇〇）」を除いた class の一覧
  function pageClasses(el) {
    return Array.from(el.classList).filter(function (c) {
      return c.indexOf('learn-') !== 0;
    });
  }

  // 文字の中の < > & などを、画面にそのまま表示できる形に変える（表示崩れ防止）
  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }


  // ----------------------------------------------------------
  // 3. 各要素に「入れ子の深さ」を書き込んでおく（② の色分けに使う）
  // ----------------------------------------------------------
  getTargets().forEach(function (el) {
    let depth = 0;
    let parent = el.parentElement;
    // body にたどり着くまで、親をさかのぼって数える
    while (parent && parent !== document.body) {
      depth++;
      parent = parent.parentElement;
    }
    // 色は6色なので、6段目より深いときは最初の色に戻す
    el.dataset.learnDepth = String(depth % 6);
  });


  // ----------------------------------------------------------
  // 4. ② 箱を表示：タグ名のラベルを描く
  // ----------------------------------------------------------

  // ラベルを並べるための透明な層を作って、ページに追加
  const layer = document.createElement('div');
  layer.id = 'learn-labels';
  layer.className = 'learn-ui';
  document.body.appendChild(layer);

  // ラベルを全部描き直す
  function drawLabels() {
    layer.innerHTML = ''; // いったん全部消す
    if (!state.boxes) return; // ②がOFFなら何もしない

    getTargets().forEach(function (el) {
      const rect = el.getBoundingClientRect(); // 要素の位置と大きさ
      if (rect.width < 10 || rect.height < 10) return; // 小さすぎる箱はラベルを省略

      // ラベルの文字：例）<section> .file
      const classes = pageClasses(el);
      let text = '<' + el.tagName.toLowerCase() + '>';
      if (classes.length > 0) text += ' .' + classes[0];

      const label = document.createElement('span');
      label.className = 'learn-label';
      label.dataset.depth = el.dataset.learnDepth;
      label.textContent = text;
      // ページの左上からの位置に置く（スクロールした分も足す）
      label.style.left = Math.max(0, rect.left + window.scrollX) + 'px';
      label.style.top = Math.max(0, rect.top + window.scrollY) + 'px';
      layer.appendChild(label);
    });
  }


  // ----------------------------------------------------------
  // 5. ③ マウスで解説：吹き出しの中身を作る
  // ----------------------------------------------------------

  // style.css の中から「この要素に当てはまるルール」を探す
  // ※ ファイルを直接ダブルクリックで開いた場合、ブラウザの安全のしくみで
  //   CSSの中身が読めないことがあります。そのときは null を返します。
  function findMatchedRules(el) {
    const sheet = mainCss.sheet;
    if (!sheet) return null;

    let rules;
    try {
      rules = sheet.cssRules;
    } catch (e) {
      return null; // 読めなかった
    }

    const result = [];

    // ルールを1つずつ調べる関数
    function check(ruleList) {
      Array.from(ruleList).forEach(function (rule) {
        // @media（メディアクエリ）の中は、今の画面幅で効いているときだけ調べる
        if (rule.media && rule.cssRules) {
          if (window.matchMedia(rule.media.mediaText).matches) check(rule.cssRules);
          return;
        }
        if (!rule.selectorText) return;           // @keyframes などは飛ばす
        if (rule.selectorText.trim().indexOf('*') === 0) return; // 全要素向けの共通設定は省略
        try {
          if (el.matches(rule.selectorText)) result.push(rule);
        } catch (e) {
          // 調べられないセレクタは飛ばす
        }
      });
    }

    check(rules);
    return result;
  }

  // 1つのルールを「セレクタ { プロパティ: 値; }」の見やすい形の文字にする
  function formatRule(rule) {
    const lines = rule.style.cssText
      .split(';')
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s !== ''; })
      .map(function (s) { return '  ' + s + ';'; });
    return rule.selectorText + ' {\n' + lines.join('\n') + '\n}';
  }

  // CSSの中身が読めないとき用：ブラウザが計算した「最終的な見た目の値」を表示する
  function formatComputed(el) {
    const cs = window.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const names = ['display', 'position', 'color', 'background-color', 'font-size', 'margin', 'padding', 'border'];
    const lines = names.map(function (n) {
      return '  ' + n + ': ' + cs.getPropertyValue(n) + ';';
    });
    lines.unshift('  /* 大きさ: 横 ' + Math.round(rect.width) + 'px × 縦 ' + Math.round(rect.height) + 'px */');
    return lines.join('\n');
  }

  // 吹き出しのHTMLを組み立てる
  function buildTip(el) {
    let html = '';

    // (1) タグ名と class：例）<h1 class="hero__title">
    const classes = pageClasses(el);
    let tagText = '<' + el.tagName.toLowerCase();
    if (el.id) tagText += ' id="' + el.id + '"';
    if (classes.length > 0) tagText += ' class="' + classes.join(' ') + '"';
    tagText += '>';
    html += '<div class="tip__tag">' + escapeHtml(tagText) + '</div>';

    // (2) HTMLに書いた data-learn="…" の、かんたん解説
    if (el.dataset.learn) {
      html += '<div class="tip__note">💡 ' + escapeHtml(el.dataset.learn) + '</div>';
    }

    // (3) 効いているCSS
    if (state.nocss) {
      html += '<div class="tip__head">🎨 効いているCSS</div>';
      html += '<div class="tip__small">今は「① CSSをオフ」中なので、style.css は効いていません。</div>';
      return html;
    }

    const rules = findMatchedRules(el);
    if (rules === null) {
      // CSSの中身が読めなかった場合
      html += '<div class="tip__head">🎨 ブラウザが計算した最終的な見た目</div>';
      html += '<pre class="tip__code">' + escapeHtml(formatComputed(el)) + '</pre>';
      html += '<div class="tip__small">※ ファイルを直接開いているため、style.css のどの行が効いているかまでは表示できません。VS Code の拡張機能「Live Server」で開くと表示されます。</div>';
    } else if (rules.length === 0) {
      html += '<div class="tip__head">🎨 効いているCSS</div>';
      html += '<div class="tip__small">この要素専用のCSSはありません（親の箱の設定を受け継いでいます）。</div>';
    } else {
      html += '<div class="tip__head">🎨 効いているCSS（style.css より）</div>';
      // 多すぎると読みにくいので、最後の4つまで（後に書いたものほど優先されます）
      const shown = rules.slice(-4).map(formatRule).join('\n\n');
      html += '<pre class="tip__code">' + escapeHtml(shown) + '</pre>';
    }
    return html;
  }

  // 吹き出しをマウスの近くに置く（画面からはみ出さないように調整）
  function positionTip(mouseX, mouseY) {
    const margin = 16;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let x = mouseX + margin;
    let y = mouseY + margin;
    if (x + w > window.innerWidth - 8) x = mouseX - w - margin; // 右にはみ出すなら左側へ
    if (y + h > window.innerHeight - 8) y = mouseY - h - margin; // 下にはみ出すなら上側へ
    tip.style.left = Math.max(8, x) + 'px';
    tip.style.top = Math.max(8, y) + 'px';
  }

  let currentEl = null; // 今マウスが乗っている要素

  // 青い囲みと吹き出しを消す
  function hideTip() {
    if (currentEl) currentEl.classList.remove('learn-hover');
    currentEl = null;
    tip.hidden = true;
  }

  // マウスが新しい要素の上に乗ったとき
  document.addEventListener('mouseover', function (event) {
    if (!state.inspect) return;
    const el = event.target;

    // 学習パネルの上や、ページの外側では吹き出しを出さない
    if (isLearnUI(el) || el === document.body || el === document.documentElement) {
      hideTip();
      return;
    }

    if (currentEl) currentEl.classList.remove('learn-hover');
    currentEl = el;
    el.classList.add('learn-hover');

    tip.innerHTML = buildTip(el);
    tip.hidden = false;
    positionTip(event.clientX, event.clientY);
  });

  // マウスが動いたら、吹き出しもついていく
  document.addEventListener('mousemove', function (event) {
    if (!state.inspect || tip.hidden) return;
    positionTip(event.clientX, event.clientY);
  });


  // ----------------------------------------------------------
  // 6. ボタンを押したときの処理
  // ----------------------------------------------------------
  function setMode(mode, on) {
    state[mode] = on;

    if (mode === 'nocss') {
      // <link> を無効にすると、style.css が丸ごと効かなくなる
      mainCss.disabled = on;
    }
    if (mode === 'boxes') {
      // body に class を付け外しすると、learn.css の点線の設定がON/OFFされる
      document.body.classList.toggle('learn-boxes', on);
    }
    if (mode === 'inspect') {
      document.body.classList.toggle('learn-inspect', on);
      if (!on) hideTip();
    }

    // ボタンの見た目（青く光るかどうか）を今の状態に合わせる
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(state[b.dataset.mode]));
    });

    // 説明文を切り替える
    desc.textContent = on ? DESCRIPTIONS[mode] : DEFAULT_DESC;

    // CSSのON/OFFでレイアウトが変わるので、少し待ってからラベルを描き直す
    requestAnimationFrame(drawLabels);
  }

  // 3つのボタンそれぞれに「押されたら setMode する」という命令を付ける
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      const mode = button.dataset.mode;
      setMode(mode, !state[mode]); // 今と逆の状態にする（ON⇔OFF）
    });
  });

  // 画面の大きさが変わったり、ページの読み込みが終わったりしたらラベルを描き直す
  window.addEventListener('resize', drawLabels);
  window.addEventListener('load', drawLabels);
})();
