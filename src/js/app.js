/**
 * @file app.js
 * @description 노선 데이터 정의 및 BusTimeTable 초기화 엔트리포인트
 */
document.addEventListener('DOMContentLoaded', () => {
    /**
     * @class Interface_slide
     * @description 버스 시간표 슬라이드 아이템 구조체 클래스
     */
    class Interface_slide {
        /**
         * @param {string} name - 버스 노선 번호
         * @param {string} imageSrc - 시간표 이미지 경로
         * @param {string} writter - 작성자 정보
         * @param {string} uploadedTime - 작성/업데이트 일자
         */
        constructor(name, imageSrc, writter, uploadedTime) {
            this.name = name;
            this.imageSrc = imageSrc;
            this.writter = writter;
            this.uploadedTime = uploadedTime;
        }
    }

    // 안산 반월역 버스 노선 데이터 정의
    const slideList = [
        new Interface_slide('8', './public/images/8.jpg', 'KST', '2026-07-23'),
        new Interface_slide('8-1', './public/images/8-1.jpeg', 'KST', '2026-06-15'),
        new Interface_slide('22', './public/images/22.jpg', 'KST 관리자', '2025-12-01'),
        new Interface_slide('66', './public/images/66.jpg', 'KST 관리자', '2025-03-11'),
        new Interface_slide('90', './public/images/90.jpg', 'KST 관리자', '2025-03-11'),
        new Interface_slide('99', './public/images/99.jpg', 'KST', '2026-07-24'),
    ];

    // 시간표 슬라이더 인스턴스 생성 및 초기 실행
    const busTimeTable = new BusTimeTable('btt', slideList);
    busTimeTable.init();
});

// 서비스 워커 등록
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js')
            .then((reg) => console.log('Service Worker 등록 성공:', reg.scope))
            .catch((err) => console.error('Service Worker 등록 실패:', err));
    });
}