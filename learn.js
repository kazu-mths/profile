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

  // ボタンにマウスを乗せたときに出す「仕組みの解説」
  //   summary：ひとことで言うと
  //   steps  ：手順（上から順番に起きること）
  //   code   ：実際に使っているコード
  //   point  ：ワンポイント
  const BUTTON_GUIDES = {
    nocss: {
      title: '① CSSをオフ の仕組み',
      summary: 'style.css を読み込んでいる <link> を「無効」に切り替えています。',
      steps: [
        'index.html の <head> で、style.css を id="main-css" という名札付きで読み込んでいます。',
        'ボタンを押すと、JavaScript がその <link> を無効（disabled）にします。',
        'style.css が丸ごと効かなくなり、HTML だけの姿になります。learn.css は別の <link> なので残ります。'
      ],
      code:
        '<!-- index.html -->\n' +
        '<link rel="stylesheet" href="style.css" id="main-css">\n\n' +
        '// learn.js\n' +
        'mainCss.disabled = true;  // 戻すときは false',
      point: 'HTML（中身）と CSS（見た目）が別のファイルに分かれているから、見た目だけを外せます。'
    },
    boxes: {
      title: '② 箱を表示 の仕組み',
      summary: '<body> に class を1つ付けるだけで、learn.css の「点線を引く設定」が効き始めます。',
      steps: [
        'ページを開いたとき、JavaScript が各要素に「入れ子の深さ」を data-learn-depth="0〜5" として書き込んでいます。',
        'ボタンを押すと、<body> に class="learn-boxes" が付きます。',
        'learn.css の「body.learn-boxes の中の要素に outline（点線）を引く」設定が効き、深さごとに色が変わります。',
        'タグ名のラベルは、JavaScript が各要素の位置を測って（getBoundingClientRect）、その左上に置いています。'
      ],
      code:
        '// learn.js\n' +
        'document.body.classList.toggle(\'learn-boxes\', on);\n\n' +
        '/* learn.css */\n' +
        'body.learn-boxes [data-learn-depth] {\n' +
        '  outline: 2px dashed;\n' +
        '}\n' +
        'body.learn-boxes [data-learn-depth="0"] {\n' +
        '  outline-color: #ff4d6d;\n' +
        '}',
      point: 'outline は border と違って箱の大きさを変えないので、線を引いてもレイアウトがずれません。'
    },
    inspect: {
      title: '③ マウスで解説 の仕組み',
      summary: 'マウスが乗った要素を JavaScript が調べて、その情報を吹き出しに表示しています。',
      steps: [
        '「mouseover（マウスが要素に乗った）」という出来事を、JavaScript が見張っています。',
        '乗った要素に class="learn-hover" を付け、learn.css の設定で青い枠を表示します。',
        'HTML に書いておいた data-learn="…" の文章を読み出して、💡の解説として表示します。',
        'style.css のルールを1つずつ調べ、el.matches(セレクタ) で「この要素に当てはまるか」を確かめて表示します。'
      ],
      code:
        '<!-- index.html：解説文はHTMLに書いておく -->\n' +
        '<h1 data-learn="ここに解説を書く">MOCCHI</h1>\n\n' +
        '// learn.js\n' +
        'document.addEventListener(\'mouseover\', function (event) {\n' +
        '  const el = event.target;     // マウスの下の要素\n' +
        '  el.dataset.learn;            // data-learn の文章\n' +
        '  el.matches(\'.hero__title\');  // セレクタが当てはまる?\n' +
        '});',
      point: '自分で data-learn="…" を書き足せば、好きな場所に解説を増やせます。'
    }
  };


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

  let currentEl = null;     // 今マウスが乗っている要素
  let currentButton = null; // 今マウスが乗っている学習ボタン（乗っていなければ null）
  let lastMouse = { x: 0, y: 0 }; // 最後にマウスがあった位置

  // 青い囲みと吹き出しを消す
  function hideTip() {
    if (currentEl) currentEl.classList.remove('learn-hover');
    currentEl = null;
    currentButton = null;
    tip.hidden = true;
  }

  // 学習ボタン用の吹き出しのHTMLを組み立てる
  function buildButtonTip(mode) {
    const g = BUTTON_GUIDES[mode];
    let html = '';
    html += '<div class="tip__tag">' + escapeHtml(g.title) + '</div>';
    // 今ONかOFFかを表示
    html += '<div class="tip__state">今の状態：' + (state[mode] ? 'ON 🔵' : 'OFF ⚪') + '（クリックで切り替え）</div>';
    html += '<div class="tip__note">💡 ' + escapeHtml(g.summary) + '</div>';
    // 手順を番号付きリスト（<ol>）で並べる
    html += '<div class="tip__head">🔧 何が起きている？</div>';
    html += '<ol class="tip__steps">' + g.steps.map(function (s) {
      return '<li>' + escapeHtml(s) + '</li>';
    }).join('') + '</ol>';
    html += '<div class="tip__head">📝 使っているコード</div>';
    html += '<pre class="tip__code">' + escapeHtml(g.code) + '</pre>';
    html += '<div class="tip__small">👉 ' + escapeHtml(g.point) + '</div>';
    return html;
  }

  // 学習ボタンの解説を、マウスの近くに表示する
  function showButtonTip(button) {
    if (currentEl) currentEl.classList.remove('learn-hover'); // ページ側の青い枠は消す
    currentEl = null;
    currentButton = button;
    tip.innerHTML = buildButtonTip(button.dataset.mode);
    tip.hidden = false;
    positionTip(lastMouse.x, lastMouse.y);
  }

  // マウスが新しい要素の上に乗ったとき
  document.addEventListener('mouseover', function (event) {
    lastMouse = { x: event.clientX, y: event.clientY };
    const el = event.target;

    // (A) 学習ボタンの上なら、③がOFFでも「ボタンの仕組み」の解説を出す
    const button = el.closest('#learn-bar button[data-mode]');
    if (button) {
      showButtonTip(button);
      return;
    }

    // (B) それ以外の場所で、③がOFFなら吹き出しを消して終わり
    if (!state.inspect) {
      if (!tip.hidden) hideTip();
      return;
    }

    // 学習パネルの上や、ページの外側では吹き出しを出さない
    if (isLearnUI(el) || el === document.body || el === document.documentElement) {
      hideTip();
      return;
    }
    currentButton = null;

    if (currentEl) currentEl.classList.remove('learn-hover');
    currentEl = el;
    el.classList.add('learn-hover');

    tip.innerHTML = buildTip(el);
    tip.hidden = false;
    positionTip(event.clientX, event.clientY);
  });

  // マウスが動いたら、吹き出しもついていく
  document.addEventListener('mousemove', function (event) {
    lastMouse = { x: event.clientX, y: event.clientY };
    if (tip.hidden) return;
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
      // まだボタンの上にマウスがあるので、解説の「今の状態」を新しい内容で出し直す
      showButtonTip(button);
    });
  });

  // 画面の大きさが変わったり、ページの読み込みが終わったりしたらラベルを描き直す
  window.addEventListener('resize', drawLabels);
  window.addEventListener('load', drawLabels);
})();
