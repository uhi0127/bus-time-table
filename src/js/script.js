/**
 * @class BusTimeTable
 * @description 3-Set(동일 데이터 3회 복제) 방식의 끊김 없는 무한 슬라이더 클래스
 * - 마우스/터치 드래그 스와이프 지원
 * - 수직 스크롤과 수평 슬라이드 간의 방향 락(Direction Locking) 처리
 * - 경계선 도달 시 눈속임 위치 재배치(Seamless Teleport) 지원
 */
class BusTimeTable {
    /**
     * @param {string} id - 컨테이너 식별자 ID
     * @param {Array<Object>} slideList - 버스 노선 데이터 객체 배열
     */
    constructor(id, slideList = []) {
        this.id = id;
        this.mountEl = null;
        this.slideList = slideList;
        this.imageContainer = null;
        this.counterEl = null;
        this.isSliding = false;
        this.totalSlides = slideList.length;
        
        // 3세트 연속 트랙 상에서의 현재 인덱스 (초기 위치: 2번째 세트의 시작점)
        this.trackIndex = 0;
        
        // 터치 및 마우스 드래그 상태 관리 변수
        this.isPointerDown = false;
        this.isDragging = false;
        this.startX = 0;
        this.startY = 0;
        this.diffX = 0;
        this.touchDirectionLocked = false;
    }

