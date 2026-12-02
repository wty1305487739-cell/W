<script setup>
import{ref,onMounted,onBeforeUnmount,watch}from'vue';import{init,use}from'echarts/core';import{LineChart,BarChart,PieChart}from'echarts/charts';import{GridComponent,TooltipComponent,LegendComponent,TitleComponent,AriaComponent}from'echarts/components';import{CanvasRenderer}from'echarts/renderers';
use([LineChart,BarChart,PieChart,GridComponent,TooltipComponent,LegendComponent,TitleComponent,AriaComponent,CanvasRenderer]);
const props=defineProps({option:Object,label:String}),emit=defineEmits(['select']);const root=ref(null),failed=ref(false);let chart,observer;
function render(){try{chart?.dispose();chart=init(root.value,null,{renderer:'canvas'});chart.setOption({...props.option,aria:{enabled:true},animation:!matchMedia('(prefers-reduced-motion: reduce)').matches,animationDuration:360});chart.on('click',e=>emit('select',{key:e.data?.key,name:e.name,value:e.value}));failed.value=false;}catch{failed.value=true;}}
onMounted(()=>{render();observer=new ResizeObserver(()=>chart?.resize());observer.observe(root.value);});watch(()=>props.option,()=>{if(chart)chart.setOption(props.option,true);else render();});onBeforeUnmount(()=>{observer?.disconnect();chart?.dispose();});
</script>
<template><div class="work-chart" role="img" :aria-label="label"><div ref="root" class="work-chart-canvas"></div><p v-if="failed" class="work-chart-failure">图表暂时未能显示，统计明细仍可查看。<button @click="render">重新显示</button></p></div></template>
