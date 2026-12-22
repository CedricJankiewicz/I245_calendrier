<script setup>

</script>

<template>
  <div class="container border border-2 rounded-3 shadow-lg p-3">
    <div class="row g-2">
      <div class="col-2" v-for="index in 24" :key="index">
        <button class="square border border-2 rounded-3 shadow-lg fs-1" @click="console.log(index)">
          {{ index }}
        </button>
      </div>
    </div>
  </div>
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