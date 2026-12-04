<template>
  <div class="wscn-http404-container">
    <div class="wscn-http404">
      <div class="pic-404">
        <img class="pic-404__parent" src="@/assets/404_images/404.png" alt="404">
        <img class="pic-404__child left" src="@/assets/404_images/404_cloud.png" alt="404">
        <img class="pic-404__child mid" src="@/assets/404_images/404_cloud.png" alt="404">
        <img class="pic-404__child right" src="@/assets/404_images/404_cloud.png" alt="404">
      </div>
      <div class="bullshit">
        <div class="bullshit__oops">OOPS!</div>
        <div class="bullshit__info">All rights reserved
          <a style="color:#20a0ff" href="https://wallstreetcn.com" target="_blank">wallstreetcn</a>
        </div>
        <div class="bullshit__headline">{{ message }}</div>
        <div class="bullshit__info">Please check that the URL you entered is correct, or click the button below to return to the homepage.</div>
        <router-link to="/dashboard" class="bullshit__return-home">Back to home</router-link>
      </div>
    </div>
  </div>
</template>

<script>

export default {
  name: 'Page404',
  computed: {
    message() {
      return 'The webmaster said that you can not enter this page...'
    }
  }
}
</script>

<style lang="scss" scoped>
.wscn-http404-container {
  min-height: 100vh;
  min-height: 100dvh;
  display: grid;
  place-items: center;
  padding: 24px;
}
.wscn-http404 {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-wrap: wrap;
  width: min(100%, 1000px);
  gap: clamp(16px, 3vw, 40px);

  .pic-404 {
    position: relative;
    flex: 1 1 340px;
    max-width: min(100%, 600px);
    overflow: hidden;
    &__parent {
      width: 100%;
    }
    &__child {
      position: absolute;
      &.left {
        width: 80px;
        top: 17px;
        left: 220px;
        opacity: 0;
        animation-name: cloudLeft;
        animation-duration: 2s;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
        animation-delay: 1s;
      }
      &.mid {
        width: 46px;
        top: 10px;
        left: 420px;
        opacity: 0;
        animation-name: cloudMid;
        animation-duration: 2s;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
        animation-delay: 1.2s;
      }
      &.right {
        width: 62px;
        top: 100px;
        left: 500px;
        opacity: 0;
        animation-name: cloudRight;
        animation-duration: 2s;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
        animation-delay: 1s;
      }
      @keyframes cloudLeft {
        0% {
          top: 17px;
          left: 220px;
          opacity: 0;
        }
        20% {
          top: 33px;
          left: 188px;
          opacity: 1;
        }
        80% {
          top: 81px;
          left: 92px;
          opacity: 1;
        }
        100% {
          top: 97px;
          left: 60px;
          opacity: 0;
        }
      }
      @keyframes cloudMid {
        0% {
          top: 10px;
          left: 420px;
          opacity: 0;
        }
        20% {
          top: 40px;
          left: 360px;
          opacity: 1;
        }
        70% {
          top: 130px;
          left: 180px;
          opacity: 1;
        }
        100% {
          top: 160px;
          left: 120px;
          opacity: 0;
        }
      }
      @keyframes cloudRight {
        0% {
          top: 100px;
          left: 500px;
          opacity: 0;
        }
        20% {
          top: 120px;
          left: 460px;
          opacity: 1;
        }
        80% {
          top: 180px;
          left: 340px;
          opacity: 1;
        }
        100% {
          top: 200px;
          left: 300px;
          opacity: 0;
        }
      }
    }
  }
  .bullshit {
    position: relative;
    flex: 1 1 240px;
    max-width: 340px;
    padding: 30px 0;
    overflow: hidden;
    &__oops {
      font-size: 32px;
      font-weight: bold;
      line-height: 40px;
      color: #1482f0;
      opacity: 0;
      margin-bottom: 20px;
      animation-name: slideUp;
      animation-duration: 0.5s;
      animation-fill-mode: forwards;
    }
    &__headline {
      font-size: 20px;
      line-height: 24px;
      color: var(--platform-ink);
      font-weight: bold;
      opacity: 0;
      margin-bottom: 10px;
      animation-name: slideUp;
      animation-duration: 0.5s;
      animation-delay: 0.1s;
      animation-fill-mode: forwards;
    }
    &__info {
      font-size: 13px;
      line-height: 21px;
      color: grey;
      opacity: 0;
      margin-bottom: 30px;
      animation-name: slideUp;
      animation-duration: 0.5s;
      animation-delay: 0.2s;
      animation-fill-mode: forwards;
    }
    &__return-home {
      display: block;
      float: left;
      width: 110px;
      height: 36px;
      background: #1482f0;
      border-radius: 100px;
      text-align: center;
      color: #ffffff;
      opacity: 0;
      font-size: 14px;
      line-height: 36px;
      cursor: pointer;
      animation-name: slideUp;
      animation-duration: 0.5s;
      animation-delay: 0.3s;
      animation-fill-mode: forwards;
    }
    @keyframes slideUp {
      0% {
        transform: translateY(60px);
        opacity: 0;
      }
      100% {
        transform: translateY(0);
        opacity: 1;
      }
    }
  }
}

