<script setup>
import {roundedPaths} from '../../public/rounded-icons.js';
defineProps({name:String});
</script>
<template><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path :d="roundedPaths[name]||roundedPaths.list"/></svg></template>
