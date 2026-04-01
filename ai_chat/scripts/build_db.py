import os
from langchain_community.document_loaders import TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_chroma import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings

# 저장 경로 및 파일 설정
DB_PATH = "../chroma_db"
FILES = {
    "general_manual": "./data/manual_general.txt",  # 🟢 Green Zone
    "crisis_manual": "./data/manual_crisis.txt",  # 🔴 Red Zone
    "nudge_manual": "./data/manual_nudge.txt"  # 🟡 Yellow Zone
}


def build_multiverse_db():
    print("🚀 Vector DB 구축을 시작합니다...")

    # 1. 임베딩 모델 로드 (공통 사용)
    print("Step 1. 임베딩 모델 로드 중...")
    embedding_model = HuggingFaceEmbeddings(
        model_name="jhgan/ko-sroberta-multitask",
        model_kwargs={'device': 'cpu'}
    )

    # 2. 파일별로 루프 돌며 Collection 생성
    for collection_name, file_path in FILES.items():
        print(f"\n--- [{collection_name}] 구축 시작 ---")

        if not os.path.exists(file_path):
            print(f"⚠️ 파일 없음: {file_path} (이 컬렉션은 건너뜁니다)")
            continue

        # 데이터 로드 & 쪼개기
        loader = TextLoader(file_path, encoding="utf-8")
        docs = loader.load()

        # 권유 멘트는 짧으니 chunk_size를 작게 잡음
        c_size = 200 if collection_name == "nudge_manual" else 500
        splitter = RecursiveCharacterTextSplitter(chunk_size=c_size, chunk_overlap=50)
        splits = splitter.split_documents(docs)

        print(f"   -> {len(splits)}개의 조각(Chunk)으로 분할됨")

        # ChromaDB에 저장 (collection_name으로 구분!)
        Chroma.from_documents(
            documents=splits,
            embedding=embedding_model,
            persist_directory=DB_PATH,
            collection_name=collection_name  # ★ 핵심: 방 이름 지정
        )
        print(f"   -> ✅ 저장 완료!")

    print("\n🎉 모든 DB 구축이 완료되었습니다!")


if __name__ == "__main__":
    build_multiverse_db()