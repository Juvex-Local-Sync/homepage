"use strict";

/* ========================================
   Juvex Local Sync / juvex.js
   HTMLの<script defer>から読み込む。
   ・メニュー表示：is-openをHTML要素に付け外し
   ・動画を隠す：is-hiddenを付与（アニメーションはCSS側）
   即時関数内に変数を閉じ込め、外部のコードとの名前衝突を避ける。
======================================== */
(() => {
  /* ----------------------------------------
     00. 変更用の設定
     単位はミリ秒。2500 = 2.5秒。
     動画終了と、この時間の経過の「早い方」で閉じる。
     再生開始からではなく、JSでタイマーを設定した時点から数える。
     長い動画も途中で閉じるため、値を変更するときは動画の長さも確認。
  ---------------------------------------- */
  const SPLASH_TIMEOUT_MS = 2500;

  /* ----------------------------------------
     01. メニューの開閉
     HTMLのidと対応：menuButton / globalNav
  ---------------------------------------- */
  const menuButton = document.getElementById("menuButton");
  const navigation = document.getElementById("globalNav");

  // 要素がないページでもエラーにせず、動画処理へ進む。
  if (menuButton && navigation) {
    // 見た目と読み上げ用の情報を、同じ状態に更新する。
    function setMenuOpen(isOpen) {
      navigation.classList.toggle("is-open", isOpen);
      menuButton.classList.toggle("is-open", isOpen);
      menuButton.setAttribute("aria-expanded", String(isOpen));
      menuButton.setAttribute(
        "aria-label",
        isOpen ? "メニューを閉じる" : "メニューを開く"
      );
    }

    // ボタンを押すたびに、現在の開閉状態を反転する。
    menuButton.addEventListener("click", () => {
      const isOpen = navigation.classList.contains("is-open");
      setMenuOpen(!isOpen);
    });

    // ナビゲーション内のリンクを選択したら閉じる。
    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    // Escapeキーで閉じ、操作位置をメニューボタンへ戻す。
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navigation.classList.contains("is-open")) {
        setMenuOpen(false);
        menuButton.focus();
      }
    });
  }

  /* ----------------------------------------
     02. オープニング動画
     HTMLのidと対応：splashScreen / splashVideo
     年齢確認モーダルは使用しない。
  ---------------------------------------- */
  const splash = document.getElementById("splashScreen");
  const video = document.getElementById("splashVideo");

  // スプラッシュ自体がなければ、ここで動画の初期化を終了。
  if (!splash) return;

  // 閉じた後にタイマーを解除するため、IDを保持する。
  let timeoutId;

  function closeSplash() {
    // 動画終了・エラー・時間切れが重なっても、処理は1回だけ行う。
    if (splash.classList.contains("is-hidden")) return;

    window.clearTimeout(timeoutId);
    splash.classList.add("is-hidden");

    // 動画を停止してから、CSS側のフェードアウトで画面を切り替える。
    if (video) video.pause();
  }

  // 枠だけ存在して動画要素がない場合も、その枠を閉じる。
  if (!video) {
    closeSplash();
    return;
  }

  // 読み込み・再生が進まなくても画面を覆い続けないための上限時間。
  timeoutId = window.setTimeout(closeSplash, SPLASH_TIMEOUT_MS);

  // once:trueでイベントごとに1回だけ処理する。
  video.addEventListener("ended", closeSplash, { once: true });
  video.addEventListener("error", closeSplash, { once: true });

  // リスナー登録前に終了・エラーが発生していた場合の確認。
  if (video.ended || video.error) closeSplash();
})();