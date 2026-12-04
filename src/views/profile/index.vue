<template>
  <div class="app-container platform-theme-page profile-page">
    <div v-if="user">
      <el-row :gutter="20">
        <el-col :xs="24" :sm="8" :md="6">
          <user-card :user="user" />
        </el-col>

        <el-col :xs="24" :sm="16" :md="18">
          <el-card class="platform-theme-card profile-content-card">
            <el-tabs v-model="activeTab">
              <!-- <el-tab-pane label="活动" name="activity">
                <activity />
              </el-tab-pane> -->
              <el-tab-pane label="时间线" name="timeline">
                <timeline :user="user" />
              </el-tab-pane>
              <el-tab-pane label="账号" name="account">
                <account :user="user" @updated="getUser" />
              </el-tab-pane>
              <!-- <el-tab-pane label="采单二维码" name="advqr">
                <advqr :user="user" />
              </el-tab-pane> -->
            </el-tabs>
          </el-card>
        </el-col>

      </el-row>

      <el-row v-if="isAdmin" :gutter="20">
        <el-col :span="24">
          <el-card class="platform-theme-card profile-admin-card">
            <template #header>
              <div class="admin-card-header">
                <span>{{ $t('profile.adminCenter') }}</span>
              </div>
            </template>
            <div class="profile-admin-grid">
              <router-link
                v-for="item in adminEntries"
                :key="item.path"
                :to="item.path"
                class="admin-entry-item"
              >
                <div class="admin-entry-icon">
                  <svg-icon :icon-class="item.icon" />
                </div>
                <span class="admin-entry-label">{{ $t(item.label) }}</span>
              </router-link>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script>
import { mapState } from 'pinia'
import { useUserStore } from '@/store/modules/user'
import UserCard from './components/UserCard.vue'
// import Activity from './components/Activity'
import Timeline from './components/Timeline.vue'
import Account from './components/Account.vue'
// import Advqr from './components/Advqr'

