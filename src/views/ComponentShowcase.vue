<template>
  <div class="showcase">
    <TopBar
      title="Component Showcase"
      subtitle="Design System Demo"
      :show-back="true"
      :show-cart="true"
      :show-logout="true"
      :cart-count="3"
      @back-click="handleBack"
      @cart-click="handleCart"
      @logout-click="handleLogout"
    />

    <div class="showcase-content">
      <!-- Buttons -->
      <section class="showcase-section">
        <h2 class="showcase-title">Buttons</h2>
        <div class="showcase-grid">
          <Card padding="md">
            <h3>Variants</h3>
            <div class="flex-col gap-3">
              <Button variant="primary">Primary Button</Button>
              <Button variant="secondary">Secondary Button</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="danger">Danger Button</Button>
            </div>
          </Card>

          <Card padding="md">
            <h3>Sizes</h3>
            <div class="flex-col gap-3">
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
              <Button size="xl">Extra Large</Button>
            </div>
          </Card>

          <Card padding="md">
            <h3>States</h3>
            <div class="flex-col gap-3">
              <Button :loading="true">Loading</Button>
              <Button :disabled="true">Disabled</Button>
              <Button full-width>Full Width</Button>
            </div>
          </Card>
        </div>
      </section>

      <!-- Badges -->
      <section class="showcase-section">
        <h2 class="showcase-title">Badges</h2>
        <Card padding="md">
          <div class="flex gap-3" style="flex-wrap: wrap;">
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="danger">Danger</Badge>
            <Badge variant="info">Info</Badge>
            <Badge variant="neutral">Neutral</Badge>
            <Badge variant="success" :dot="true">With Dot</Badge>
            <Badge variant="danger" size="sm">Small</Badge>
          </div>
        </Card>
      </section>

      <!-- Cards -->
      <section class="showcase-section">
        <h2 class="showcase-title">Cards</h2>
        <div class="showcase-grid">
          <Card padding="md">
            <template #header>Card with Header</template>
            This is a card with header and footer.
            <template #footer>
              <Button size="sm">Action</Button>
            </template>
          </Card>

          <Card padding="md" :hoverable="true">
            <h3>Hoverable Card</h3>
            <p>This card has hover effects.</p>
          </Card>

          <Card padding="md" :clickable="true" @click="handleCardClick">
            <h3>Clickable Card</h3>
            <p>Click me!</p>
          </Card>
        </div>
      </section>

      <!-- Inputs -->
      <section class="showcase-section">
        <h2 class="showcase-title">Inputs</h2>
        <div class="showcase-grid">
          <Card padding="md">
            <Input
              v-model="inputValue"
              label="Basic Input"
              placeholder="Enter text..."
              hint="This is a hint text"
            />
          </Card>

          <Card padding="md">
            <Input
              v-model="inputValue"
              label="With Icons"
              placeholder="Search..."
              prefix-icon="🔍"
              :clearable="true"
            />
          </Card>

          <Card padding="md">
            <Input
              v-model="inputValue"
              label="Required Field"
              placeholder="Required..."
              :required="true"
              error="This field is required"
            />
          </Card>
        </div>
      </section>

      <!-- Spinners -->
      <section class="showcase-section">
        <h2 class="showcase-title">Spinners</h2>
        <Card padding="md">
          <div class="flex gap-6 items-center">
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
            <Spinner size="xl" text="Loading..." />
          </div>
        </Card>
      </section>

      <!-- Icons -->
      <section class="showcase-section">
        <h2 class="showcase-title">Icons</h2>
        <Card padding="md">
          <div class="flex gap-4" style="flex-wrap: wrap;">
            <Icon name="cart" :size="32" />
            <Icon name="home" :size="32" />
            <Icon name="search" :size="32" />
            <Icon name="close" :size="32" />
            <Icon name="check" :size="32" />
            <Icon name="plus" :size="32" />
            <Icon name="minus" :size="32" />
            <Icon name="user" :size="32" />
            <Icon name="logout" :size="32" />
            <Icon name="scan" :size="32" />
            <Icon name="alert" :size="32" />
            <Icon name="info" :size="32" />
          </div>
        </Card>
      </section>

      <!-- Modal -->
      <section class="showcase-section">
        <h2 class="showcase-title">Modal</h2>
        <Card padding="md">
          <div class="flex gap-3">
            <Button @click="showModal = true">Open Modal</Button>
            <Button @click="showLargeModal = true">Large Modal</Button>
          </div>
        </Card>
      </section>

      <!-- Utilities -->
      <section class="showcase-section">
        <h2 class="showcase-title">Utility Classes</h2>
        <div class="showcase-grid">
          <Card padding="md">
            <h3>Skeleton Loading</h3>
            <div class="skeleton" style="height: 20px; border-radius: 4px;"></div>
            <div class="skeleton" style="height: 20px; width: 80%; margin-top: 8px; border-radius: 4px;"></div>
          </Card>

          <Card padding="md">
            <h3>Touch Feedback</h3>
            <div class="touch-feedback" style="padding: 16px; background: var(--gray-100); border-radius: 8px; text-align: center;">
              Tap me!
            </div>
          </Card>
        </div>
      </section>
    </div>

    <!-- Bottom Navigation -->
    <BottomBar
      :items="navItems"
      @navigate="handleNavigate"
    />

    <!-- Modals -->
    <Modal
      v-model:show="showModal"
      title="Example Modal"
      size="md"
    >
      <p>This is a modal dialog. You can put any content here.</p>
      <template #footer>
        <Button variant="secondary" @click="showModal = false">Cancel</Button>
        <Button variant="primary" @click="showModal = false">Confirm</Button>
      </template>
    </Modal>

    <Modal
      v-model:show="showLargeModal"
      title="Large Modal"
      size="lg"
    >
      <p>This is a larger modal with more content.</p>
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
      <template #footer>
        <Button variant="secondary" @click="showLargeModal = false">Close</Button>
      </template>
    </Modal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Button, Badge, Card, Modal, Input, Spinner, Icon } from '../components/common'