/* ==========================================================================
   ENDFIELD INDUSTRIAL — 404（仅 [data-theme='endfield']，回首页逻辑未改）
   ========================================================================== */
[data-theme='endfield'] .wscn-http404-container {
  font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
  background:
    linear-gradient(to right, rgba(255, 255, 255, 0.035) 1px, transparent 1px) 0 0 / 128px 128px,
    linear-gradient(to bottom, rgba(255, 255, 255, 0.035) 1px, transparent 1px) 0 0 / 128px 128px,
    radial-gradient(circle at 1px 1px, rgba(255, 250, 0, 0.05) 1px, transparent 0) 0 0 / 32px 32px,
    var(--ef-surface, #141414);
  position: relative;
  overflow: hidden;

  /* 巨型描边 404 */
  &::before {
    content: '404';
    position: absolute;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%);
    font-size: clamp(180px, 30vw, 420px);
    font-weight: 800;
    letter-spacing: -0.04em;
    line-height: 1;
    color: transparent;
    -webkit-text-stroke: 1px rgba(255, 250, 0, 0.12);
    pointer-events: none;
    user-select: none;
  }

  /* 扫描线 */
  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    top: 0;
    height: 1px;
    background: linear-gradient(to right, transparent, var(--ef-signal, #fffa00), transparent);
    opacity: 0.55;
    animation: ef-404-scan 3.2s ease-in-out infinite;
    pointer-events: none;
  }

  .wscn-http404 {
    position: relative;
    z-index: 1;
  }

  .pic-404 {
    /* 工业主题下隐藏原插画与云朵动画，改为终端风格 */
    .pic-404__parent,
    .pic-404__child {
      display: none;
    }

    &::before {
      content: 'ERR::NODE_NOT_FOUND';
      display: block;
      padding: 28px 20px;
      border: 1px solid var(--ef-line, #383838);
      background: var(--ef-surface, #141414);
      color: var(--ef-ink-muted, #626262);
      font-size: clamp(16px, 3vw, 26px);
      font-weight: 800;
      letter-spacing: 0.14em;
      text-align: center;
      clip-path: polygon(0 0, calc(100% - var(--ef-cut, 10px)) 0, 100% var(--ef-cut, 10px), 100% 100%, var(--ef-cut, 10px) 100%, 0 calc(100% - var(--ef-cut, 10px)));
    }
  }

  .bullshit {
    padding: 12px 0;

    &__oops {
      display: none;
    }

    &__headline {
      color: var(--ef-signal, #fffa00);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-weight: 800;
      letter-spacing: -0.02em;
      text-transform: uppercase;
      animation: none;
      opacity: 1;
    }

    &__info {
      color: var(--ef-ink-dim, #b3b3b3);
      font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
      font-size: 12px;
      letter-spacing: 0.04em;
      animation: none;
      opacity: 1;

      a {
        color: var(--ef-signal, #fffa00);
      }
    }

    &__return-home {
      width: auto;
      padding: 0 22px;
      height: 40px;
      line-height: 38px;
      background: var(--ef-signal, #fffa00);
      border-radius: 2px;
      color: var(--ef-on-signal, #191919);
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      font-size: 12px;
      animation: none;
      opacity: 1;
      float: none;
      display: inline-block;
      text-decoration: none;
      transition: background 0.2s ease, box-shadow 0.2s ease;

      &:hover {
        background: var(--ef-signal-pressed, #eeea00);
        box-shadow: 0 0 0 3px rgba(255, 250, 0, 0.2);
      }
    }
  }
}

@keyframes ef-404-scan {
  0% { top: 0; opacity: 0; }
  12% { opacity: 0.55; }
  88% { opacity: 0.55; }
  100% { top: 100%; opacity: 0; }
}
</style>