export default {
  name: 'Profile',
  components: { UserCard, Timeline, Account },
  data() {
    return {
      user: {},
      activeTab: 'timeline'
    }
  },
  computed: {
    ...mapState(useUserStore, [
      'id',
      'name',
      'avatar',
      'roles',
      'phone',
      'callsign',
      'dmrid',
      'mdcid'
    ]),
    isAdmin() {
      return this.roles && this.roles.includes('admin')
    },
    adminEntries() {
      return [
        { path: '/setup/users', icon: 'user', label: 'route.users' },
        { path: '/setup/publicgroup', icon: 'peoples', label: 'route.publicgroup' },
        { path: '/setup/server', icon: 'table', label: 'route.server' },
        { path: '/log/operatorlog', icon: 'documentation', label: 'route.operatorlog' }
      ]
    }
  },
  created() {
    this.getUser()
  },
  methods: {
    getUser() {
      this.user = {
        id: this.id,
        name: this.name,
        role: this.roles.join(' | '),
        phone: this.phone,
        callsign: this.callsign,
        dmrid: this.dmrid,
        mdcid: this.mdcid,
        email: 'caoc@live.com',
        avatar: this.avatar
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.profile-page {
  :deep(.el-col) {
    margin-bottom: 20px;
  }

  .profile-content-card {
    :deep(.el-card__header),
    :deep(.el-card__body) {
      background: transparent !important;
    }

    :deep(.el-tabs__content) {
      background: transparent !important;
      background-color: transparent !important;
    }

    :deep(.el-tabs__content),
    :deep(.el-tab-pane) {
      background: transparent !important;
      background-color: transparent !important;
    }

    :deep(.el-card__body) {
      padding: clamp(14px, 2vw, 24px);
    }

    :deep(.el-tabs__header) {
      margin-bottom: 20px;
    }

    :deep(.el-tabs__nav-wrap::after) {
      background: var(--platform-border-light);
    }

    :deep(.el-tabs__item) {
      color: var(--platform-ink-dim);
      font-weight: 600;
    }

    :deep(.el-tabs__item.is-active) {
      color: var(--platform-ink);
    }

    :deep(.el-tabs__active-bar) {
      background: linear-gradient(90deg, var(--platform-accent) 0%, var(--platform-accent-2) 100%);
      border-radius: 999px;
    }
  }

  .profile-admin-card {
    margin-top: 10px;

    :deep(.el-card__body) {
      padding: 16px;
    }

    .admin-card-header {
      font-weight: 600;
      color: var(--platform-ink);
      font-size: 15px;
    }

    .profile-admin-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
      gap: 12px;
    }

    .admin-entry-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px 12px;
      border-radius: 12px;
      background: var(--platform-surface-light, rgba(255, 255, 255, 0.03));
      border: 1px solid var(--platform-border, rgba(255, 255, 255, 0.08));
      color: var(--platform-ink);
      text-decoration: none;
      transition: all 0.2s ease;
      min-height: 44px;

      &:active {
        transform: scale(0.96);
        background: var(--platform-surface-xlight, rgba(255, 255, 255, 0.06));
      }

      .admin-entry-icon {
        font-size: 24px;
        margin-bottom: 8px;
        color: var(--platform-accent);
      }

      .admin-entry-label {
        font-size: 13px;
        font-weight: 500;
      }
    }
  }
}

/* ==========================================================================
   Endfield 终末地工业 —— 个人资料页容器（仅 [data-theme='endfield']）
   页面编号 USR-01 为纯展示伪元素；接口 / 校验 / i18n 均未改动。
   ========================================================================== */

[data-theme='endfield'] {
  .profile-page::before {
    content: 'USR-01';
    display: block;
    margin: 0 0 14px;
    padding: 2px 0 2px 12px;
    border-left: 2px solid var(--ef-signal, #fffa00);
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.22em;
    line-height: 1.4;
    text-transform: uppercase;
    color: var(--ef-signal, #fffa00);
  }

  .profile-page .profile-content-card,
  .profile-page .profile-admin-card {
    border-radius: 2px;
    border: 1px solid var(--ef-line, #383838);
    background: var(--ef-surface, #141414) !important;
    box-shadow: 6px 6px 0 rgba(0, 0, 0, 0.42);
  }

  .profile-page .profile-content-card :deep(.el-tabs__header) {
    margin-bottom: 18px;
  }

  .profile-page .profile-content-card :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
    background: var(--ef-line, #383838);
  }

  .profile-page .profile-content-card :deep(.el-tabs__item) {
    height: 38px;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--ef-ink-muted, #626262);
  }

  .profile-page .profile-content-card :deep(.el-tabs__item:hover) {
    color: var(--ef-ink, #fafafa);
  }

  .profile-page .profile-content-card :deep(.el-tabs__item.is-active) {
    color: var(--ef-signal, #fffa00);
  }

  .profile-page .profile-content-card :deep(.el-tabs__active-bar) {
    height: 2px;
    border-radius: 0;
    background: var(--ef-signal, #fffa00);
  }

  .profile-page .profile-admin-card :deep(.el-card__header) {
    padding: 12px 16px;
    border-bottom: 1px solid var(--ef-line, #383838) !important;
    background: var(--ef-surface-raised, #1f1f1f) !important;
  }

  .profile-page .profile-admin-card .admin-card-header {
    display: flex;
    align-items: center;
    gap: 10px;
    font-family: var(--ef-mono, ui-monospace, monospace);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--ef-ink, #fafafa);

    &::before {
      content: '';
      width: 14px;
      height: 2px;
      background: var(--ef-signal, #fffa00);
    }
  }

  .profile-page .profile-admin-card .admin-entry-item {
    border-radius: 0;
    background: var(--ef-surface-raised, #1f1f1f);
    border: 1px solid var(--ef-line, #383838);
    color: var(--ef-ink, #fafafa);
    box-shadow: none;
    transition: border-color 0.2s ease, background 0.2s ease;

    &:hover {
      border-color: var(--ef-signal, #fffa00);
      background: rgba(255, 250, 0, 0.08);
    }

    &:active {
      transform: none;
      background: rgba(255, 250, 0, 0.14);
    }

    .admin-entry-icon {
      color: var(--ef-signal, #fffa00);
    }

    .admin-entry-label {
      font-family: var(--ef-mono, ui-monospace, monospace);
      font-size: 10px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ef-ink-dim, #b3b3b3);
    }
  }
}
</style>
