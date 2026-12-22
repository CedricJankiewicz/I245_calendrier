<script setup>
const props = defineProps({
  content: {},
});
</script>

<template>
  <!--
    aide de l'ia pour la mise en forme (style)
  -->
  <div class="overlay">
    <div class="overlay-content">
      <div class="container bg-white border border-2 rounded-3 shadow-lg p-4 row">
        <div class="col-8">
          <div class="d-flex align-items-center justify-content-between mb-3">

            <button
                class="btn-close border-black border border-2 rounded-3"
                @click="$emit('close-overlay', false)"
            ></button>

            <div class="fs-1">
              {{ content.title }}
            </div>

          </div>

          <div class="fs-3">
            {{ content.text }}
          </div>

        </div>
        <div class="col-4 border border-2 rounded-3 fs-1 flex-grow-1 align-content-center">
          <div class="text-center">
            WIP images/vidéo
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 9999;

  display: flex;
  justify-content: center;
  align-items: center;
}
.square {
  aspect-ratio: 1 / 1;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>