    /**
     * @method init
     * @description DOM 동적 생성, 3-Set 트랙 구성 및 이벤트를 바인딩합니다.
     */
    init() {
        if (!this.slideList || this.slideList.length === 0) return;

        this.totalSlides = this.slideList.length;
        
        // [핵심] 3개의 세트(6개 x 3 = 총 18개)를 연결하여 양방향 경계선 부드러움 확보
        const tripleSlideList = [...this.slideList, ...this.slideList, ...this.slideList];
        
        // 시작 위치는 가운데 2번째 세트의 첫 번째 카드 (인덱스 = totalSlides)
        this.trackIndex = this.totalSlides;

        // UI 렌더링용 객체 선언식
        const domObject = [
            {
                tag: 'section',
                property: [{ className: 'root' }],
                children: [
                    {
                        tag: 'header',
                        property: [{ className: 'header' }],
                        children: [
                            {
                                tag: 'div',
                                property: [{ className: 'header-icon' }],
                                children: [
                                    {
                                        tag: 'img',
                                        property: [{
                                            src: './public/favicon/android-chrome-192x192.png',
                                            alt: '',
                                            width: '56',
                                            height: '56',
                                            draggable: 'false',
                                        }],
                                    },
                                ],
                            },
                            {
                                tag: 'h1',
                                property: [],
                                text: '안산 반월역 버스 시간표',
                            },
                            {
                                tag: 'p',
                                property: [{ className: 'header-subtitle' }],
                                text: '반월역에서 집까지 가는 버스 시간표',
                            },
                        ],
                    },
                    {
                        tag: 'div',
                        property: [{ className: 'content' }],
                        children: [
                            {
                                tag: 'div',
                                property: [{ className: 'slide-card' }],
                                children: [
                                    {
                                        tag: 'div',
                                        property: [{ className: 'imageContainer' }],
                                        children: tripleSlideList.map(slide => {
                                            const { name, imageSrc, writter, uploadedTime } = slide;
                                            return {
                                                tag: 'div',
                                                property: [{ className: 'item' }],
                                                children: [
                                                    {
                                                        tag: 'div',
                                                        property: [{ className: 'imageBox' }],
                                                        children: [
                                                            {
                                                                tag: 'div',
                                                                property: [{ className: 'imageFrame' }],
                                                                children: [
                                                                    {
                                                                        tag: 'img',
                                                                        property: [
                                                                            {
                                                                                className: 'image',
                                                                                src: imageSrc,
                                                                                alt: `${name}번 버스 시간표`,
                                                                                draggable: 'false'
                                                                            }
                                                                        ],
                                                                        event: {
                                                                            // 이미지 로드 실패 시 가상 패널로 대체
                                                                            error: (e) => {
                                                                                const parent = e.target.parentElement;
                                                                                if (parent) {
                                                                                    e.target.style.display = 'none';
                                                                                    const fallback = document.createElement('div');
                                                                                    fallback.className = 'fallback-card';
                                                                                    fallback.innerHTML = `
                                                                                        <div class="bus-num">${name}번</div>
                                                                                        <div class="bus-desc">안산 반월역 운행 시간표</div>
                                                                                    `;
                                                                                    parent.appendChild(fallback);
                                                                                }
                                                                            }
                                                                        }
                                                                    },
                                                                    {
                                                                        tag: 'span',
                                                                        property: [{ className: 'route-badge' }],
                                                                        text: name + '번',
                                                                    },
                                                                ],
                                                            },
                                                        ]
                                                    },
                                                    {
                                                        tag: 'div',
                                                        property: [{ className: 'infoBox' }],
                                                        children: [
                                                            {
                                                                tag: 'a',
                                                                property: [{
                                                                    className: 'searchLink',
                                                                    target: '_blank',
                                                                    rel: 'noopener noreferrer',
                                                                    href: `https://kwbus.imweb.me/28?keyword_type=all&keyword=${name}번`
                                                                }],
                                                                children: [
                                                                    {
                                                                        tag: 'span',
                                                                        property: [{ className: 'route-name' }],
                                                                        text: name + '번',
                                                                    },
                                                                    {
                                                                        tag: 'span',
                                                                        property: [{ className: 'link-label' }],
                                                                        text: '버스 노선 검색',
                                                                    },
                                                                    {
                                                                        tag: 'span',
                                                                        property: [{ className: 'go-badge' }],
                                                                        text: 'GO',
                                                                    }
                                                                ]
                                                            },
                                                            {
                                                                tag: 'div',
                                                                property: [{ className: 'text-container' }],
                                                                children: [
                                                                    {
                                                                        tag: 'p',
                                                                        text: `작성자 : ${writter}`
                                                                    },
                                                                    {
                                                                        tag: 'p',
                                                                        text: `작성 일자 : ${uploadedTime}`
                                                                    },
                                                                ]
                                                            }
                                                        ]
                                                    }
                                                ]
                                            };
                                        }),
                                    },
                                ],
                            },
                            {
                                tag: 'div',
                                property: [{ className: 'nav-controls' }],
                                children: [
                                    {
                                        tag: 'button',
                                        property: [{ className: 'btn prev', type: 'button' }],
                                        text: '이전',
                                        event: { click: () => this.slide(-1) }
                                    },
                                    {
                                        tag: 'div',
                                        property: [{ className: 'slide-counter' }],
                                        children: [
                                            {
                                                tag: 'span',
                                                property: [{ className: 'current' }],
                                                text: '1',
                                            },
                                            {
                                                tag: 'span',
                                                property: [],
                                                text: ` / ${this.totalSlides}`,
                                            },
                                        ],
                                    },
                                    {
                                        tag: 'button',
                                        property: [{ className: 'btn next', type: 'button' }],
                                        text: '다음',
                                        event: { click: () => this.slide(1) }
                                    },
                                ],
                            },
                        ]
                    },
                    {
                        tag: 'p',
                        property: [{ className: 'footer-hint' }],
                        children: [
                            {
                                tag: 'span',
                                text: '👈 좌우 드래그',
                            },
                            {
                                tag: 'span',
                                property: [{ className: 'hint-keyboard' }],
                                text: ', 키보드 방향키(← →)',
                            },
                            {
                                tag: 'span',
                                text: ', 버튼으로 시간표를 이동하세요 👉',
                            },
                        ],
                    },
                ],
            }
        ];

        // 객체 기반 DOM 재귀 생성 매핑 함수
        const itemListMapping = (target, parent) => {
            target.forEach(item => {
                const el = document.createElement(item.tag);
                if (item.property && item.property.length > 0) {
                    item.property.forEach(prop => {
                        for (const key in prop) {
                            if (key === 'className') {
                                el.className = Array.isArray(prop[key]) ? prop[key].join(' ') : prop[key];
                            } else if (key === 'style') {
                                el.style.cssText = prop[key];
                            } else {
                                el.setAttribute(key, prop[key]);
                            }
                        }
                    });
                }
                if (item.text) el.textContent = item.text;

                if (item.event) {
                    for (const eventName in item.event) {
                        el.addEventListener(eventName, item.event[eventName]);
                    }
                }

                parent.appendChild(el);

                if (item.children && item.children.length > 0) {
                    itemListMapping(item.children, el);
                }
            });
        };

        this.mountEl = document.getElementById(this.id) || document.body;
        itemListMapping(domObject, this.mountEl);

        // 핵심 슬라이더 요소 바인딩 (마운트 컨테이너 범위로 한정)
        this.imageContainer = this.mountEl.querySelector('.imageContainer');
        this.counterEl = this.mountEl.querySelector('.slide-counter .current');

        // 초기 위치 설정 (중앙 2번째 세트의 시작 카드 위치로 이동)
        this.imageContainer.style.transform = `translateX(-${this.trackIndex * 100}%)`;

        /**
         * [핵심 매커니즘] transitionend 감지 후 순간이동 (Seamless Teleport)
         * 3번째 세트나 1번째 세트로 넘어갔을 때, 애니메이션 종료 순간 애니메이션 없이
         * 2번째(중앙) 세트의 동일한 카드로 좌표값을 재설정하여 무한 루프 구현
         */
        this.imageContainer.addEventListener('transitionend', (e) => {
            if (e.target !== this.imageContainer) return;

            // 3번째 세트에 진입한 경우 -> 2번째 세트로 복귀
            if (this.trackIndex >= this.totalSlides * 2) {
                this.trackIndex -= this.totalSlides;
                this.imageContainer.style.transition = 'none';
                this.imageContainer.style.transform = `translateX(-${this.trackIndex * 100}%)`;
            } 
            // 1번째 세트에 진입한 경우 -> 2번째 세트로 복귀
            else if (this.trackIndex < this.totalSlides) {
                this.trackIndex += this.totalSlides;
                this.imageContainer.style.transition = 'none';
                this.imageContainer.style.transform = `translateX(-${this.trackIndex * 100}%)`;
            }

            this.isSliding = false;
            this.updateCounter();
        });

        // 드래그 및 키보드 이벤트 핸들러 초기화
        this.initDragEvents();
        this.initKeyboardEvents();
    }

