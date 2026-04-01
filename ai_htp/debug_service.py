import asyncio
from app.services.yolo_service import yolo_service
from PIL import Image
import os
import torch
import pathlib

# WindowsPath/PosixPath fix override
temp = pathlib.PosixPath
pathlib.PosixPath = pathlib.WindowsPath

from app.services.psych_report_service import psych_report_service

async def test_yolo():
    print("Testing YOLO loading...")
    
    # Create a dummy image
    img = Image.new('RGB', (640, 640), color='white')
    
    try:
        print("1. Loading House model...")
        res_house = await yolo_service.predict(img, "house")
        print(f"House result: {res_house}")

        print("2. Loading Tree model...")
        res_tree = await yolo_service.predict(img, "tree")
        print(f"Tree result: {res_tree}")
        
        print("3. Loading Person(Male) model...")
        res_person = await yolo_service.predict(img, "male")
        print(f"Person result: {res_person}")
        
        print("4. Testing GPT Service...")
        summary = "Dummy summary for testing."
        gpt_res = await psych_report_service.generate_htp_report(summary)
        
        if "sections" in gpt_res and gpt_res["title"] == "리포트 생성 오류":
             print(f"GPT FAILED. Error details: {gpt_res['sections'][0]['content']}")
        else:
             print(f"GPT Result: {gpt_res}")
        
        print("ALL SUCCESS")
    except Exception as e:
        print(f"ERROR CAUGHT: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_yolo())
