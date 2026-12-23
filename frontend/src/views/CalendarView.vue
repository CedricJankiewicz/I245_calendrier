<script setup>
import { ref } from "vue";
import BoxInsideOverlay from "@/components/BoxInsideOverlay.vue";

const show_overlay = ref(false);
const current_box = ref({title:"None", text:"None"});

function open_box(index){
  show_overlay.value = true
  current_box.value = {
    title:"Title "+index,
    text:"Lorem ipsum dolor sit amet, consectetur adipiscing elit. In quam metus, condimentum quis aliquam vitae, accumsan imperdiet arcu. Vestibulum aliquam non leo sed porttitor. Vivamus hendrerit erat sed ligula interdum, id sagittis neque ullamcorper. Suspendisse bibendum sem ut interdum vulputate."
  }
}

</script>

<template>
  <!--
  aide de l'ia pour la mise en forme (style)
  aide de l'ia sur l'overlay
-->
  <div class="container border border-2 rounded-3 shadow-lg p-3">
    <div class="row g-2">
      <div class="col-2" v-for="index in 24" :key="index">
        <button class="square border border-2 rounded-3 shadow-lg fs-1" @click="open_box(index)">
          {{ index }}
        </button>
      </div>
    </div>
  </div>
  <box-inside-overlay v-if="show_overlay" :content="current_box" @close-overlay="show_overlay = false"></box-inside-overlay>
</template>

<style scoped>
  .square {
    aspect-ratio: 1 / 1;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
  }
</style>