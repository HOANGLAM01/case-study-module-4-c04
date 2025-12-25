import faiss
import pickle
from sentence_transformers import SentenceTransformer
from openai import OpenAI
import os
from langchain_community.vectorstores import FAISS
from langchain_community.embeddings import HuggingFaceEmbeddings
from app_config import DB_CONFIG as LARAVEL_DB_CONFIG, BACKEND_API_URL as LARAVEL_APP_URL, FRONTEND_URL

# Khởi tạo ứng dụng
APP_CONTEXT = {}
DB_CONFIG = LARAVEL_DB_CONFIG
IMAGE_SEARCH_THRESHOLD = 75

# Cấu hình OpenAI client với error handling
try:
    client = OpenAI(
        base_url="https://openrouter.ai/api/v1",
        api_key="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"
    )
    print("✅ OpenAI client initialized successfully")
except Exception as e:
    print(f"⚠️ Error initializing OpenAI client: {e}")
    client = None

def init_app_context(app):
    print("--- TẢI DỮ LIỆU VĂN BẢN (TEXT RAG) ---")
    try:
        index = faiss.read_index("faiss_index.index")
        with open("chunks_with_metadata.pkl", "rb") as f:
            chunks_data = pickle.load(f)
        app.config['index'] = index
        app.config['chunks_data'] = chunks_data
        print("✅ Đã tải dữ liệu văn bản thành công.")
        
        # Chuẩn bị dữ liệu cho LangChain
        texts = [chunk['text'] for chunk in chunks_data['chunks']]
        metadatas = [chunk['metadata'] for chunk in chunks_data['chunks']]
    except FileNotFoundError as e:
        app.config['index'] = None
        app.config['chunks_data'] = None
        print(f"⚠️ Lỗi: {str(e)}. Chatbot sẽ không thể trả lời câu hỏi dựa trên văn bản.")

    print("--- TẢI MODEL EMBEDDING VĂN BẢN ---")
    try:
        embedder = SentenceTransformer('all-MiniLM-L6-v2')
        app.config['embedder'] = embedder
        print("✅ Mô hình embedding văn bản đã sẵn sàng.")
    
        # Tạo vector store cho LangChain - Tạm thời disable để tránh lỗi
        # embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
        # vectorstore = FAISS.from_texts(
        #     texts=texts, 
        #     embedding=embeddings,
        #     metadatas=metadatas
        # )
        # app.config['vectorstore'] = vectorstore
        # APP_CONTEXT['vectorstore'] = vectorstore
        app.config['vectorstore'] = None
        APP_CONTEXT['vectorstore'] = None
    except Exception as e:
        app.config['embedder'] = None
        print(f"⚠️ Lỗi khi tải model embedding văn bản: {str(e)}")

    print("--- TẢI MODEL EMBEDDING HÌNH ẢNH ---")
    try:
        print("⏳ Đang tải model CLIP cho embedding hình ảnh...")
        image_embedding_model = SentenceTransformer('clip-ViT-B-32')
        APP_CONTEXT['embedding_model'] = image_embedding_model
        print("✅ Mô hình embedding hình ảnh đã sẵn sàng.")
    except Exception as e:
        APP_CONTEXT['embedding_model'] = None
        print(f"⚠️ Lỗi khi tải model embedding hình ảnh: {str(e)}")
        print("Tính năng phân tích ảnh sẽ không hoạt động.")

    print("--- TẢI DỮ LIỆU TÌM KIẾM HÌNH ẢNH ---")
    try:
        image_index = faiss.read_index("image_faiss.index") 
        with open("product_map.pkl", "rb") as f:
            product_map = pickle.load(f)
        APP_CONTEXT['image_index'] = image_index
        APP_CONTEXT['product_map'] = product_map
        print("✅ Đã tải dữ liệu hình ảnh thành công.")
    except FileNotFoundError as e:
        APP_CONTEXT['image_index'] = None
        APP_CONTEXT['product_map'] = None
        print(f"⚠️ Lỗi: {str(e)}. Tính năng tìm kiếm bằng hình ảnh sẽ không hoạt động.")