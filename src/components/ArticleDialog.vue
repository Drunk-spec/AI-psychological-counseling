<template>
    <el-dialog
        :title="isEdit ? '编辑文章' : '新增文章'"
        v-model="dialogVisible"
        width="50%"
        @close="handleClose"
    >
    <el-form :model="formData" :rules="rules" ref="formRef" label-width="120px">
        <el-form-item label="文章标题" prop="title">
            <el-input v-model="formData.title" placeholder="请输入文章标题" maxlength="200" show-word-limit clearable/>
        </el-form-item>
        <el-form-item label="所属分类" prop="categoryId">
            <el-select v-model="formData.categoryId" placeholder="请选择分类">
                <el-option v-for="item in props.categories" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
        </el-form-item>
        <el-form-item label="文章摘要" prop="summary">
            <el-input type="textarea" v-model="formData.summary" placeholder="请输入文章摘要" maxlength="2000" show-word-limit :rows="4" />
        </el-form-item>
        <el-form-item label="标签" prop="tags">
            <el-select v-model="formData.tagArray" placeholder="请选择标签" filterable multiple >
                <el-option v-for="item in commonTags" :key="item" :label="item" :value="item" />
            </el-select>
        </el-form-item>
        <el-form-item label="封面图片">
            <div class="cover-upload">
                <el-upload
                class="avatar-uploader"
                action="#"
                :before-upload="beforeUpload"
                :http-request="handleUploadRequest"
                accept="image/*"
                :show-file-list="false"
            >
                <div v-if="!imgUrl" class="cover-placeholder">
                    <p>点击上传封面</p>
                </div>
                <img v-else :src="imgUrl" alt="封面图片" />
                </el-upload>
                <div class="cover-remove">
                    <el-button v-if="imgUrl" type="danger" size="small" @click="handleRemove">移除封面</el-button>
                </div>
            </div>
        </el-form-item>
        <el-form-item label="文章内容" prop="content">
            <RichTextEditor 
            v-model="formData.content" 
            placeholder="请输入文章内容"
            :maxCharcount="5000"
            @change="handleContentChange"
            @create="handleEditorCreated"
            min-height="400px"
        />
        </el-form-item>
        </el-form>
        <div v-if="btnPreview">
            <h3>内容预览</h3>
            <div v-html="formData.content"></div>
        </div>
        <template #footer>
            <el-button @click="btnPreview = !btnPreview">{{ btnPreview ? '隐藏预览' : '预览效果' }}</el-button>
            <el-button @click="handleClose">取消</el-button>
            <el-button @click="handleSubmit" :loading="loading">{{ isEdit ? '更新文章' : '新增文章' }}</el-button>
        </template>
    </el-dialog>
    
</template>
<script setup>
import { ref ,computed,reactive,nextTick,watch} from 'vue'
import { uploadFile,createArticle,updateArticle } from '@/api/admin'
import { ElMessage } from 'element-plus'
import { fileBaseUrl } from '@/config/index.js'
import RichTextEditor from '@/components/RichTextEditor.vue'

const props = defineProps({
    modelValue: {
        type: Boolean,
        default: false
    },
    categories: {
        type: Array,
        default: () => []
    },
    article: {
        type: Object,
        default: null
    }
})

const emit = defineEmits(['update:modelValue','success'])

const dialogVisible = computed({
    get(){
        return props.modelValue
    },
    set(val){
        emit('update:modelValue',val)
    }
})

const isEdit = computed(()=>!!props.article?.id)

//监听编辑数据
watch(()=>props.article, (newVal) => {
    if (newVal) {
        nextTick(()=>{
            Object.assign(formData,newVal)
            businessId.value = newVal.id
            imgUrl.value = fileBaseUrl + newVal.coverImage
        })
    }
})

const handleClose = () => {
    formRef.value.resetFields()
    businessId.value = null
    handleRemove()
    formData.tagArray = []
    dialogVisible.value = false
}

const formData = reactive({
    "id": "",
    "title": "",
    "content": "",
    "coverImage": "",
    "categoryId": null,
    "summary": "",
    "tags": "",
})

const rules = ref({
    title: [
        { required: true, message: '请输入文章标题', trigger: 'blur' },
        { max: 200, message: '文章标题最多200个字符', trigger: 'blur' }
    ],
    categoryId: [
        { required: true, message: '请选择分类', trigger: 'change' }
    ],
    content: [
        { required: true, message: '请输入文章内容', trigger: 'blur' }
    ]
})
 
 const commonTags = [

  '情绪管理', '焦虑', '抑郁', '压力', '睡眠', 

  '冥想', '正念', '放松', '心理健康', '自我成长',

  '人际关系', '工作压力', '学习方法', '生活技巧'

]

const imgUrl = ref('')
const beforeUpload=(file)=>{
    const isImage = file.type.startsWith('image/')
    const isLt5M = file.size / 1024 / 1024 < 5
    if(!isImage){
        ElMessage.error('请上传图片文件')
        return false
    }
    if(!isLt5M){
        ElMessage.error('图片大小不能超过5MB')
        return false
    }
    return true
}

const businessId = ref(null)
const handleUploadRequest= async ({file})=>{
    //uuid生成
    businessId.value = crypto.randomUUID()
    const fileRes = await uploadFile(file, 
        {
            businessId:businessId.value,
    })
    imgUrl.value = fileBaseUrl + fileRes.filePath
    formData.coverImage = fileRes.filePath
}
const handleRemove = () => {
    imgUrl.value = ''
    formData.coverImage = ''
}

//富文本
const editorInstance = ref(null)
const handleEditorCreated = (editor) => {
    editorInstance.value = editor
    //编辑
    if(formData.content && editor){
        nextTick(()=>{
            editor.setHtml(formData.content)
        })
    }
}
const handleContentChange = (data) =>{
    formData.content = data.html
}
//提交
const formRef = ref()
const btnPreview = ref(false)
const loading = ref(false)
const handleSubmit =() => {
    formRef.value.validate((valid,fields)=>{
        if(valid){
            loading.value = true
        }
        console.log(formData)
        const submitData = {
            ...formData,
            tags: formData.tagArray.join(',')
        }
        delete submitData.tagArray
        if(isEdit.value){
            submitData.id = businessId.value
            updateArticle(props.article.id,submitData).then(res=>{
                loading.value = false   
                emit('success')
            })
        }else{
            createArticle(submitData).then(res=>{
                loading.value = false
                emit('success')
            })
        }
    })
}


</script>
<style scoped lang="scss">
.cover-placeholder {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    width: 200px;
    height: 120px;
    color:#8b949e;
    background-color: #f6f8fa;
}
img {
    width: 200px;
    height: 120px;
    display: block;
}
</style>
