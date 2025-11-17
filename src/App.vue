<script setup>
import AnimeList from './components/AnimeList.vue'
</script>

<template>
  <v-app>
    <v-main>
      <!-- <header> -->
      <h2 class="ma-2 title text-center w-full">Anime List</h2>
      <!-- </header> -->
      <div class="wrapper">
        <AnimeList />
      </div>
    </v-main>
  </v-app>
</template>

<style scoped>
header {
  line-height: 1.5;
  max-height: 100vh;
}

.title {
  color: #000;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  header {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }
}
</style>
