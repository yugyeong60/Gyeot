import pandas as pd

df = pd.read_csv('../datasets/test.csv')

def split_text_sliding_window(text, label, file_name, chunk_size=400, overlap=50):
    """
    긴 텍스트를 overlap을 두어 잘라내고, 원본 라벨을 부여합니다.
    - chunk_size: 한 조각의 글자 수 (RoBERTa 토큰 제한 고려, 약 300~400자 추천)
    - overlap: 겹치는 글자 수 (문맥 보존용)
    """
    chunks = []
    text_len = len(text)

    # 텍스트가 chunk_size보다 짧으면 그냥 원본 반환
    if text_len <= chunk_size:
        return [{'file': file_name, 'label': label, 'audio_text': text}]

    start = 0
    idx = 1

    while start < text_len:
        end = min(start + chunk_size, text_len)
        chunk_text = text[start:end]

        # 너무 짧은 자투리(예: 10글자 미만)는 버리거나 앞쪽과 합침
        if len(chunk_text) > 20:
            chunks.append({
                'file': f"{file_name}_part{idx}",  # 파일명 뒤에 _part1, _part2 붙임
                'label': label,
                'audio_text': chunk_text
            })
            idx += 1

        # 끝까지 다 왔으면 종료
        if end == text_len:
            break

        # 다음 시작 위치 (겹치게 이동)
        start += (chunk_size - overlap)

    return chunks


# ==========================================
# 실행 코드
# ==========================================
expanded_data = []

print("데이터 쪼개기(Chunking) 시작...")

for _, row in df.iterrows():
    # 원본 텍스트를 쪼개서 리스트로 받음
    # chunk_size=350 : 한글 350자면 토큰화했을 때 보통 500토큰 내외로 안전함
    # overlap=100 : 문맥이 끊기지 않도록 100자 정도 겹치게 설정
    splitted_chunks = split_text_sliding_window(
        row['audio_text'],
        row['label'],
        row['file'],
        chunk_size=450,
        overlap=100
    )

    expanded_data.extend(splitted_chunks)

# 새로운 데이터프레임 생성
expanded_df = pd.DataFrame(expanded_data)

print(f"\n원본 데이터 개수: {len(df)}")
print(f"쪼개기 후 데이터 개수: {len(expanded_df)}")
print("\n=== 쪼개기 후 클래스 분포 ===")
print(expanded_df['label'].value_counts())

# 저장
expanded_df.to_csv('../datasets/test_set.csv', index=False, encoding='utf-8-sig')
print("저장 완료: train_set.csv")