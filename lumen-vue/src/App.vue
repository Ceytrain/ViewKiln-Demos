<script setup lang="ts">
import { ref } from "vue";
import base from "./base.svg";
import ice from "./ice.svg";
import amber from "./amber.svg";
import "./style.css";

const level = ref(72);
const warm = ref(false);
const on = ref(true);
</script>

<template>
  <main>
    <div class="brand">ViewKiln</div>
    <div class="tag badge">LIGHT STUDIO</div>
    <img class="plate base" :src="base" alt="" />
    <div class="lights" :style="{ display: on ? 'block' : 'none' }">
      <div class="layer l0" :style="{ display: level > 0 ? 'block' : 'none' }">
        <img class="plate" :src="ice" :style="{ display: !warm ? 'block' : 'none' }" alt="" />
        <img class="plate" :src="amber" :style="{ display: warm ? 'block' : 'none' }" alt="" />
      </div>
      <div class="layer l1" :style="{ display: level > 33 ? 'block' : 'none' }">
        <img class="plate" :src="ice" :style="{ display: !warm ? 'block' : 'none' }" alt="" />
        <img class="plate" :src="amber" :style="{ display: warm ? 'block' : 'none' }" alt="" />
      </div>
      <div class="layer l2" :style="{ display: level > 66 ? 'block' : 'none' }">
        <img class="plate" :src="ice" :style="{ display: !warm ? 'block' : 'none' }" alt="" />
        <img class="plate" :src="amber" :style="{ display: warm ? 'block' : 'none' }" alt="" />
      </div>
    </div>
    <div class="tag caption" :style="{ display: on ? 'block' : 'none' }">POWER ON</div>
    <div class="tag caption" :style="{ display: !on ? 'block' : 'none' }">POWER OFF</div>
    <div class="title">Lumen</div>
    <div class="tag label">BRIGHTNESS</div>
    <div class="number">{{ level }}</div>
    <div class="unit">%</div>
    <div class="slider">
      <div class="track"><div class="fill" :style="{ transform: 'scaleX(' + Math.min(1, Math.max(0, level / 100)) + ')' }"></div></div>
      <input aria-label="Brightness" type="range" min="0" max="100" step="1" v-model.number="level" />
    </div>
    <button class="cool" @click="warm = false">Glacier</button>
    <button class="warm" @click="warm = true">Sunset</button>
    <button class="power" @click="on = !on">Power</button>
  </main>
</template>
