<template>
  <div class="realtime-monitor-panel" :style="pulseStyle">
    <div class="monitor-card monitor-card--panel">
      <div class="monitor-header">
        <h4>{{ $t('login.realTimeCall') }}</h4>
        <div class="monitor-stats-inline">
          <span class="stat-item" :title="$t('login.visibleRooms')">
            <el-icon><Grid /></el-icon>
            <strong>{{ rooms.length }}</strong>
          </span>
          <span class="stat-item" :title="$t('login.currentCall')">
            <el-icon><Microphone /></el-icon>
            <strong>{{ activeRoomCount }}</strong>
          </span>
          <span class="stat-item" :title="$t('login.voiceSubscription')">
            <el-icon><Bell /></el-icon>
            <strong>{{ subscribedRoomKeys.length }}</strong>
          </span>
          <span class="stat-item" :class="{ online: wsConnected }" :title="wsConnected ? $t('login.connected') : $t('login.connecting')">
            <el-icon><Connection /></el-icon>
          </span>
        </div>
      </div>

      <div class="monitor-room-grid">
        <button
          v-for="room in sortedMonitorRooms"
          :key="room.room_key"
          type="button"
          class="monitor-room-button"
          :class="{
            active: subscribedRoomKeys.includes(room.room_key),
            speaking: room.active,
            'multi-speakers': roomSpeakerCount(room) > 1
          }"
          @click="toggleRoomSubscription(room.room_key)"
        >
          <span class="room-title">#{{ room.room_id }} · {{ room.room_name }}</span>
          <span v-if="room.active && roomSpeakerText(room)" class="room-caller">
            {{ roomSpeakerText(room) }}
          </span>
          <span v-else class="room-idle">{{ $t('login.idle') }}</span>
        </button>
      </div>

      <div class="recent-call-panel">
        <div class="section-title">{{ $t('login.recent20calls') }}</div>
        <div v-if="recentCalls.length === 0" class="empty-state">
          {{ $t('login.noCallRecord') }}
        </div>
        <div v-else class="recent-call-list">
          <div class="recent-call-head">
            <span>{{ $t('login.colRoom') }}</span>
            <span>{{ $t('login.colCaller') }}</span>
            <span>{{ $t('login.colDuration') }}</span>
            <span>{{ $t('login.colTime') }}</span>
          </div>
          <div
            v-for="item in recentCalls"
            :key="`${item.room_key}-${item.started_at}-${item.callsign}-${item.ssid}`"
            class="recent-call-item"
            :class="{ active: item.active }"
          >
            <span class="recent-room">#{{ item.room_id }} · {{ item.room_name }}</span>
            <span class="recent-caller">{{ item.callsign }}-{{ item.ssid }}</span>
            <span class="recent-duration">{{ item.duration_text || '00:00' }}</span>
            <span class="recent-time">{{ item.started_at }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'
import request from '@/utils/request'
import { Grid, Microphone, Bell, Connection } from '@element-plus/icons-vue'

// 终末地工业主题的监控配色（只走 CSS 变量，其它主题保持原有写死值）
const ENDFIELD_MONITOR_PALETTE = {
  signal: '#fffa00',
  ok: '#00d872',
  warn: '#fc6c00',
  danger: '#f74040',
  info: '#2d8fc2',
  line: '#383838'
}

export default {
  name: 'RealtimeMonitorPanel',
  components: {
    Grid,
    Microphone,
    Bell,
    Connection
  },
  props: {
    pulsePhaseMs: {
      type: Number,
      default: () => (typeof window !== 'undefined' ? Date.now() % 800 : 0)
    }
  },
  emits: ['stats-change'],
  data() {
    return {
      websock: null,
      wsConnected: false,
      wsRetryTimer: null,
      wsRetryDelay: 2000,
      wsPingTimer: null,
      lastWsTicket: null,
      monitorDestroyed: false,
      rooms: [],
      recentCalls: [],
      subscribedRoomKeys: [],
      audioContext: null,
      audioGainNode: null,
      audioWorker: null,
      nextPlayTime: 0,
      totalSubs: 0,
      connectedClients: 0,
      onlineDevices: 0
    }
  },
  computed: {
    pulseStyle() {
      return {
        '--speaking-pulse-delay': `${-this.pulsePhaseMs}ms`
      }
    },
    sortedMonitorRooms() {
      const recentRoomKeys = new Set(this.recentCalls.map(item => item.room_key))
      const subscribedRoomKeys = new Set(this.subscribedRoomKeys)
      const visibleRooms = this.rooms.filter(item => recentRoomKeys.has(item.room_key) || subscribedRoomKeys.has(item.room_key))

      return [...visibleRooms].sort((a, b) => Number(a.room_id || 0) - Number(b.room_id || 0))
    },
    activeRoomCount() {
      return this.rooms.filter(item => item.active).length
    }
  },
  created() {
    this.initCallMonitor()
    this.emitStatsChange()
  },
  mounted() {
    window.addEventListener('beforeunload', this.handleWindowUnload)
    window.addEventListener('pagehide', this.handleWindowUnload)
  },
  beforeUnmount() {
    window.removeEventListener('beforeunload', this.handleWindowUnload)
    window.removeEventListener('pagehide', this.handleWindowUnload)
    this.destroyCallMonitor()
  },
  methods: {
    // 主题判断：只有 data-theme='endfield' 时返回工业配色，其它主题返回 null，
    // 于是原有写死颜色（#10b981 / rgba(16,185,129,...)）完全不变。
    isEndfieldTheme() {
      return typeof document !== 'undefined' && document.documentElement.dataset.theme === 'endfield'
    },
    // 供外部/后续可视化（canvas、SVG）取用的监控配色入口；当前渲染只走 CSS 变量。
    monitorPalette() {
      return this.isEndfieldTheme() ? { ...ENDFIELD_MONITOR_PALETTE } : null
    },
    emitStatsChange() {
      this.$emit('stats-change', {
        totalSubs: this.totalSubs,
        connectedClients: this.connectedClients,
        onlineDevices: this.onlineDevices,
        connected: this.wsConnected
      })
    },
    applyLiveStats(payload, fallbackZero = false) {
      this.totalSubs = typeof payload.total_subs === 'number' ? payload.total_subs : (fallbackZero ? 0 : this.totalSubs)
      this.connectedClients = typeof payload.connected_clients === 'number' ? payload.connected_clients : (fallbackZero ? 0 : this.connectedClients)
      this.onlineDevices = typeof payload.online_devices === 'number' ? payload.online_devices : (fallbackZero ? 0 : this.onlineDevices)
      this.emitStatsChange()
    },
    initCallMonitor() {
      this.monitorDestroyed = false
      this.connectMonitorWebSocket()
    },
    destroyCallMonitor() {
      this.monitorDestroyed = true
      if (this.wsRetryTimer) {
        clearTimeout(this.wsRetryTimer)
        this.wsRetryTimer = null
      }
      if (this.wsPingTimer) {
        clearInterval(this.wsPingTimer)
        this.wsPingTimer = null
      }
      if (this.websock) {
        try {
          this.websock.close(1000, 'component destroy')
        } catch (error) {
          console.error('Failed to close monitor websocket:', error)
        }
        this.websock = null
      }
      if (this.audioContext) {
        this.audioContext.close()
        this.audioContext = null
      }
      if (this.audioWorker) {
        this.audioWorker.terminate()
        this.audioWorker = null
      }
    },
    buildMonitorWsUrl(ticket) {
      const baseApi = import.meta.env.VITE_BASE_API || ''
      let baseUrl = baseApi

      if (!baseUrl || baseUrl.startsWith('/')) {
        baseUrl = `${window.location.origin}${baseUrl}`
      }

      baseUrl = baseUrl.replace(/^http:/i, 'ws:').replace(/^https:/i, 'wss:')
      const url = `${baseUrl.replace(/\/$/, '')}/ws/calls`
      // 优先短效一次性 ticket（/auth/ws-ticket 签发，30 秒有效、单次消费），
      // 避免长效 JWT 出现在 nginx access.log；取不到 ticket 时回退 token 直连
      if (ticket) {
        return `${url}?ticket=${encodeURIComponent(ticket)}`
      }
      const token = getToken()
      return token ? `${url}?token=${encodeURIComponent(token)}` : url
    },
    async fetchWsTicket() {
      // 后端该路由在 /api/v1 前缀下，需携带 x-token；失败时由调用方回退
      const res = await request({
        url: '/api/v1/auth/ws-ticket',
        method: 'post'
      })
      if (res.code !== 20000 || !res.data?.ticket) {
        throw new Error('获取 WS ticket 失败')
      }
      return res.data.ticket
    },
    connectMonitorWebSocket() {
      if (this.websock && (this.websock.readyState === WebSocket.OPEN || this.websock.readyState === WebSocket.CONNECTING)) {
        return
      }
      if (this.wsPingTimer) {
        clearInterval(this.wsPingTimer)
        this.wsPingTimer = null
      }

      const openWithTicket = () => {
        const ws = new WebSocket(this.buildMonitorWsUrl(this.lastWsTicket))
        ws.binaryType = 'arraybuffer'
        ws.onopen = () => {
          this.wsConnected = true
          this.emitStatsChange()
          this.wsRetryDelay = 2000 // 连接成功后重置退避
          this.wsPingTimer = window.setInterval(() => {
            if (this.websock && this.websock.readyState === WebSocket.OPEN) {
              this.websock.send(JSON.stringify({ action: 'ping' }))
            }
          }, 10000)
        }
        ws.onmessage = this.handleMonitorMessage
        ws.onerror = () => {
          this.wsConnected = false
          this.emitStatsChange()
        }
        ws.onclose = () => {
          this.wsConnected = false
          this.emitStatsChange()
          if (this.wsPingTimer) {
            clearInterval(this.wsPingTimer)
            this.wsPingTimer = null
          }
          this.websock = null
          if (!this.monitorDestroyed) {
            // 指数退避重连：2s 起步、上限 30s，避免后端不可用时的无效重连风暴
            // ticket 为一次性票据，重连前必须重新签发
            this.lastWsTicket = null
            const delay = this.wsRetryDelay
            this.wsRetryDelay = Math.min(delay * 2, 30000)
            this.wsRetryTimer = window.setTimeout(() => {
              this.connectMonitorWebSocket()
            }, delay)
          }
        }
        this.websock = ws
      }

      if (this.lastWsTicket) {
        // 已持有未消费的 ticket 直接使用
        openWithTicket()
        return
      }

      if (!getToken()) {
        // 未登录：匿名连接，由后端决定可见范围（仅公共房间只读快照）
        openWithTicket()
        return
      }

      // 登录状态：先取短效 ticket，失败（老后端无此路由/网络抖动）回退 token 直连
      this.fetchWsTicket()
        .then(ticket => {
          this.lastWsTicket = ticket
          openWithTicket()
        })
        .catch(() => {
          openWithTicket()
        })
    },
    handleMonitorMessage(event) {
      if (typeof event.data === 'string') {
        try {
          const payload = JSON.parse(event.data)
          this.handleMonitorJSON(payload)
        } catch (error) {
          console.error('Invalid monitor payload:', error)
        }
        return
      }

      const bytes = new Uint8Array(event.data)
      if (bytes.length > 0) {
        this.playG711Frame(bytes)
      }
    },
    handleWindowUnload() {
      // 与组件卸载同一套清理逻辑（页面即将离开，音频资源一并释放）
      this.destroyCallMonitor()
    },
    handleMonitorJSON(payload) {
      switch (payload.type) {
        case 'snapshot':
          this.rooms = Array.isArray(payload.rooms) ? payload.rooms : []
          this.recentCalls = Array.isArray(payload.recent_calls) ? payload.recent_calls : []
          this.subscribedRoomKeys = Array.isArray(payload.subscriptions) ? payload.subscriptions : []
          this.applyLiveStats(payload)
          break
        case 'stats':
          this.applyLiveStats(payload, true)
          break
        case 'room_state':
          if (payload.room) {
            this.mergeRoomState(payload.room)
          }
          break
        case 'recent_calls':
          this.recentCalls = Array.isArray(payload.recent_calls) ? payload.recent_calls : []
          break
        case 'subscriptions':
          this.subscribedRoomKeys = Array.isArray(payload.subscriptions) ? payload.subscriptions : []
          break
        default:
          break
      }
    },
    mergeRoomState(roomState) {
      const index = this.rooms.findIndex(item => item.room_key === roomState.room_key)
      if (index === -1) {
        this.rooms = [...this.rooms, roomState]
        return
      }

      const nextRooms = [...this.rooms]
      nextRooms.splice(index, 1, { ...nextRooms[index], ...roomState })
      this.rooms = nextRooms
    },
    roomSpeakers(room) {
      if (room && Array.isArray(room.speakers) && room.speakers.length > 0) {
        return room.speakers
      }
      if (room && room.callsign) {
        return [{ callsign: room.callsign, ssid: room.ssid }]
      }
      return []
    },
    roomSpeakerCount(room) {
      return this.roomSpeakers(room).length
    },
    roomSpeakerText(room) {
      return this.roomSpeakers(room)
        .map(item => `${item.callsign}-${item.ssid}`)
        .join(' / ')
    },
    async ensureAudioReady() {
      if (!this.audioContext) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext
        if (!AudioCtx) {
          throw new Error('当前浏览器不支持音频播放')
        }
        this.audioContext = new AudioCtx({ sampleRate: 8000 })
        this.audioGainNode = this.audioContext.createGain()
        this.audioGainNode.gain.value = 0.9
        this.audioGainNode.connect(this.audioContext.destination)
        this.nextPlayTime = this.audioContext.currentTime
      }

      if (this.audioContext.state === 'suspended') {
        await this.audioContext.resume()
      }
    },
    initAudioWorker() {
      if (this.audioWorker) return
      this.audioWorker = new Worker(new URL('@/workers/alawDecode.worker.js', import.meta.url), {
        type: 'module'
      })
      this.audioWorker.onmessage = (e) => {
        this.playPcmBuffer(e.data.pcm)
      }
    },
    playPcmBuffer(pcm) {
      if (!this.audioContext || !this.audioGainNode) return

      const buffer = this.audioContext.createBuffer(1, pcm.length, 8000)
      buffer.copyToChannel(pcm, 0)

      const source = this.audioContext.createBufferSource()
      source.buffer = buffer
      source.connect(this.audioGainNode)

      const now = this.audioContext.currentTime
      if (this.nextPlayTime < now || this.nextPlayTime - now > 1) {
        this.nextPlayTime = now + 0.05
      }

      source.start(this.nextPlayTime)
      this.nextPlayTime += buffer.duration
    },
    playG711Frame(g711Bytes) {
      if (!this.audioContext || !this.audioGainNode) {
        return
      }

      this.initAudioWorker()
      this.audioWorker.postMessage({ g711Bytes })
    },
    async toggleRoomSubscription(roomKey) {
      if (!this.websock || this.websock.readyState !== WebSocket.OPEN) {
        return
      }

      const subscribed = this.subscribedRoomKeys.includes(roomKey)

      if (!subscribed) {
        try {
          await this.ensureAudioReady()
        } catch (error) {
          console.error('Audio init failed:', error)
          return
        }
      }

      this.websock.send(JSON.stringify({
        action: subscribed ? 'unsubscribe' : 'subscribe',
        room_keys: [roomKey]
      }))
    }
  }
}
</script>

