<script setup>
import { computed } from 'vue';
import { Fuel, Sparkles, History, Key, BookOpen, Bot, Cpu, ChevronDown, User } from 'lucide-vue-next';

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
          <span class="brand-subtitle">SPBU Scanner</span>
        </div>
      </div>

      <!-- Navigation Pills -->
      <nav class="nav-tabs">
        <button
          :class="['nav-tab', { active: activeTab === 'scanner' }]"
          @click="$emit('change-tab', 'scanner')"
        >
          <Fuel :size="16" stroke-width="2" />
          <span>Scan</span>
        </button>

        <button
          :class="['nav-tab', { active: activeTab === 'history' }]"
          @click="$emit('change-tab', 'history')"
        >
          <History :size="16" stroke-width="2" />
          <span>History</span>
          <span v-if="savedCount > 0" class="tab-badge">{{ savedCount }}</span>
        </button>

        <button
          :class="['nav-tab', { active: activeTab === 'analytics' }]"
          @click="$emit('change-tab', 'analytics')"
        >
          <Sparkles :size="16" stroke-width="2" />
          <span>Stats</span>
        </button>
      </nav>

      <!-- User & Settings -->
      <div class="nav-actions">
        <!-- User Profile Button -->
        <button class="user-btn" @click="$emit('open-users-modal')" title="Switch User">
          <span class="user-avatar" :style="{ background: activeUser?.avatarColor || '#2563eb' }">
            {{ activeUser?.name?.charAt(0) || 'U' }}
          </span>
          <div class="user-info">
            <span class="user-name">{{ activeUser?.name || 'User' }}</span>
            <span class="user-role">{{ activeUser?.department || 'Driver' }}</span>
          </div>
          <ChevronDown :size="14" class="user-chevron" />
        </button>

        <!-- OCR Engine Indicator -->
        <button class="engine-btn" @click="$emit('open-api-modal')" title="OCR Settings">
          <Cpu v-if="currentEngine === 'paddleocr'" :size="16" stroke-width="2" />
          <Bot v-else :size="16" stroke-width="2" />
          <span class="engine-label">
            {{ currentEngine === 'paddleocr' ? 'Paddle' : 'Tesseract' }}
          </span>
        </button>

        <!-- Samples Button -->
        <button class="icon-btn" @click="$emit('open-samples-modal')" title="Sample Receipts">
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
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border-bottom: 1.5px solid var(--border-light);
  padding: 12px 0;
  box-shadow: 0 1px 0 rgba(26, 31, 54, 0.04);
}

.nav-inner {
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 24px;
  display: flex;
  align-items: center;
  gap: 40px;
}

/* Brand */
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  flex-shrink: 0;
  transition: opacity 0.2s ease;
}

.brand:hover {
  opacity: 0.8;
}

.brand-icon-wrapper {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-md);
  background: linear-gradient(135deg, var(--fuel-primary) 0%, var(--fuel-hover) 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.brand-title {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--text-primary);
  letter-spacing: -0.03em;
  line-height: 1;
  margin: 0;
}

.brand-subtitle {
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

/* Navigation Tabs */
.nav-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--bg-subtle);
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border-light);
  flex: 1;
  max-width: 480px;
}

.nav-tab {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: var(--radius-md);
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  letter-spacing: -0.01em;
}

.nav-tab:hover:not(.active) {
  background: rgba(255, 255, 255, 0.5);
  color: var(--text-primary);
}

.nav-tab.active {
  background: white;
  color: var(--fuel-primary);
  box-shadow: 0 2px 8px rgba(26, 31, 54, 0.08);
}

.tab-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  background: var(--fuel-primary);
  color: white;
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
  padding: 6px 12px 6px 6px;
  border-radius: var(--radius-lg);
  border: 1.5px solid var(--border-color);
  background: white;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-xs);
}

.user-btn:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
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
  padding: 10px 14px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border-color);
  background: white;
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-xs);
}

.engine-btn:hover {
  border-color: var(--fuel-primary);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}

.engine-label {
  letter-spacing: -0.01em;
}

/* Icon Button */
.icon-btn {
  width: 42px;
  height: 42px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border-color);
  background: white;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: var(--shadow-xs);
}

.icon-btn:hover {
  border-color: var(--border-hover);
  color: var(--text-primary);
  box-shadow: var(--shadow-sm);
  transform: translateY(-1px);
}

/* Responsive */
@media (max-width: 1024px) {
  .nav-inner {
    gap: 20px;
  }
  
  .user-info {
    display: none;
  }

  .user-chevron {
    display: none;
  }

  .engine-label {
    display: none;
  }
}

@media (max-width: 768px) {
  .nav-tabs {
    max-width: 100%;
  }

  .nav-tab span {
    display: none;
  }

  .brand-text {
    display: none;
  }

  .nav-inner {
    gap: 12px;
  }
}
</style>
