<template>
  <div class="errPage-container">
    <el-button icon="arrow-left" class="pan-back-btn" @click="back">
      返回
    </el-button>
    <el-row>
      <el-col :xs="24" :sm="12">
        <h1 class="text-jumbo text-ginormous">
          Oops!
        </h1>
        gif来源<a href="https://zh.airbnb.com/" target="_blank">airbnb</a> 页面
        <h2>你没有权限去该页面</h2>
        <h6>如有不满请联系你领导</h6>
        <ul class="list-unstyled">
          <li>或者你可以去:</li>
          <li class="link-type">
            <router-link to="/dashboard">
              回首页
            </router-link>
          </li>
          <li class="link-type">
            <a href="https://www.taobao.com/">随便看看</a>
          </li>
          <li><a href="#" @click.prevent="dialogVisible=true">点我看图</a></li>
        </ul>
      </el-col>
      <el-col :xs="24" :sm="12">
        <img class="pan-gif" :src="errGif" width="313" height="428" alt="Girl has dropped her ice cream.">
      </el-col>
    </el-row>
    <el-dialog v-model="dialogVisible" title="随便看">
      <img :src="ewizardClap" class="pan-img">
    </el-dialog>
  </div>
</template>

<script>
import errGif from '@/assets/401_images/401.gif'

export default {
  name: 'Page401',
  data() {
    return {
      errGif: errGif + '?' + +new Date(),
      ewizardClap: 'https://wpimg.wallstcn.com/007ef517-bafd-4066-aae4-6883632d9646',
      dialogVisible: false
    }
  },
  methods: {
    back() {
      if (this.$route.query.noGoBack) {
        this.$router.push({ path: '/dashboard' })
      } else {
        this.$router.go(-1)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
  .errPage-container {
    width: 800px;
    max-width: 100%;
    margin: 0 auto;
    padding: clamp(24px, 8vh, 80px) 16px;
    .pan-back-btn {
      background: #008489;
      color: #fff;
      border: none!important;
    }
    .pan-gif {
      max-width: 100%;
      height: auto;
      margin: 0 auto;
      display: block;
    }
    .pan-img {
      display: block;
      margin: 0 auto;
      width: 100%;
    }
    .text-jumbo {
      font-size: 60px;
      font-weight: 700;
      color: #484848;
    }
    .list-unstyled {
      font-size: 14px;
      li {
        padding-bottom: 5px;
      }
      a {
        color: #008489;
        text-decoration: none;
        &:hover {
          text-decoration: underline;
        }
      }
    }
  }

  /* ==========================================================================
     ENDFIELD INDUSTRIAL — 401（仅 [data-theme='endfield']，跳转逻辑未改）
     ========================================================================== */
  [data-theme='endfield'] .errPage-container {
    position: relative;
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    background:
      radial-gradient(circle at 1px 1px, rgba(255, 250, 0, 0.05) 1px, transparent 0) 0 0 / 28px 28px,
      var(--ef-surface, #141414);
    overflow: hidden;

    /* 巨型描边错误码 */
    &::before {
      content: '401';
      position: absolute;
      right: clamp(-16px, 2vw, 60px);
      top: 6vh;
      font-size: clamp(140px, 24vw, 320px);
      font-weight: 800;
      letter-spacing: -0.04em;
      line-height: 0.8;
      color: transparent;
      -webkit-text-stroke: 1px rgba(255, 250, 0, 0.16);
      pointer-events: none;
      user-select: none;
    }

    /* 黄色扫描线 */
    &::after {
      content: '';
      position: absolute;
      left: 0;
      right: 0;
      top: 0;
      height: 1px;
      background: linear-gradient(to right, transparent, var(--ef-signal, #fffa00), transparent);
      opacity: 0.6;
      animation: ef-401-scan 3.2s ease-in-out infinite;
      pointer-events: none;
    }

    .pan-back-btn {
      background: transparent !important;
      color: var(--ef-signal, #fffa00) !important;
      border: 1px solid var(--ef-signal, #fffa00) !important;
      border-radius: 2px !important;
      font-weight: 800;
      letter-spacing: 0.14em;
      text-transform: uppercase;

      &:hover {
        background: var(--ef-signal, #fffa00) !important;
        color: var(--ef-on-signal, #191919) !important;
      }
    }

    .pan-gif {
      border: 1px solid var(--ef-line, #383838);
      border-radius: 2px;
      filter: saturate(0.25) contrast(1.05);
      box-shadow: 0 18px 40px rgba(0, 0, 0, 0.6);
    }

    .text-jumbo {
      color: var(--ef-ink, #fafafa);
      font-weight: 800;
      letter-spacing: -0.03em;
      text-transform: uppercase;
    }

    h2 {
      color: var(--ef-signal, #fffa00);
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    h6 {
      color: var(--ef-ink-muted, #626262);
      letter-spacing: 0.06em;
    }

    .list-unstyled {
      font-size: 12px;
      letter-spacing: 0.06em;
      color: var(--ef-ink-dim, #b3b3b3);

      li::before {
        content: '> ';
        color: var(--ef-signal, #fffa00);
      }

      a {
        color: var(--ef-signal, #fffa00);
        text-decoration: none;
        border-bottom: 1px solid rgba(255, 250, 0, 0.35);
        &:hover {
          text-decoration: none;
          color: var(--ef-ink, #fafafa);
          border-bottom-color: var(--ef-ink, #fafafa);
        }
      }
    }
  }

  @keyframes ef-401-scan {
    0% { top: 0; opacity: 0; }
    12% { opacity: 0.6; }
    88% { opacity: 0.6; }
    100% { top: 100%; opacity: 0; }
  }
</style>
