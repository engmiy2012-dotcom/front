<template>
    <div v-if="open" class="modal-overlay" @click.self="handleCancel">
        <div class="modal-card price-adjust-modal">
            <div class="modal-header">
                <h3>Adjust Price</h3>
                <button class="modal-close" @click="handleCancel">&times;</button>
            </div>

            <div class="modal-body">
                <div v-if="item" class="product-info">
                    <div class="product-name">{{ item.title }}</div>
                    <div class="product-original">Original Price: €{{ fmt(item.originalPrice || item.price) }}</div>
                </div>

                <div class="form-group">
                    <label for="new-price">New Price (€)</label>
                    <input id="new-price" type="number" step="0.01" min="0" v-model.number="newPrice"
                        placeholder="Enter new price">
                </div>

                <div class="form-group">
                    <label for="price-note">Reason for adjustment *</label>
                    <textarea id="price-note" v-model="note" placeholder="e.g. Damaged packaging, display item..."
                        rows="2" @keyup.enter.prevent="handleSubmit"></textarea>
                </div>

                <div class="price-preview" v-if="newPrice !== null && newPrice >= 0">
                    <div class="preview-label">New Price:</div>
                    <div class="preview-value">€{{ fmt(newPrice) }}</div>
                </div>
            </div>

            <div class="modal-footer">
                <button class="btn-secondary" @click="handleCancel">
                    Cancel
                </button>
                <button class="btn-primary" @click="handleSubmit" :disabled="newPrice === null || newPrice < 0 || !note.trim()">
                    Apply Price
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
    open: Boolean,
    item: Object
})

const emit = defineEmits(['update:open', 'apply', 'cancel'])

const newPrice = ref(null)
const note = ref('')

watch(() => props.open, (isOpen) => {
    if (isOpen && props.item) {
        newPrice.value = props.item.adjustedPrice != null ? props.item.adjustedPrice : props.item.price
        note.value = props.item.priceAdjustNote || ''
    }
})

const fmt = (n) => {
    if (n === null || n === undefined || isNaN(n)) return '0.00'
    return parseFloat(n).toFixed(2)
}

const handleSubmit = () => {
    if (newPrice.value === null || newPrice.value < 0 || !note.value.trim()) return
    emit('apply', { price: newPrice.value, note: note.value.trim() })
    emit('update:open', false)
}

const handleCancel = () => {
    emit('cancel')
    emit('update:open', false)
}
</script>

<style>
/* All styles moved to global styles.css */
</style>
