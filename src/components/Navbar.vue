<script setup>
import { computed } from 'vue';
import { Fuel, ScanLine, BarChart3, History, BookOpen, Settings, ChevronDown } from 'lucide-vue-next';

const props = defineProps({
  activeTab: { type: String, default: 'scanner' },
  savedCount: { type: Number, default: 0 },
  hasApiKey: { type: Boolean, default: false },
  currentEngine: { type: String, default: 'paddleocr' },
  activeUser: { type: Object, default: () => null },
  fuelPriceStatus: { type: Object, default: () => ({ mode: 'bawaan', label: 'Harga bawaan', updatedAt: '' }) },
  isUpdatingPrices: { type: Boolean, default: false }
});

defineEmits(['change-tab', 'open-api-modal', 'open-samples-modal', 'open-users-modal', 'refresh-fuel-price']);

const priceDateLabel = computed(() => {
  const raw = props.fuelPriceStatus?.updatedAt;
  if (!raw) return '-';
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
});
</script>

<template>
  <header class="nav-container">
    <div class="nav-inner">
      <!-- Brand -->
      <div class="brand" @click="$emit('change-tab', 'scanner')">
        <div class="brand-icon-wrapper">
          <Fuel :size="20" stroke-width="2.5" />
        </div>
        <div class="brand-text">
          <h1 class="brand-title">FuelScan</h1>
          <span class="brand-subtitle">Nota BBM</span>
        </div>
      </div>

      <!-- Navigation Pills -->
      <nav class="nav-tabs">
        <button
          :class="['nav-tab', { active: activeTab === 'scanner' }]"
          @click="$emit('change-tab', 'scanner')"
        >
          <Fuel :size="16" stroke-width="2" />
          <span>Pindai</span>
        </button>

        <button
          :class="['nav-tab', { active: activeTab === 'history' }]"
          @click="$emit('change-tab', 'history')"
        >
          <History :size="16" stroke-width="2" />
          <span>Riwayat</span>
          <span v-if="savedCount > 0" class="tab-badge">{{ savedCount }}</span>
        </button>

        <button
          :class="['nav-tab', { active: activeTab === 'analytics' }]"
          @click="$emit('change-tab', 'analytics')"
        >
          <BarChart3 :size="16" stroke-width="2" />
          <span>Ringkasan</span>
        </button>
      </nav>

      <!-- User & Settings -->
      <div class="nav-actions">
        <!-- User Profile Button -->
        <button class="user-btn" @click="$emit('open-users-modal')" title="Ganti pengguna">
          <span class="user-avatar" :style="{ background: activeUser?.avatarColor || '#c62828' }">
            {{ activeUser?.name?.charAt(0) || '?' }}
          </span>
          <div class="user-info">
            <span class="user-name">{{ activeUser?.name || 'Pilih pengguna' }}</span>
            <span class="user-role">{{ activeUser?.department || 'Belum dipilih' }}</span>
          </div>
          <ChevronDown :size="14" class="user-chevron" />
        </button>

        <!-- OCR Engine Indicator -->
        <button class="engine-btn" @click="$emit('open-api-modal')" title="Pengaturan pemindaian">
          <Settings :size="16" stroke-width="2" />
          <span class="engine-label">Pengaturan</span>
        </button>

        <!-- Samples Button -->
        <button class="icon-btn" @click="$emit('open-samples-modal')" title="Lihat contoh nota" aria-label="Lihat contoh nota">
          <BookOpen :size="18" stroke-width="2" />
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.nav-container {
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid var(--border-color);
  background: #fff;
}

.nav-inner {
  max-width: 1480px;
  margin: 0 auto;
  padding: 0 32px;
  display: flex;
  align-items: center;
  gap: 34px;
  min-height: 68px;
}

/* Brand */
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.brand:hover {
  opacity: 0.9;
}

.brand-icon-wrapper {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--fuel-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: none;
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-title {
  font-size: 1rem;
  font-weight: 800;
  color: #202124;
  letter-spacing: -0.035em;
  line-height: 1;
  margin: 0;
}

.brand-subtitle {
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-muted);
}

/* Navigation Tabs */
.nav-tabs {
  display: flex;
  align-self: stretch;
  gap: 5px;
  padding: 0;
  background: transparent;
  border: 0;
  flex: 1;
  max-width: 440px;
}

.nav-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 15px;
  border-radius: 0;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
  transition: color 140ms ease, border-color 140ms ease;
  position: relative;
  border-bottom: 2px solid transparent;
}

.nav-tab:hover:not(.active) {
  color: #242424;
}

.nav-tab.active {
  color: var(--fuel-primary);
  border-bottom-color: var(--fuel-primary);
}

.tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: var(--fuel-subtle);
  color: var(--fuel-text);
  border-radius: var(--radius-full);
  font-size: 0.7rem;
  font-weight: 700;
}

/* Actions */
.nav-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

/* User Button */
.user-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 9px 5px 5px;
  border-radius: var(--radius-sm);
  border: 1px solid transparent;
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: none;
}

.user-btn:hover {
  border-color: var(--border-color);
  background: #fafafa;
}

.user-avatar {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: 700;
  font-size: 0.9rem;
  flex-shrink: 0;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: left;
}

.user-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--text-primary);
  line-height: 1;
  letter-spacing: -0.01em;
}

.user-role {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  line-height: 1;
}

.user-chevron {
  color: var(--text-muted);
  flex-shrink: 0;
}

/* Engine Button */
.engine-btn {
  display: flex;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: white;
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: none;
}

.engine-btn:hover {
  border-color: #d5aaaa;
  background: #fffafa;
  color: var(--fuel-primary);
}

.engine-label {
  letter-spacing: -0.01em;
}

/* Icon Button */
.icon-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  background: white;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: none;
}

.icon-btn:hover {
  border-color: var(--border-hover);
  background: #f7f7f7;
  color: var(--text-primary);
}

@media (max-width: 1080px) {
  .nav-inner {
    gap: 18px;
    padding: 0 22px;
  }
  
  .user-info {
    display: none;
  }

  .user-chevron {
    display: none;
  }

}

@media (max-width: 768px) {
  .nav-inner {
    flex-wrap: wrap;
    gap: 0 10px;
    padding: 10px 14px 0;
  }

  .brand-text {
    display: flex;
  }

  .brand-subtitle {
    display: none;
  }

  .nav-actions {
    gap: 5px;
  }

  .user-btn {
    padding-right: 5px;
  }

  .user-info,
  .user-chevron {
    display: none;
  }

  .engine-btn {
    width: 36px;
    height: 36px;
    justify-content: center;
    padding: 0;
  }

  .engine-label {
    display: none;
  }

  .nav-tabs {
    order: 3;
    flex: 0 0 100%;
    max-width: none;
    min-height: 46px;
    margin-top: 8px;
  }

  .nav-tab {
    padding: 0 10px;
    font-size: 0.8rem;
  }
}
</style>
