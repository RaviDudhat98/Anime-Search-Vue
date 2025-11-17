<template>
  <v-card>
    <v-tabs v-model="tab" @update:model-value="tabChange">
      <v-tab v-for="(tab, indx) in tabs" :key="indx" :value="tab">{{ tab }}</v-tab>
    </v-tabs>

    <v-tabs-window v-model="tab">
      <v-tabs-window-item v-for="(tab, indx) in tabs" :key="indx" :value="tab">
        <v-container fluid>
          <div v-if="loading">
            <v-skeleton-loader type="table"></v-skeleton-loader>
          </div>
          <div v-else>
            <v-container class="mb-6">
              <v-row no-gutters>
                <v-col cols="3">
                  <v-select
                    label="Select Anime Type"
                    density="compact"
                    v-model="animeType"
                    :items="animeTypes"
                    clearable
                    variant="outlined"
                    @update:model-value="filterByType"
                  ></v-select>
                </v-col>
                <v-col cols="7">
                  <v-text-field
                    variant="outlined"
                    density="compact"
                    :disabled="loading"
                    :loading="loading"
                    v-model.trim="searchText"
                    clearable
                    @input="searchAnime"
                    label="Search Anime"
                    prepend-inner-icon="mdi-magnify"
                    class="ml-3"
                  >
                  </v-text-field>
                </v-col>
                <v-col cols="2" class="justify-self-center">
                  <v-btn
                    v-if="hasFilter"
                    :disabled="loading"
                    :loading="loading"
                    variant=""
                    class="cursor-pointer ml-2"
                    @click="clearFilters"
                    icon="mdi-delete"
                    color="red"
                    density="compact"
                  >
                  </v-btn>
                </v-col>
              </v-row>
              <v-btn
                :disabled="loading"
                :loading="loading"
                class="cursor-pointer"
                @click="sortBy('title')"
              >
                Sort By Title
              </v-btn>
              <v-btn
                :disabled="loading"
                :loading="loading"
                color="deep-purple accent-4 text-black hover:bg-white accent-4 cursor-pointer ml-2"
                @click="sortBy('rank')"
              >
                Sort By Rank
              </v-btn>
            </v-container>

            <v-table fixed-header height="370px" striped="even">
              <thead>
                <tr>
                  <th class="text-left" v-for="col in getColumns" :key="col.title">
                    {{ col.title }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <template v-if="getList.length == 0">
                  <tr>
                    <td :colspan="getColumns.length">
                      <div class="flex! justify-center">No Data Found</div>
                    </td>
                  </tr>
                </template>

                <tr v-for="item in getList" :key="item.name">
                  <td>
                    <div class="d-flex align-center">
                      <div>
                        <span class="w-fit pa-2">
                          <v-img
                            :src="item.images?.jpg?.small_image_url"
                            alt="anime logo"
                            cover
                            class="rounded-full"
                            width="60"
                            height="60"
                            aspect-ratio="16/9"
                          ></v-img>
                        </span>
                      </div>
                      <div class="flex h-full items-center ml-3">
                        <div>
                          <strong> {{ item.title }} </strong>
                        </div>
                        <div>
                          <span class="opacity-85 text-red"> Episodes : {{ item.episodes }}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>{{ item.rank }}</td>
                  <td>{{ item.type }}</td>
                  <td>{{ item.status }}</td>
                  <td>
                    {{ item.aired.prop.from.day }} - {{ item.aired.prop.from.month }} -
                    {{ item.aired.prop.from.year }}
                  </td>
                  <td>
                    {{ item.aired.prop.to.day }} - {{ item.aired.prop.to.month }} -
                    {{ item.aired.prop.to.year }}
                  </td>
                </tr>
              </tbody>
              <div class="flex gap-px ma-2">
                <v-btn
                  :disabled="loading || page === 1"
                  :loading="loading"
                  color="deep-purple accent-4 text-black hover:bg-white accent-4 cursor-pointer ml-2"
                  @click="page = 1"
                >
                  First
                </v-btn>
                <v-btn
                  :disabled="loading"
                  :loading="loading"
                  color="deep-purple accent-4 text-black hover:bg-white accent-4 cursor-pointer ml-2"
                  @click="page -= 1"
                >
                  Previous
                </v-btn>
                <v-btn
                  v-for="(p, idx) in totalPage"
                  :key="idx"
                  color="deep-purple accent-4 text-black hover:bg-white accent-4 cursor-pointer ml-2"
                  @click="page = p"
                >
                  {{ p }}
                </v-btn>
                <v-btn
                  :disabled="loading"
                  :loading="loading"
                  color="deep-purple accent-4 text-black hover:bg-white accent-4 cursor-pointer ml-2"
                  @click="page++"
                >
                  Next
                </v-btn>
                <v-btn
                  :disabled="loading"
                  :loading="loading"
                  color="deep-purple accent-4 text-black hover:bg-white accent-4 cursor-pointer ml-2"
                  @click="page = lastPage"
                >
                  Last
                </v-btn>
              </div>
            </v-table>
          </div>
        </v-container>
      </v-tabs-window-item>
    </v-tabs-window>
  </v-card>
</template>

<script setup>
import axios from 'axios'
import { computed, ref } from 'vue'

const animeTypes = ref(['TV', 'Movie', 'Special', 'OVA', 'ONA', 'Music'])
let defaultParams = ref('?sort=desc&limit=5')
let animeType = ref(null)
let tab = ref(null)
let tabs = ref(['All', 'Airing', 'Complete', 'Upcoming'])
let searchText = ref('')
let loading = ref(false)
let animeList = ref([])
const getColumns = ref([
  {
    title: 'Name',
  },
  {
    title: 'Rank',
  },
  {
    title: 'Type',
  },
  {
    title: 'Status',
  },
  {
    title: 'Start Date',
  },
  {
    title: 'End Date',
  },
])
const page = ref(1)
const totalPage = ref(1)
const lastPage = ref(1)

const animeTypeQueryByTabs = ref({
  All: '',
  Airing: '?status=airing',
  Complete: '?status=complete',
  Upcoming: '?status=upcoming',
})

const hasFilter = computed(() => {
  return searchText.value || animeType.value
})

const resetFilters = () => {
  searchText.value = ''
  animeType.value = null
}

const clearFilters = async () => {
  resetFilters()
  await fetchAnimeList('?' + animeTypeQueryByTabs.value[tab.value].replace('?', ''))
}
const searchAnime = () => {
  setTimeout(async () => {
    if (searchText.value.length > 3) {
      let existingQuery = `?q=${searchText.value}&${animeTypeQueryByTabs.value[tab.value]?.replace('?', '')}`
      let query = animeType.value
        ? `${existingQuery}&type=${animeType.value?.toLowerCase()}`
        : existingQuery
      await fetchAnimeList(query)
    }
  }, 500)
}

const filterByType = async () => {
  let existingQuery = `?type=${animeType.value.toLowerCase()}&${animeTypeQueryByTabs.value[tab.value]?.replace('?', '')}`
  let query = searchText.value ? `${existingQuery}&q=${searchText.value}` : existingQuery
  await fetchAnimeList(query)
}

const sortBy = async (sort) => {
  resetFilters()
  tab.value === 'All'
    ? await fetchAnimeList(`?sort=desc&order_by=${sort}`)
    : await fetchAnimeList(
        `?sort=desc&order_by=${sort}&${animeTypeQueryByTabs.value[tab.value]?.replace('?', '')}`,
      )
}

const tabChange = async (newTab) => {
  resetFilters()
  newTab === 'All'
    ? await fetchAnimeList()
    : await fetchAnimeList('?' + animeTypeQueryByTabs.value[newTab].replace('?', ''))
}

const getList = computed(() => {
  return animeList.value
})

const fetchAnimeList = (params = defaultParams.value) => {
  loading.value = true
  axios
    .get(`https://api.jikan.moe/v4/anime${params}`)
    .then((res) => {
      animeList.value = res.data.data
    })
    .catch((err) => {
      console.log(err)
      throw err
    })
    .finally(() => {
      loading.value = false
    })
}
</script>