<style lang="scss" scoped>
.realtime-monitor-panel {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.monitor-card {
  background: var(--platform-surface);
  border: 1px solid var(--platform-border);
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.12);
  border-radius: 16px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  height: 100%;
}

.monitor-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
  flex-wrap: wrap;
}

.monitor-header h4 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--platform-ink);
}

.monitor-stats-inline {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  font-size: 12px;
  color: var(--platform-ink-dim);
}

.monitor-stats-inline .stat-item {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 9999px;
  background: var(--platform-surface-soft);
  border: 1px solid var(--platform-border-light);
}

.monitor-stats-inline .stat-item .el-icon {
  font-size: 13px;
}

.monitor-stats-inline .stat-item strong {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--platform-ink);
}

.monitor-stats-inline .stat-item.online .el-icon {
  color: #10b981;
}

.monitor-room-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(210px, 1fr));
  gap: 10px;
}

.monitor-room-button {
  appearance: none;
  border: 1px solid var(--platform-border);
  border-radius: 12px;
  background: var(--platform-surface-soft);
  color: var(--platform-ink);
  min-height: 58px;
  min-width: 0;
  width: 100%;
  padding: 8px 12px;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 3px;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.monitor-room-button:hover {
  border-color: var(--platform-border-strong);
  background: var(--platform-surface-light);
}

.monitor-room-button.active {
  border-color: var(--platform-border-accent);
  background: var(--platform-accent-12);
  box-shadow: 0 0 0 1px var(--platform-accent-16) inset;
}

.monitor-room-button.speaking {
  border-color: #10b981;
  animation: speakingPulse 1.6s ease-in-out infinite;
  animation-delay: var(--speaking-pulse-delay);
}

.room-title {
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--platform-ink);
}

