<template>
  <div>
    <div class="toolbar">
      <el-button type="primary" @click="openCreate()">新增费用</el-button>
      <el-select v-model="filterType" placeholder="费用类型" clearable style="width: 140px; margin-left: 12px;">
        <el-option v-for="item in expenseTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
    </div>
    <el-table :data="filteredList" size="small" border>
      <el-table-column prop="vehicle" label="车辆" width="120">
        <template #default="{ row }">{{ row.vehicle?.plate_no || '-' }}</template>
      </el-table-column>
      <el-table-column prop="expense_type" label="费用类型" width="100">
        <template #default="{ row }">{{ expenseTypeText(row.expense_type) }}</template>
      </el-table-column>
      <el-table-column prop="amount" label="金额" width="100">
        <template #default="{ row }">¥{{ row.amount }}</template>
      </el-table-column>
      <el-table-column prop="date" label="日期" width="110">
        <template #default="{ row }">{{ fmtDate(row.date) }}</template>
      </el-table-column>
      <el-table-column prop="mileage" label="里程" width="100" />
      <el-table-column prop="dispatch_order" label="来源调度单" width="170">
        <template #default="{ row }">
          <el-tag v-if="row.dispatch_order" size="small" type="info">{{ row.dispatch_order.order_no }}</el-tag>
          <span v-else>-</span>
        </template>
      </el-table-column>
      <el-table-column prop="remark" label="备注" show-overflow-tooltip />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button size="small" text type="primary" @click="openEdit(row)">编辑</el-button>
          <el-button size="small" text type="danger" @click="remove(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑费用' : '新增费用'" width="480px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="车辆">
          <el-select v-model="form.vehicle_id" style="width: 100%" :disabled="isEdit">
            <el-option v-for="v in vehicles" :key="v.id" :label="v.plate_no" :value="v.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="费用类型">
          <el-select v-model="form.expense_type" style="width: 100%" :disabled="isEdit">
            <el-option v-for="item in expenseTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="金额"><el-input v-model="form.amount" type="number" /></el-form-item>
        <el-form-item label="日期">
          <el-date-picker v-model="form.date" type="date" value-format="YYYY-MM-DDTHH:mm:ss" style="width: 100%" />
        </el-form-item>
        <el-form-item label="里程"><el-input v-model="form.mileage" type="number" /></el-form-item>
        <el-form-item label="备注"><el-input v-model="form.remark" type="textarea" :rows="3" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">{{ isEdit ? '保存' : '新增' }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listExpenses, createExpense, updateExpense, deleteExpense } from '../api/expense.js'
import { listVehicles } from '../api/vehicle.js'

const list = ref([])
const vehicles = ref([])
const filterType = ref('')
const dialogVisible = ref(false)
const isEdit = ref(false)
const editId = ref(null)
const form = ref({})

const expenseTypeOptions = [
  { label: '加油', value: 'fuel' },
  { label: '维修', value: 'repair' },
  { label: '保险', value: 'insurance' },
  { label: '过路费', value: 'toll' },
  { label: '停车费', value: 'parking' },
  { label: '其他', value: 'other' },
]

const filteredList = computed(() => {
  if (!filterType.value) return list.value
  return list.value.filter(e => e.expense_type === filterType.value)
})

function expenseTypeText(t) {
  const item = expenseTypeOptions.find(o => o.value === t)
  return item ? item.label : t
}

function fmtDate(d) {
  if (!d) return '-'
  return d.split('T')[0]
}

async function load() {
  list.value = await listExpenses()
  vehicles.value = await listVehicles()
}

function openCreate() {
  isEdit.value = false
  editId.value = null
  form.value = {}
  dialogVisible.value = true
}

function openEdit(row) {
  isEdit.value = true
  editId.value = row.id
  form.value = { ...row }
  dialogVisible.value = true
}

async function submit() {
  if (isEdit.value) {
    const updateData = {}
    if (form.value.amount !== undefined && form.value.amount !== null) updateData.amount = form.value.amount
    if (form.value.date !== undefined) updateData.date = form.value.date
    if (form.value.mileage !== undefined && form.value.mileage !== null) updateData.mileage = form.value.mileage
    if (form.value.remark !== undefined) updateData.remark = form.value.remark
    await updateExpense(editId.value, updateData)
    ElMessage.success('更新成功')
  } else {
    await createExpense(form.value)
    ElMessage.success('新增成功')
  }
  dialogVisible.value = false
  await load()
}

async function remove(row) {
  await ElMessageBox.confirm('确认删除该费用记录？', '提示', { type: 'warning' })
  await deleteExpense(row.id)
  ElMessage.success('删除成功')
  await load()
}

onMounted(load)
</script>

<style scoped>
.toolbar { margin-bottom: 12px; }
</style>
