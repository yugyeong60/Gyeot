from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_chroma import Chroma

class VectorStoreManager:
    def __init__(self, db_path="../../chroma_db"):
        print("📚 VectorStore 초기화 중...")
        self.embedding_model = HuggingFaceEmbeddings(
            model_name="jhgan/ko-sroberta-multitask",
            model_kwargs={'device': 'cpu'}
        )
        self.db_path = db_path

        # 3개의 방(Collection) 연결
        self.db_general = self._load_db("general_manual")
        self.db_crisis = self._load_db("crisis_manual")
        self.db_nudge = self._load_db("nudge_manual")
        # [추가] 대화 기록 저장용 DB 연결
        self.db_history = self._load_db("chat_history")

    def _load_db(self, collection_name):
        return Chroma(
            persist_directory=self.db_path,
            embedding_function=self.embedding_model,
            collection_name=collection_name
        )

    def search(self, collection_type: str, query: str, k=2, filter_dict=None):
        """
        collection_type: 'general', 'crisis', 'nudge'
        """
        if collection_type == 'crisis':
            db = self.db_crisis
        elif collection_type == 'nudge':
            db = self.db_nudge
        else:
            db = self.db_general

        docs = db.similarity_search(query, k=k)

        if filter_dict:
            docs = db.similarity_search(query, k=k, filter=filter_dict)
        else:
            docs = db.similarity_search(query, k=k)

        return "\n".join([d.page_content for d in docs])

    # [추가] 대화 저장 함수
    def add_history(self, user_id: str, role: str, text: str):
        import datetime
        now = datetime.datetime.now().isoformat()

        self.db_history.add_texts(
            texts=[text],
            metadatas=[{
                "user_id": user_id,
                "role": role,
                "timestamp": now
            }]
        )


# 싱글톤 인스턴스
vector_store = VectorStoreManager()