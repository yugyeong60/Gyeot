import requests
from PIL import Image
import io

# 1. Create dummy images
def create_dummy_image(name, color):
    img = Image.new('RGB', (100, 100), color=color)
    byte_arr = io.BytesIO()
    img.save(byte_arr, format='JPEG')
    byte_arr.seek(0)
    return byte_arr

house_img = create_dummy_image('house', 'red')
tree_img = create_dummy_image('tree', 'green')
person_img = create_dummy_image('person', 'blue')

# 2. Send request
url = "http://127.0.0.1:8000/api/v2/yolo/analyze-htp"
files = {
    'house_image': ('house.jpg', house_img, 'image/jpeg'),
    'tree_image': ('tree.jpg', tree_img, 'image/jpeg'),
    'person_image': ('person.jpg', person_img, 'image/jpeg'),
}
# 테스트용으로 person_gender를 전송합니다. (프론트에서 MAN/WOMAN으로 보낼 예정)
data = {
    'person_gender': 'MAN'
}

print(f"Sending request to {url}...")
try:
    response = requests.post(url, files=files, data=data)
    print(f"Status Code: {response.status_code}")
    if response.status_code == 200:
        print("Response JSON:")
        # 인코딩 문제 방지를 위해 text 출력 전 처리
        response.encoding = 'utf-8' 
        print(response.json())
    else:
        print(f"Error: {response.text}")

except Exception as e:
    print(f"Exception: {e}")
