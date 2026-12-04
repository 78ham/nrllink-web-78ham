<template>
  <div class="server-list-component">
    <div class="scroll-container">
      <ul>
        <li v-for="server in list" :key="server.id">
          <a :href="'https://' + server.host" target="_blank" class="server-link">
            <div class="server-item">
              <div class="server-header">
                <span class="server-name" :title="server.name">{{ server.name }}</span>
              </div>
              <div class="server-stats">
                <span class="server-host" :title="server.host">{{ server.host }}</span>
                <div class="stats-line">
                  <span class="server-online">在线:{{ server.online }}</span>
                  <span class="server-peak">高峰:{{ server.total }}</span>
                </div>
              </div>
            </div>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ServerList',
  props: {
    list: {
      type: Array,
      default: () => []
    }
  }
}
</script>

<style lang="scss" scoped>
.server-list-component {
  width: 100%;
  container-type: inline-size;
  background: var(--platform-shell);
  border-radius: 18px;
  border: 1px solid var(--platform-border);
  padding: 12px 14px 18px;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.24);
  backdrop-filter: blur(12px);
  margin-bottom: 16px;
  min-height: unset !important;
  padding-bottom: 18px !important;

  .scroll-container {
    max-height: 50vh;
    overflow-y: auto;
    padding-right: 2px;

    &::-webkit-scrollbar {
      width: 6px;
    }

    &::-webkit-scrollbar-track {
      background: transparent;
    }

    &::-webkit-scrollbar-thumb {
      background: var(--platform-border);
      border-radius: 3px;
    }

    &::-webkit-scrollbar-thumb:hover {
      background: var(--platform-border-strong);
    }
  }

  ul {
    list-style-type: none;
    padding: 0;
    margin: 0;
  }

  .server-link {
    display: block;
    text-decoration: none;
  }

  .server-item {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: start;
    gap: 10px;
    padding: 8px 12px;
    margin-bottom: 6px;
    border-radius: 12px;
    background: var(--platform-surface-68);
    border: 1px solid var(--platform-border-lighter);
    transition: border-color 0.2s ease, background 0.2s ease;
    margin-right: 0;

    &:hover {
      background: var(--platform-accent-10);
      border-color: var(--platform-border-strong);
    }
  }

  .server-header {
    display: flex;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
  }

  .server-name {
    display: block;
    min-width: 0;
    max-width: 100%;
    font-weight: 600;
    font-size: 14px;
    color: var(--platform-accent);
    line-height: 1.4;
    word-break: break-word;
  }

  .server-stats {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 2px;
    font-size: 12px;
    min-width: 0;
  }

  .stats-line {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .server-host {
    display: block;
    max-width: 180px;
    line-height: 1.35;
    text-align: right;
    overflow-wrap: anywhere;
    color: var(--platform-ink-dim);
    font-size: 12px;
  }

  .server-online {
    color: var(--platform-accent);
    font-weight: 500;
  }

  .server-peak {
    color: var(--platform-accent-2);
    font-weight: 500;
  }

  @container (max-width: 360px) {
    .server-item {
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
    }

    .server-stats {
      align-items: flex-start;
    }

    .server-host {
      max-width: 100%;
      text-align: left;
    }

    .stats-line {
      flex-wrap: wrap;
      gap: 6px 10px;
    }
  }

  @container (max-width: 280px) {
    .server-item {
      padding: 8px 10px;
    }

    .server-name {
      font-size: 13px;
    }
  }

  @media (max-width: 560px) {
    padding: 12px 12px 16px;

    .server-item {
      padding: 10px 12px;
    }

    .stats-line {
      flex-wrap: wrap;
      gap: 6px 10px;
    }

    .server-host {
      max-width: 100%;
    }
  }
}

/* ENDFIELD INDUSTRIAL — 仅 [data-theme='endfield'] */
[data-theme='endfield'] .server-list-component {
  border-radius: 2px;
  background: var(--ef-surface, #141414);
  border: 1px solid var(--ef-line, #383838);
  box-shadow: none;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;

  .server-item {
    position: relative;
    border-radius: 2px;
    background: var(--ef-surface-raised, #1f1f1f);
    border: 1px solid var(--ef-line, #383838);
    padding-left: 24px;
    transition: border-color 0.2s ease, background 0.2s ease;

    &::before {
      content: '';
      position: absolute;
      left: 9px;
      top: 15px;
      width: 6px;
      height: 6px;
      background: #00d872;
      box-shadow: 0 0 0 3px rgba(0, 216, 114, 0.18);
    }

    &:hover {
      background: rgba(255, 250, 0, 0.08);
      border-color: var(--ef-signal, #fffa00);
    }
  }

  .server-name {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-weight: 800;
    letter-spacing: 0.02em;
    color: var(--ef-ink, #fafafa);
  }

  .server-host {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    font-size: 11px;
    letter-spacing: 0.06em;
    color: var(--ef-ink-muted, #626262);
  }

  .server-online {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    color: #00d872;
  }

  .server-peak {
    font-family: var(--ef-mono, 'Space Grotesk', 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace);
    color: var(--ef-ink-dim, #b3b3b3);
  }
}
</style>
