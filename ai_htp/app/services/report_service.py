class ReportService:
    def get_analysis_data(self, predictions, img_width=1280, img_height=1280):
        """YOLO 분석 결과를 심리 분석용 텍스트로 가공"""
        if not predictions:
            return "검출된 객체가 없습니다."

        # 1. 검출된 객체 종류 및 개수 파악
        detected_names = [p['name'] for p in predictions]
        counts = {name: detected_names.count(name) for name in set(detected_names)}
        
        # 2. 필수 요소 누락 체크 (집 기준 예시)
        essential_items = ['문', '창문', '지붕', '집벽']
        missing_items = [item for item in essential_items if item not in detected_names]
        
        # 3. 요약문 생성
        summary = f"검출 요소: {', '.join([f'{k}({v}개)' for k, v in counts.items()])}. "
        if missing_items:
            summary += f"누락된 필수 요소: {', '.join(missing_items)}."
            
        return summary

# 다른 곳에서 불러다 쓸 수 있도록 객체 생성
report_service = ReportService()