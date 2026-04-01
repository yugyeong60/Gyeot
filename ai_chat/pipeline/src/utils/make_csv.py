import os
import re
import json
import pandas as pd
from tqdm import tqdm

# --- 설정 ---
json_dir = '../datasets/테스트용라벨데이터'
save_path = '../datasets/test.csv'


def clean_text(text):
    # 특수문자 제거 (한글, 숫자, 공백만 남김)
    text = re.sub(r'[^ㄱ-ㅎㅏ-ㅣ가-힣 0-9]', ' ', text)
    # 중복 공백을 하나로 줄임
    return re.sub(r'\s+', ' ', text).strip()


print("데이터 추출을 시작합니다...")

data_list = []

# 폴더 내 파일 반복
for filename in tqdm(os.listdir(json_dir)):
    # 1. JSON 파일이 아니면 건너뜀
    if not filename.endswith('.json'):
        continue

    json_file_path = os.path.join(json_dir, filename)

    try:
        with open(json_file_path, 'r', encoding='utf-8') as json_file:
            json_data = json.load(json_file)

        # 2. 정보(Info) 추출
        info = json_data.get("info", {})

        # ★ 목표가 '위기단계' 분류이므로, '학대의심' 대신 '위기단계'를 라벨로 가져옵니다.
        # JSON 예시: "위기단계": "응급"
        label = info.get("위기단계", "알수없음")

        # 3. 대화 내용(Text) 추출 (복잡한 중첩 구조 해결)
        extracted_texts = []

        # 최상위 리스트 (예: 신체적 불편감, 기분문제...)
        top_list = json_data.get("list", [])

        for category in top_list:
            # 하위 리스트 (예: 통증, 신체손상...)
            sub_list = category.get("list", [])

            for item in sub_list:
                # 오디오 리스트 (실제 대화)
                audio_logs = item.get("audio", [])

                for log in audio_logs:
                    # ★ 'A'(답변)만 가져오기 (필요하면 'Q'도 포함 가능)
                    if log.get("type") == "A":
                        text = log.get("text", "")
                        # "네.", "아니요." 같은 너무 짧은 답변이나 빈 값 제외 (선택사항)
                        if text and len(text) > 1:
                            extracted_texts.append(text)

        # 대화가 하나라도 있으면 데이터에 추가
        if extracted_texts:
            # 모든 답변을 공백으로 이어붙여 하나의 긴 문자열로 만듦
            full_text = " ".join(extracted_texts)

            data_list.append({
                "file": filename,
                "label": label,
                "audio_text": clean_text(full_text)
            })

    except Exception as e:
        print(f"Error processing {filename}: {e}")

# --- 저장 ---
if data_list:
    final_df = pd.DataFrame(data_list)
    print(f"\n추출된 데이터: {len(final_df)}개")
    print(final_df['label'].value_counts())  # 라벨별 개수 확인

    final_df.to_csv(save_path, index=False, encoding='utf-8-sig')
    print(f"저장 완료: {save_path}")
else:
    print("데이터를 찾지 못했습니다.")