import { TopBar, BottomBar } from '../components/layout'

const inputValue = ref('')
const showModal = ref(false)
const showLargeModal = ref(false)

const navItems = ref([
  { name: 'shop', label: 'Shop', icon: 'home', active: true },
  { name: 'cart', label: 'Cart', icon: 'cart', badge: 3 },
  { name: 'history', label: 'History', icon: 'search' },
  { name: 'profile', label: 'Profile', icon: 'user' }
])

const handleBack = () => {
  console.log('Back clicked')
}

const handleCart = () => {
  console.log('Cart clicked')
}

const handleLogout = () => {
  console.log('Logout clicked')
}

const handleCardClick = () => {
  alert('Card clicked!')
}

const handleNavigate = (name) => {
  console.log('Navigate to:', name)
  navItems.value = navItems.value.map(item => ({
    ...item,
    active: item.name === name
  }))
}
</script>

<style scoped>
.showcase {
  min-height: 100vh;
  background: var(--bg-secondary);
  padding-bottom: 80px; /* Space for bottom bar */
}

.showcase-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
}

.showcase-section {
  margin-bottom: var(--space-12);
}

.showcase-title {
  font-size: var(--text-2xl);
  font-weight: var(--font-bold);
  color: var(--text-primary);
  margin-bottom: var(--space-6);
}

.showcase-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: var(--space-4);
}

h3 {
  font-size: var(--text-lg);
  font-weight: var(--font-semibold);
  margin-bottom: var(--space-4);
}

p {
  color: var(--text-secondary);
  line-height: var(--leading-normal);
}

@media (min-width: 1024px) {
  .showcase-content {
    padding: var(--space-8) var(--space-6);
  }
}
</style>
