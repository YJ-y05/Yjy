<template>
  <div>
    <h1 class="homt_title" style="text-align: center;">
      <el-button :icon="ArrowLeft" @click="getPreYearData">上一年</el-button>
      &nbsp;&nbsp;&nbsp;&nbsp;
      <span>{{ year }}</span>
      <span>学员数量</span>
      &nbsp;&nbsp;&nbsp;&nbsp;
      <el-button @click="getNextYearData"><el-icon><ArrowRight /></el-icon>下一年</el-button>
    </h1>
    <div id="myChart" style="height: 500px;"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import * as echarts from 'echarts';
import { ArrowLeft } from '@element-plus/icons-vue';
import { reqStudentForYear } from "@/api/student/index"

const year = ref(new Date().getFullYear())

const getPreYearData = () => {
  year.value--
  drawChart()
}

const getNextYearData = () => {
  year.value++
  drawChart()
}

let myChart: echarts.ECharts | null = null

const drawChart = () => {
  reqStudentForYear(year.value).then(response => {
    const resp = response
    if (resp.status == 0) {
      const chartDom = document.getElementById('myChart')
      if (!chartDom) return
      if (myChart) {
        myChart.dispose()
      }
      myChart = echarts.init(chartDom)
      let dataArr = Array(12).fill(0)
      if (resp.data && resp.data.length) {
        resp.data.forEach(item => {
          dataArr[parseInt(item._id) - 1] = item.count
        })
      }
      const option = {
        xAxis: {
          type: 'category',
          data: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12']
        },
        yAxis: {
          type: 'value'
        },
        series: [
          {
            data: dataArr,
            type: 'bar'
          }
        ]
      };

      option && myChart!.setOption(option);
    }
  })
}
onMounted(() => {
  drawChart()
})
</script>

<style scoped></style>