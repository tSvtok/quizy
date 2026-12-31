<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const transitionName = computed(() => {
  return (route.meta.transition as string) || 'fade';
});
</script>

<template>
  <div class="app">
    <RouterView v-slot="{ Component }">
      <Transition :name="transitionName" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </div>
</template>

<style src="./assets/theme.css"></style>
