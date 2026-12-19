// ==========================================================
// learn.js：学習モード（右下の5つのボタン）を動かすプログラム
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
  // 0. 比較ページ（responsive.html）の枠の中で表示されているとき
  //    URL の最後に「?embed=1」が付いていたら、学習パネルを隠して何もしない
  // ----------------------------------------------------------
  if (new URLSearchParams(window.location.search).has('embed')) {
    document.documentElement.classList.add('learn-embed'); // learn.css でパネルを非表示にする目印
    return; // ここで終わり（以下の学習モードの機能は使わない）
  }

  // ----------------------------------------------------------
  // 1. ページの中から、使う部品を探して取ってくる
  // ----------------------------------------------------------
  const mainCss = document.getElementById('main-css');   // style.css を読み込んでいる <link>
  const bar = document.getElementById('learn-bar');      // 右下のパネル
  const tip = document.getElementById('learn-tip');      // 吹き出し
  const desc = document.getElementById('learn-desc');    // ボタンの下の説明文
  const buttons = bar.querySelectorAll('button[data-mode]'); // 5つのボタン

  // 何もONになっていないときの説明文
  const DEFAULT_DESC = desc.textContent;

  // 各ボタンをONにしたときの説明文
  const DESCRIPTIONS = {
    nocss: '① style.css を外しました。残っているのが HTML（中身・骨組み）だけの姿です。CSS が「見た目」を担当していることが分かります。',
    boxes: '② すべての要素（タグ）を点線の箱で囲みました。HTML は「箱の中に箱が入る」入れ子でできています。色は入れ子の深さです。',
    inspect: '③ 気になる場所にマウスを乗せてみてください。タグの名前と効いている CSS が吹き出しで出て、余白（margin・padding）も色分けで表示されます。',
    layout: '④ grid と flex を使っている箱に、紫の枠・列の区切り（点線）・gap（斜線）を表示しました。画面の幅を変えると、列の数や幅が変わる様子も見られます。',
    responsive: '⑤ 画面の上に、今の画面幅と、PC用のCSSが追加される境目（701px）を表示しました。ブラウザの右端をドラッグして幅を変えてみてください。'
  };

  // 5つのスイッチが今ONかOFFかを覚えておく入れ物
  const state = { nocss: false, boxes: false, inspect: false, layout: false, responsive: false };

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
        'getComputedStyle で margin・border・padding の実際の太さを測り、オレンジ・黄・緑・青の板を重ねて色分けします。',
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
    },
    layout: {
      title: '④ レイアウト表示 の仕組み',
      summary: 'display: grid / flex を使っている箱を探し、列の区切りと gap（すき間）を紫色で描いています。',
      steps: [
        'JavaScript が、ページ内のすべての要素の display を getComputedStyle で調べ、grid か flex の箱を探します。',
        'grid の箱は、grid-template-columns の「実際の幅（px）」を読み取り、1列ずつ点線の枠を描きます。',
        '列と列の間には column-gap、行と行の間には row-gap の幅だけ、紫の斜線を描きます。',
        'flex の箱は、中の要素（子ども）の位置を測って、そのすぐ後ろに gap の幅だけ斜線を描きます。'
      ],
      code:
        '// learn.js\n' +
        'const cs = getComputedStyle(el);\n' +
        'cs.display;             // \'grid\' や \'flex\'\n' +
        'cs.gridTemplateColumns; // 例：\'240px 553px\'\n' +
        'cs.columnGap;           // 例：\'40px\'',
      point: 'style.css に「1fr」と書いてあっても、ブラウザが計算した実際の幅（px）が分かります。画面の幅を変えて、列がどう変わるか見てみましょう。'
    },
    responsive: {
      title: '⑤ 画面幅メーター の仕組み',
      summary: '画面の幅を測り、メディアクエリ（@media）が今効いているかどうかを調べて表示しています。このページは「スマホファースト」で作られています。',
      steps: [
        'window.innerWidth で、今の画面の幅（px）を測ります。',
        'window.matchMedia(\'(min-width: 701px)\') で、style.css のメディアクエリと同じ条件に「今あてはまるか」を調べます。',
        'あてはまらない（700px以下）ときは、スマホ用の基本のCSSだけが効いています。あてはまると、PC用の設定が追加されます。',
        '「resize（画面の大きさが変わった）」という出来事を見張り、そのたびに表示を更新します。'
      ],
      code:
        '/* style.css：まずスマホ用（基本） */\n' +
        '.profile {\n' +
        '  grid-template-columns: 1fr;\n' +
        '}\n\n' +
        '/* 701px以上のときだけ PC用を追加 */\n' +
        '@media (min-width: 701px) {\n' +
        '  .profile {\n' +
        '    grid-template-columns: 240px 1fr;\n' +
        '  }\n' +
        '}\n\n' +
        '// learn.js：同じ条件を JavaScript で調べる\n' +
        'window.matchMedia(\'(min-width: 701px)\').matches;',
      point: 'ブラウザの右端をドラッグして幅を変えてみましょう。700px と 701px の間をまたいだ瞬間にレイアウトが切り替わります。'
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
  // 4-2. 余白とレイアウトを描くための道具
  // ----------------------------------------------------------

  // 「48px」のような文字を、計算できる数字の 48 に変える（読めないときは 0）
  function px(value) {
    return parseFloat(value) || 0;
  }

  // 上・右・下・左の4つの値をまとめて取り出す
  // 例）sides(cs, 'padding') → padding-top / -right / -bottom / -left
  //     sides(cs, 'border', '-width') → border-top-width など
  function sides(cs, prefix, suffix) {
    suffix = suffix || '';
    return {
      t: px(cs.getPropertyValue(prefix + '-top' + suffix)),
      r: px(cs.getPropertyValue(prefix + '-right' + suffix)),
      b: px(cs.getPropertyValue(prefix + '-bottom' + suffix)),
      l: px(cs.getPropertyValue(prefix + '-left' + suffix))
    };
  }

  // 透明な層の上に、指定した位置・大きさの板（div）を1枚置く
  function addPlate(parent, className, x, y, w, h) {
    const d = document.createElement('div');
    d.className = className;
    d.style.left = x + 'px';
    d.style.top = y + 'px';
    d.style.width = Math.max(0, w) + 'px';
    d.style.height = Math.max(0, h) + 'px';
    parent.appendChild(d);
    return d;
  }

  // 透明な層を作ってページに追加する
  function createLayer(id) {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'learn-ui';
    document.body.appendChild(d);
    return d;
  }

  // gap の値（'16px' や 'normal'）を数字にする（normal は 0）
  function gapPx(value) {
    return value === 'normal' ? 0 : px(value);
  }

  // grid の列や行の幅の一覧（'240px 553.6px'）を数字の配列 [240, 553.6] にする
  function parseTracks(value) {
    return value.split(/\s+/).filter(function (s) {
      return /px$/.test(s);
    }).map(px);
  }

  // grid / flex の箱かどうかと、そのレイアウトのまとめを文字で返す（どちらでもなければ null）
  function layoutSummary(cs) {
    const d = cs.display;
    if (d === 'grid' || d === 'inline-grid') {
      const cols = parseTracks(cs.gridTemplateColumns).map(function (w) { return Math.round(w) + 'px'; });
      const cg = Math.round(gapPx(cs.columnGap));
      const rg = Math.round(gapPx(cs.rowGap));
      const gapText = (cg === rg) ? 'gap ' + cg + 'px' : 'gap 縦' + rg + ' 横' + cg + 'px';
      return 'grid ｜ ' + cols.length + '列（' + cols.join(' + ') + '）｜ ' + gapText;
    }
    if (d === 'flex' || d === 'inline-flex') {
      const isRow = cs.flexDirection.indexOf('row') === 0;
      const g = Math.round(gapPx(isRow ? cs.columnGap : cs.rowGap));
      return 'flex ｜ ' + (isRow ? '横並び' : '縦並び') + ' ｜ ' + (g > 0 ? 'gap ' + g + 'px' : 'gap なし');
    }
    return null;
  }


  // ----------------------------------------------------------
  // 4-3. ③ の強化：マウスを乗せた箱の余白を色分けする（ボックスモデル）
  //   オレンジ＝margin（外側の余白） 黄＝border（枠線）
  //   緑＝padding（内側の余白）      青＝content（中身）
  // ----------------------------------------------------------
  const boxLayer = createLayer('learn-boxmodel');

  function drawBoxModel(el) {
    boxLayer.innerHTML = ''; // 前の表示を消す
    if (!el) return;

    const cs = window.getComputedStyle(el);
    const r = el.getBoundingClientRect(); // border の外側までの四角
    const x = r.left + window.scrollX;
    const y = r.top + window.scrollY;
    const m = sides(cs, 'margin');
    const b = sides(cs, 'border', '-width');
    const p = sides(cs, 'padding');
    // マイナスの margin は描けないので 0 として扱う
    const mt = Math.max(0, m.t), mr = Math.max(0, m.r), mb = Math.max(0, m.b), ml = Math.max(0, m.l);

    // 板の「枠線の太さ」を余白の大きさにすると、ドーナツ型にその部分だけ塗れる
    function band(cls, bx, by, bw, bh, t, rr, bb, l) {
      const d = addPlate(boxLayer, 'learn-bm ' + cls, bx, by, bw, bh);
      d.style.borderWidth = t + 'px ' + rr + 'px ' + bb + 'px ' + l + 'px';
    }

    // 外側から順に：margin → border → padding → 中身
    band('learn-bm--margin', x - ml, y - mt, r.width + ml + mr, r.height + mt + mb, mt, mr, mb, ml);
    band('learn-bm--border', x, y, r.width, r.height, b.t, b.r, b.b, b.l);
    band('learn-bm--padding', x + b.l, y + b.t, r.width - b.l - b.r, r.height - b.t - b.b, p.t, p.r, p.b, p.l);
    addPlate(boxLayer, 'learn-bm learn-bm--content',
      x + b.l + p.l, y + b.t + p.t,
      r.width - b.l - b.r - p.l - p.r, r.height - b.t - b.b - p.t - p.b);
  }

  // 吹き出しに入れる「余白の数値」のHTML
  function buildBoxModelHtml(el) {
    const cs = window.getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const m = sides(cs, 'margin');
    const b = sides(cs, 'border', '-width');
    const p = sides(cs, 'padding');

    // 4方向が同じなら「48px」、違えば「上48 右40 下48 左40px」と書く
    function fmt(s) {
      const v = [s.t, s.r, s.b, s.l].map(Math.round);
      if (v[0] === v[1] && v[1] === v[2] && v[2] === v[3]) return v[0] + 'px';
      return '上' + v[0] + ' 右' + v[1] + ' 下' + v[2] + ' 左' + v[3] + 'px';
    }
    const cw = Math.round(r.width - b.l - b.r - p.l - p.r);
    const ch = Math.round(r.height - b.t - b.b - p.t - p.b);

    let html = '<div class="tip__head">📏 余白（ボックスモデル）</div>';
    html += '<div class="tip__box">';
    html += '<div><span class="tip__sw tip__sw--margin"></span>margin　' + fmt(m) + '</div>';
    html += '<div><span class="tip__sw tip__sw--border"></span>border　' + fmt(b) + '</div>';
    html += '<div><span class="tip__sw tip__sw--padding"></span>padding ' + fmt(p) + '</div>';
    html += '<div><span class="tip__sw tip__sw--content"></span>中身　　横' + cw + ' × 縦' + ch + 'px</div>';
    html += '</div>';

    // grid / flex の箱なら、レイアウトの情報も足す
    const summary = layoutSummary(cs);
    if (summary) {
      html += '<div class="tip__head">📐 レイアウト</div>';
      html += '<div class="tip__box">' + escapeHtml(summary) + '</div>';
    }
    return html;
  }


  // ----------------------------------------------------------
  // 4-4. ④ レイアウト表示：grid / flex の列と gap を描く
  // ----------------------------------------------------------
  const layoutLayer = createLayer('learn-layout');

  function drawLayout() {
    layoutLayer.innerHTML = ''; // いったん全部消す
    if (!state.layout) return;  // ④がOFFなら何もしない

    const sx = window.scrollX;
    const sy = window.scrollY;

    getTargets().forEach(function (el) {
      const cs = window.getComputedStyle(el);
      const summary = layoutSummary(cs);
      if (!summary) return; // grid でも flex でもない箱は飛ばす

      const r = el.getBoundingClientRect();
      if (r.width < 1 || r.height < 1) return; // 見えていない箱は飛ばす

      // 箱の「中身の領域」（border と padding の内側）を計算
      const b = sides(cs, 'border', '-width');
      const p = sides(cs, 'padding');
      const box = {
        x: r.left + sx + b.l + p.l,
        y: r.top + sy + b.t + p.t,
        w: r.width - b.l - b.r - p.l - p.r,
        h: r.height - b.t - b.b - p.t - p.b
      };

      // 箱全体を紫の枠で囲む
      addPlate(layoutLayer, 'learn-ly-frame', r.left + sx, r.top + sy, r.width, r.height);

      const d = cs.display;
      if (d === 'grid' || d === 'inline-grid') {
        drawGrid(cs, box);
      } else {
        drawFlex(el, cs, box);
      }

      // 右上に「grid ｜ 2列（240px + 553px）｜ gap 40px」のような名札を付ける
      const badge = addPlate(layoutLayer, 'learn-ly-badge', 0, r.top + sy, 0, 0);
      badge.style.width = 'auto';
      badge.style.height = 'auto';
      badge.textContent = summary;
      badge.style.left = Math.max(0, r.right + sx - badge.offsetWidth) + 'px';
    });
  }

  // grid の箱：1列ずつ点線の枠を描き、列と列・行と行の間に gap の斜線を描く
  function drawGrid(cs, box) {
    const cols = parseTracks(cs.gridTemplateColumns);
    const rows = parseTracks(cs.gridTemplateRows);
    const cg = gapPx(cs.columnGap);
    const rg = gapPx(cs.rowGap);

    // 列（たての区切り）
    let x = box.x;
    cols.forEach(function (w, i) {
      const track = addPlate(layoutLayer, 'learn-ly-track', x, box.y, w, box.h);
      const label = document.createElement('span');
      label.className = 'learn-ly-tracklabel';
      label.textContent = (i + 1) + '列目 ' + Math.round(w) + 'px';
      track.appendChild(label);
      x += w;
      // 最後の列の後ろには gap は無い
      if (i < cols.length - 1 && cg > 0) {
        addPlate(layoutLayer, 'learn-ly-gap', x, box.y, cg, box.h);
        x += cg;
      }
    });

    // 行と行の間の gap（よこの斜線）
    let y = box.y;
    rows.forEach(function (h, i) {
      y += h;
      if (i < rows.length - 1 && rg > 0) {
        addPlate(layoutLayer, 'learn-ly-gap', box.x, y, box.w, rg);
        y += rg;
      }
    });
  }

  // flex の箱：子どもの要素のすぐ後ろに、gap の幅だけ斜線を描く
  function drawFlex(el, cs, box) {
    const isRow = cs.flexDirection.indexOf('row') === 0;      // 横並びかどうか
    const gap = gapPx(isRow ? cs.columnGap : cs.rowGap);
    if (gap <= 0) return; // gap を使っていなければ描くものは無い

    const sx = window.scrollX;
    const sy = window.scrollY;

    // 並んでいる子ども（absolute で浮いているものは並びに入らないので除く）
    const kids = Array.from(el.children).filter(function (c) {
      const s = window.getComputedStyle(c);
      return s.position !== 'absolute' && s.position !== 'fixed' && s.display !== 'none';
    });

    // 最後の子どもの後ろには gap は無いので、最後以外について描く
    kids.slice(0, -1).forEach(function (c) {
      const cr = c.getBoundingClientRect();
      const m = sides(window.getComputedStyle(c), 'margin');
      if (isRow) {
        const gx = cr.right + sx + m.r; // 子どもの margin の外側から gap が始まる
        if (gx + gap > box.x + box.w + 1) return; // 行の折り返し地点なら描かない
        addPlate(layoutLayer, 'learn-ly-gap', gx, cr.top + sy - m.t, gap, cr.height + m.t + m.b);
      } else {
        const gy = cr.bottom + sy + m.b;
        if (gy + gap > box.y + box.h + 1) return;
        addPlate(layoutLayer, 'learn-ly-gap', cr.left + sx - m.l, gy, cr.width + m.l + m.r, gap);
      }
    });
  }


  // ----------------------------------------------------------
  // 4-5. ⑤ 画面幅メーター：今の画面幅と、メディアクエリの状態を表示する
  // ----------------------------------------------------------
  // ★ style.css は「スマホファースト」：スマホ用が基本で、701px以上のときだけ PC用を追加
  const PC_MIN = 701;       // style.css の @media (min-width: 701px) と同じ数字（＝境目）
  const METER_MAX = 1600;   // 定規の右端を何pxにするか
  // style.css のメディアクエリと同じ条件を JavaScript で用意する
  const pcQuery = window.matchMedia('(min-width: ' + PC_MIN + 'px)');

  // 定規の上に印を付ける代表的な画面幅
  const DEVICE_TICKS = [
    { w: 375, name: '📱スマホ' },
    { w: 768, name: 'タブレット' },
    { w: 1280, name: '💻PC' }
  ];

  // 定規の左端からの位置（%）に変換する
  function meterPercent(w) {
    return Math.min(100, (w / METER_MAX) * 100);
  }

  // メーター本体を作ってページに追加（最初は hidden で隠しておく）
  const meter = document.createElement('div');
  meter.id = 'learn-meter';
  meter.className = 'learn-ui';
  meter.hidden = true;
  meter.innerHTML =
    '<div class="meter__top">' +
      '<span class="meter__width">今の画面幅：<b data-meter="width"></b> px</span>' +
      '<span class="meter__mode" data-meter="mode"></span>' +
    '</div>' +
    '<div class="meter__ruler">' +
      '<div class="meter__fill" data-meter="fill"></div>' +
      '<div class="meter__bp" style="left:' + meterPercent(PC_MIN) + '%"><span>' + PC_MIN + 'px〜 PC用を追加</span></div>' +
      DEVICE_TICKS.map(function (t) {
        return '<div class="meter__tick" style="left:' + meterPercent(t.w) + '%">' + t.w + '<br>' + t.name + '</div>';
      }).join('') +
      '<div class="meter__now" data-meter="now"></div>' +
    '</div>' +
    '<ul class="meter__list" data-meter="list"></ul>';
  document.body.appendChild(meter);

  // メーターの中の部品を名前で取り出す
  function meterPart(name) {
    return meter.querySelector('[data-meter="' + name + '"]');
  }

  // 境目をまたいだときに出す、お知らせ（数秒で消える）
  const toast = document.createElement('div');
  toast.id = 'learn-toast';
  toast.className = 'learn-ui';
  document.body.appendChild(toast);
  let toastTimer = null;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-show');
    clearTimeout(toastTimer); // 前のタイマーが残っていたら取り消す
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2800); // 2.8秒後に消す
  }

  // 「今効いている設定」の一覧を作る
  function buildMeterList(w) {
    const items = [];
    const isPc = pcQuery.matches;

    // (1) メディアクエリ（スマホファーストなので min-width）
    items.push('@media (min-width: ' + PC_MIN + 'px) → <b>' +
      (isPc ? 'あてはまる ✅（スマホ用の基本 ＋ PC用の追加分が効いている）'
            : 'あてはまらない ⬜（スマホ用の基本のCSSだけが効いている）') + '</b>');

    if (state.nocss) {
      items.push('<b>※ 今は「① CSSをオフ」中なので、下の数値は変化しません</b>');
    }

    // (2) タイトルの文字の大きさ：clamp(3.5rem, 13vw, 9rem)
    const title = document.querySelector('.hero__title');
    if (title) {
      const rem = px(window.getComputedStyle(document.documentElement).fontSize); // 1rem が何pxか
      const min = 3.5 * rem;
      const max = 9 * rem;
      const ideal = 0.13 * w; // 13vw ＝ 画面幅の13%
      let how = '13vw で変化中';
      if (ideal < min) how = '最小値 3.5rem で止まっている';
      if (ideal > max) how = '最大値 9rem で止まっている';
      const actual = Math.round(px(window.getComputedStyle(title).fontSize));
      items.push('タイトル文字 clamp(3.5rem, 13vw, 9rem) → <b>' + actual + 'px</b>（' + how + '）');
    }

    // (3) 趣味カードの列の数：repeat(auto-fit, minmax(150px, 1fr))
    const cards = document.querySelector('.cards');
    if (cards) {
      const n = parseTracks(window.getComputedStyle(cards).gridTemplateColumns).length;
      items.push('趣味カード auto-fit → <b>' + (n > 0 ? n + '列' : 'grid なし') + '</b>');
    }

    // (4) プロフィール：基本は1列、701px以上で2列
    const profile = document.querySelector('.profile');
    if (profile) {
      const n = parseTracks(window.getComputedStyle(profile).gridTemplateColumns).length;
      items.push('プロフィール → <b>' + (n >= 2 ? '2列（写真｜データ を横並び）' : n === 1 ? '1列（縦並び）' : 'grid なし') + '</b>');
    }

    // (5) 本文の幅：max-width: 960px
    const container = document.querySelector('.container');
    if (container) {
      items.push('本文の幅 max-width: 960px → <b>' + Math.round(container.getBoundingClientRect().width) + 'px</b>');
    }

    return items.map(function (s) { return '<li>' + s + '</li>'; }).join('');
  }

  // メーターの表示を、今の画面幅に合わせて更新する
  function updateMeter() {
    if (!state.responsive) return; // ⑤がOFFなら何もしない

    const w = window.innerWidth;     // 今の画面の幅
    const isSp = !pcQuery.matches;   // 701px以上でない（＝700px以下）かどうか
    const pct = meterPercent(w);

    meterPart('width').textContent = w;
    const mode = meterPart('mode');
    mode.textContent = isSp ? '📱 スマホ用レイアウト' : '💻 PC用レイアウト';
    mode.className = 'meter__mode ' + (isSp ? 'is-sp' : 'is-pc');

    const fill = meterPart('fill');
    fill.style.width = pct + '%';
    fill.className = 'meter__fill ' + (isSp ? 'is-sp' : 'is-pc');
    meterPart('now').style.left = pct + '%';

    meterPart('list').innerHTML = buildMeterList(w);
  }

  // 700px / 701px の境目をまたいだ瞬間に、お知らせを出す
  pcQuery.addEventListener('change', function (event) {
    if (!state.responsive) return;
    showToast(event.matches
      ? '💻 ' + PC_MIN + 'px 以上になりました → @media の中の PC用CSSが追加されました'
      : '📱 ' + (PC_MIN - 1) + 'px 以下になりました → スマホ用の基本のCSSだけになりました');
  });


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

    // (2-2) 余白（margin・border・padding）の数値と、grid / flex の情報
    html += buildBoxModelHtml(el);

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

  let currentEl = null;           // 今マウスが乗っている要素
  let lastMouse = { x: 0, y: 0 }; // 最後にマウスがあった位置

  // 青い囲み・余白の色分け・吹き出しを消す
  function hideTip() {
    if (currentEl) currentEl.classList.remove('learn-hover');
    currentEl = null;
    drawBoxModel(null);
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
    drawBoxModel(null); // 余白の色分けも消す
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
    if (currentEl) currentEl.classList.remove('learn-hover');
    currentEl = el;
    el.classList.add('learn-hover');
    drawBoxModel(el); // 余白を色分けして重ねる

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
    if (mode === 'layout') {
      // 実際に線を描くのは、下の drawLayout()
      document.body.classList.toggle('learn-layout', on);
    }
    if (mode === 'responsive') {
      // メーターを出したり隠したりする（中身の更新は下の updateMeter()）
      meter.hidden = !on;
    }

    // ボタンの見た目（青く光るかどうか）を今の状態に合わせる
    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', String(state[b.dataset.mode]));
    });

    // 説明文を切り替える
    desc.textContent = on ? DESCRIPTIONS[mode] : DEFAULT_DESC;

    // CSSのON/OFFでレイアウトが変わるので、少し待ってからラベルと線を描き直す
    requestAnimationFrame(redrawAll);
  }

  // ②のラベル・④の線・⑤のメーターを、今の画面に合わせて描き直す
  function redrawAll() {
    drawLabels();
    drawLayout();
    updateMeter();
  }

  // 5つのボタンそれぞれに「押されたら setMode する」という命令を付ける
  buttons.forEach(function (button) {
    button.addEventListener('click', function () {
      const mode = button.dataset.mode;
      setMode(mode, !state[mode]); // 今と逆の状態にする（ON⇔OFF）
      // まだボタンの上にマウスがあるので、解説の「今の状態」を新しい内容で出し直す
      showButtonTip(button);
    });
  });

  // 画面の大きさが変わったり、ページの読み込みが終わったりしたら描き直す
  window.addEventListener('resize', redrawAll);
  window.addEventListener('load', redrawAll);
})();