.room-caller {
  color: var(--platform-accent);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.4;
  white-space: normal;
  word-break: break-word;
}

.room-idle {
  color: var(--platform-ink-dim);
  font-size: 12px;
}

.monitor-subscription-tip {
  margin-top: 14px;
  font-size: 12px;
  color: var(--platform-ink-dim);
}

.recent-call-panel {
  margin-top: 16px;
  border-top: 1px solid var(--platform-border);
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}

.section-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--platform-ink-dim);
  margin-bottom: 8px;
}

.recent-call-head,
.recent-call-item {
  grid-template-columns: minmax(0, 1fr) 132px 56px 148px;
  column-gap: 12px;
}

.recent-call-head {
  display: grid;
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 0 13px 6px;
  background: var(--platform-surface);
  font-size: 11px;
  font-weight: 600;
  color: var(--platform-ink-muted, var(--platform-ink-dim));
}

.recent-call-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
  overflow: auto;
  padding: 0 0 2px;
  scrollbar-width: thin;
  scrollbar-color: transparent transparent;
}

.recent-call-list::-webkit-scrollbar {
  width: 8px;
}

.recent-call-list::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 999px;
  border: 1px solid transparent;
}

.recent-call-list::-webkit-scrollbar-thumb {
  background: transparent;
  border-radius: 999px;
  border: 1px solid transparent;
  box-shadow: none;
  transition: background 0.2s ease, border-color 0.2s ease;
}