    /**
     * @method initKeyboardEvents
     * @description 좌우 방향키 입력으로 슬라이더 제어
     */
    initKeyboardEvents() {
        window.addEventListener('keydown', (e) => {
            // 입력 폼에 포커스가 있는 경우 키 입력 무시
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) || document.activeElement.isContentEditable) {
                return;
            }

            if (e.key === 'ArrowLeft' || e.key === 'Left') {
                e.preventDefault();
                this.slide(-1);
            } else if (e.key === 'ArrowRight' || e.key === 'Right') {
                e.preventDefault();
                this.slide(1);
            }
        });
    }

    /**
     * @method initDragEvents
     * @description 마우스 드래그 및 모바일 터치 스와이프 이벤트 설정
     */
    initDragEvents() {
        const card = this.mountEl?.querySelector('.slide-card');
        if (!card) return;

        const getX = (e) => (e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX);
        const getY = (e) => (e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY);

        // 포인터 누름 시작
        const onPointerDown = (e) => {
            if (this.isSliding) return;

            this.isPointerDown = true;
            this.isDragging = false;
            this.touchDirectionLocked = false;
            this.startX = getX(e);
            this.startY = getY(e);
            this.diffX = 0;

            this.imageContainer.style.transition = 'none';
        };

        // 포인터 이동 (드래그 중)
        const onPointerMove = (e) => {
            if (!this.isPointerDown) return;

            const currentX = getX(e);
            const currentY = getY(e);

            const deltaX = currentX - this.startX;
            const deltaY = currentY - this.startY;

            // 모바일 수직 스크롤과 수평 스와이프 구분 (Direction Lock)
            if (!this.touchDirectionLocked) {
                // 수직 이동 거리가 더 큰 경우 터치 드래그 취소 (페이지 스크롤 허용)
                if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 8) {
                    this.isPointerDown = false;
                    this.isDragging = false;
                    return;
                }
                if (Math.abs(deltaX) > 8) {
                    this.touchDirectionLocked = true;
                    this.isDragging = true;
                }
            }

            if (!this.isDragging) return;

            if (e.cancelable) e.preventDefault();

            this.diffX = deltaX;
            // 실시간 위치 추적 이동
            this.imageContainer.style.transform = `translateX(calc(-${this.trackIndex * 100}% + ${this.diffX}px))`;
        };

        // 포인터 뗌 (드래그 종료)
        const onPointerUp = () => {
            if (!this.isPointerDown) return;

            this.isPointerDown = false;

            if (!this.isDragging) return;

            this.isDragging = false;
            const cardWidth = card.offsetWidth;
            const threshold = Math.min(cardWidth * 0.2, 70); // 스와이프 인지 최소 임계값

            if (this.diffX < -threshold) {
                this.slide(1); // 다음 슬라이드
            } else if (this.diffX > threshold) {
                this.slide(-1); // 이전 슬라이드
            } else {
                // 임계값 미달 시 제자리로 원복
                this.isSliding = true;
                this.imageContainer.style.transition = 'transform 0.2s ease-out';
                this.imageContainer.style.transform = `translateX(-${this.trackIndex * 100}%)`;
            }
        };

        // 터치 및 마우스 이벤트 등록
        card.addEventListener('touchstart', onPointerDown, { passive: true });
        window.addEventListener('touchmove', onPointerMove, { passive: false });
        window.addEventListener('touchend', onPointerUp);
        window.addEventListener('touchcancel', onPointerUp);

        card.addEventListener('mousedown', onPointerDown);
        window.addEventListener('mousemove', onPointerMove);
        window.addEventListener('mouseup', onPointerUp);

        // 드래그 중 오작동 클릭 방지
        card.addEventListener('click', (e) => {
            if (Math.abs(this.diffX) > 10) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    /**
     * @method updateCounter
     * @description 현재 보이는 인덱스를 계산하여 1 / 6 카운터를 업데이트합니다.
     */
    updateCounter() {
        if (this.counterEl) {
            // 나머지 연산(Modulo)을 사용하여 0~5 범위의 실제 인덱스 추출
            const realIndex = (this.trackIndex % this.totalSlides + this.totalSlides) % this.totalSlides;
            this.counterEl.textContent = String(realIndex + 1);
        }
    }

    /**
     * @method slide
     * @param {number} step - 이동할 방향 (-1: 이전, 1: 다음)
     * @description 지정된 방향으로 슬라이더 이동 애니메이션 실행
     */
    slide(step) {
        if (this.isSliding) return;
        this.isSliding = true;
        this.trackIndex += step;
        this.updateCounter(); // 슬라이드 이동 시작 즉시 카운터 반영
        
        const transitionDuration = 0.3;
        this.imageContainer.style.transition = `transform ${transitionDuration}s cubic-bezier(0.4, 0, 0.2, 1)`;
        this.imageContainer.style.transform = `translateX(-${this.trackIndex * 100}%)`;
    }
}