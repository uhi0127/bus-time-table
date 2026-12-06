# 안산 반월역 버스 시간표 (Bus Time Table)

안산 반월역에서 거주지/목적지까지 운행하는 버스 노선 시간표를 손쉽게 확인할 수 있는 웹 애플리케이션입니다.

## 프로젝트 파일 구조

```
busTimeTable/
├── index.html                 # 진입 HTML (OG/Twitter 메타, noscript 폴백)
├── src/                       # 소스 코드
│   ├── css/
│   │   └── style.css          # Responsive 스타일시트
│   └── js/
│       ├── script.js          # BusTimeTable 클래스 (무한 슬라이더)
│       └── app.js             # 노선 데이터 및 초기화
├── public/                    # 정적 자산 (그대로 제공)
│   ├── favicon/               # favicon·애플 터치 아이콘
│   └── images/                # 시간표·OG 이미지
└── README.md
```

## 핵심 기능 및 특징

- **3-Set 무한 슬라이더**: 동일 슬라이드를 3세트 연결하고, 경계에서 중앙 세트로 순간 이동(Seamless Teleport)
- **드래그·키보드 지원**: 마우스/터치 스와이프, 방향키(← →)
- **공유 메타데이터**: Open Graph 및 Twitter 카드용 이미지·설명 수록
- **noscript 폴백**: JavaScript가 꺼져 있어도 노선 검색 링크를 제공