.realtime-monitor-panel:hover .recent-call-list,
.realtime-monitor-panel:focus-within .recent-call-list {
  scrollbar-color: var(--platform-accent) var(--platform-surface);
}

.realtime-monitor-panel:hover .recent-call-list::-webkit-scrollbar-track,
.realtime-monitor-panel:focus-within .recent-call-list::-webkit-scrollbar-track {
  background: var(--platform-surface-soft);
  border-color: var(--platform-border);
}

.realtime-monitor-panel:hover .recent-call-list::-webkit-scrollbar-thumb,
.realtime-monitor-panel:focus-within .recent-call-list::-webkit-scrollbar-thumb {
  background: linear-gradient(180deg, var(--platform-accent) 0%, var(--platform-accent-2) 100%);
  border-color: var(--platform-border);
}

.recent-call-item {
  display: grid;
  align-items: center;
  padding: 9px 12px;
  border-radius: 12px;
  background: var(--platform-surface);
  border: 1px solid var(--platform-border);
  font-size: 12px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease, transform 0.2s ease;
}

.recent-call-item.active {
  border-color: #10b981;
  animation: speakingPulse 1.6s ease-in-out infinite;
  animation-delay: var(--speaking-pulse-delay);
}

.recent-room {
  color: var(--platform-ink);
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-caller {
  color: var(--platform-accent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-duration {
  color: var(--platform-accent-2);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  white-space: nowrap;
}

.recent-time,
.empty-state {
  color: var(--platform-ink-dim);
}

.recent-time {
  white-space: nowrap;
}

.empty-state {
  font-size: 12px;
  padding: 10px 0;
}

@keyframes speakingPulse {
  0%,
  100% {
    box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.28);
  }

  50% {
    box-shadow: 0 0 0 1px rgba(16, 185, 129, 0.7), 0 0 14px rgba(16, 185, 129, 0.22);
  }
}

@media (max-width: 1024px) {
  .monitor-card {
    border-radius: 18px;
    padding: 16px;
  }

  .recent-call-head {
    display: none;
  }

  .recent-call-item {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 767px) {
  .monitor-card {
    border-radius: 16px;
    padding: 14px;
  }

  .monitor-header {
    align-items: flex-start;
  }

  .monitor-header h4 {
    font-size: 16px;
  }

  .monitor-room-button {
    min-width: 100%;
    flex-basis: 100%;
  }

  .recent-call-item {
    grid-template-columns: minmax(0, 1fr) auto auto;
    grid-template-areas:
      "room room room"
      "caller duration time";
    gap: 6px 10px;
  }

  .recent-room {
    grid-area: room;
  }

  .recent-caller {
    grid-area: caller;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .recent-duration {
    grid-area: duration;
    white-space: nowrap;
  }

  .recent-time {
    grid-area: time;
    white-space: nowrap;
    justify-self: end;
  }
}
</style>

<style lang="scss">
// ===========================================================================
// 终末地工业（endfield）作战监控台 —— 全部规则包在 [data-theme='endfield'] 内。
// 组件本身没有 canvas / SVG，只有 el-icon(SVG) 与 CSS 状态灯：写死的
// #10b981 / rgba(16,185,129,...) 一律只在主题块内覆盖，其它主题原样保留。
// ===========================================================================
$ef-signal: #fffa00;
$ef-ok: #00d872;
$ef-warn: #fc6c00;
$ef-danger: #f74040;
$ef-line: #383838;
$ef-mono: 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace;

[data-theme='endfield'] {
  .realtime-monitor-panel {
    --ef-signal: #{$ef-signal};
    --ef-ok: #{$ef-ok};
    --ef-warn: #{$ef-warn};
    --ef-danger: #{$ef-danger};
    --ef-line: #{$ef-line};
    --ef-mono: #{$ef-mono};
  }

  // ---- 容器：卡片方角 + 硬边阴影 -----------------------------------------
  .realtime-monitor-panel .monitor-card {
    border-radius: 0;
    border-color: var(--ef-line);
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.6);
    padding: 16px 18px;
  }

  .realtime-monitor-panel .monitor-header {
    border-bottom: 1px solid var(--ef-line);
    padding-bottom: 12px;
  }

  .realtime-monitor-panel .monitor-header h4 {
    font-family: var(--ef-mono);
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: $ef-signal;

    &::before {
      content: '';
      display: inline-block;
      width: 3px;
      height: 12px;
      margin-right: 8px;
      vertical-align: -1px;
      background: $ef-signal;
    }
  }

  // ---- 顶部读数：胶囊 → 方角等宽读数 --------------------------------------
  .realtime-monitor-panel .monitor-stats-inline {
    gap: 6px;
  }

  .realtime-monitor-panel .stat-item {
    border-radius: 0;
    border-color: var(--ef-line);
    background: #1f1f1f;
    padding: 3px 7px;
    font-family: var(--ef-mono);
  }

  .realtime-monitor-panel .stat-item strong {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    font-variant-numeric: tabular-nums;
  }

  // ---- 状态灯：写死的绿色 → 方角黄/绿/红指示灯 ----------------------------
  .realtime-monitor-panel .stat-item::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 0;
    flex: 0 0 auto;
    background: #626262;
    box-shadow: none;
  }

  .realtime-monitor-panel .stat-item.online::before {
    background: $ef-ok;
    animation: efMonitorLamp 1.4s steps(1, end) infinite;
  }

  .realtime-monitor-panel .stat-item.online .el-icon {
    color: $ef-ok;
  }

  // ---- 房间卡：方角 + 左侧信号条（黄/绿/红） ------------------------------
  .realtime-monitor-panel .monitor-room-button {
    --room-lamp: #626262;
    position: relative;
    border-radius: 0;
    border-color: var(--ef-line);
    background: #1a1a1a;
    padding-left: 18px;
    // 右上切角：mask 挖角，保留硬边阴影
    -webkit-mask:
      conic-gradient(from -45deg at 100% 0, #0000 0deg, #000 0deg 360deg),
      linear-gradient(#000 0 0);
    -webkit-mask-composite: source-in;
    mask:
      conic-gradient(from -45deg at 100% 0, #0000 0deg, #000 0deg 360deg),
      linear-gradient(#000 0 0);
    mask-composite: intersect;

    &:hover {
      border-color: rgba(255, 250, 0, 0.45);
      background: #222222;
    }

    // 信号条
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: var(--room-lamp);
    }

    &.active {
      --room-lamp: #{$ef-signal};
      border-color: rgba(255, 250, 0, 0.55);
      background: rgba(255, 250, 0, 0.1);
      box-shadow: inset 0 0 0 1px rgba(255, 250, 0, 0.3);
    }

    &.speaking {
      --room-lamp: #{$ef-ok};
      border-color: rgba(0, 216, 114, 0.65);
      animation-name: efSpeakingPulse;
    }

    &.multi-speakers.speaking {
      --room-lamp: #{$ef-warn};
      border-color: rgba(252, 108, 0, 0.65);
    }
  }

  .realtime-monitor-panel .room-title {
    font-family: var(--ef-mono);
    font-size: 12px;
    letter-spacing: 0.02em;
    font-variant-numeric: tabular-nums;
  }

  .realtime-monitor-panel .room-caller {
    font-family: var(--ef-mono);
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.04em;
    color: $ef-signal;
  }

  .realtime-monitor-panel .room-idle {
    font-family: var(--ef-mono);
    font-size: 10px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #626262;
  }

  // ---- 通话记录表：方角行 + 等宽数字 --------------------------------------
  .realtime-monitor-panel .recent-call-panel {
    border-top-color: var(--ef-line);
  }

  .realtime-monitor-panel .section-title {
    font-family: var(--ef-mono);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #b3b3b3;
  }

  .realtime-monitor-panel .recent-call-head {
    font-family: var(--ef-mono);
    font-size: 10px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #626262;
    border-bottom: 1px solid var(--ef-line);
  }

  .realtime-monitor-panel .recent-call-item {
    --row-lamp: #626262;
    position: relative;
    border-radius: 0;
    border-color: var(--ef-line);
    background: #1a1a1a;
    padding-left: 18px;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 4px;
      background: var(--row-lamp);
    }

    &:hover {
      transform: none;
      border-color: rgba(255, 250, 0, 0.35);
    }

    &.active {
      --row-lamp: #{$ef-ok};
      border-color: rgba(0, 216, 114, 0.6);
      animation-name: efSpeakingPulse;
    }
  }

  .realtime-monitor-panel .recent-room {
    font-family: var(--ef-mono);
    font-size: 12px;
    letter-spacing: 0.02em;
  }

  .realtime-monitor-panel .recent-caller {
    font-family: var(--ef-mono);
    color: $ef-signal;
    font-variant-numeric: tabular-nums;
  }

  .realtime-monitor-panel .recent-duration {
    font-family: var(--ef-mono);
    color: #fafafa;
    letter-spacing: 0.04em;
  }

  .realtime-monitor-panel .recent-time,
  .realtime-monitor-panel .empty-state {
    font-family: var(--ef-mono);
    color: #b3b3b3;
    font-variant-numeric: tabular-nums;
  }

  // ---- 滚动条：去渐变，改方角黄色 ----------------------------------------
  .realtime-monitor-panel:hover .recent-call-list::-webkit-scrollbar-thumb,
  .realtime-monitor-panel:focus-within .recent-call-list::-webkit-scrollbar-thumb {
    background: $ef-signal;
    border-radius: 0;
  }

  @keyframes efSpeakingPulse {
    0%,
    100% {
      box-shadow: inset 0 0 0 1px rgba(0, 216, 114, 0.3);
    }

    50% {
      box-shadow: inset 0 0 0 1px rgba(0, 216, 114, 0.85), 0 0 12px rgba(0, 216, 114, 0.2);
    }
  }

  @keyframes efMonitorLamp {
    0%,
    60% {
      opacity: 1;
    }

    61%,
    100% {
      opacity: 0.3;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .realtime-monitor-panel .stat-item.online::before,
    .realtime-monitor-panel .monitor-room-button.speaking,
    .realtime-monitor-panel .recent-call-item.active {
      animation: none;
    }
  }
}
</style>
