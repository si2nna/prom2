// ==UserScript==
// @name         호씨나표 CRACK 프롬프트 개별 관리 주입기 (정렬이동+태그UI+그룹화 완벽버전)
// @namespace    http://tampermonkey.net/
// @version      1.3
// @description  버튼 자동 주입 및 편의성 대폭 개선
// @match        *://crack.wrtn.ai/*
// @grant        none
// ==/UserScript==

(function() {
    'use strict';

    const style = document.createElement('style');
    style.textContent = `
        .magic-btn-forced {
            position: fixed !important; bottom: 30px !important; right: 30px !important;
            width: 60px !important; height: 60px !important; border-radius: 50% !important;
            background: #18181b !important; border: 2px solid #fbbf24 !important;
            color: #fbbf24 !important; display: flex !important; justify-content: center !important;
            align-items: center !important; font-size: 28px !important; cursor: pointer !important;
            z-index: 999999999 !important; box-shadow: 0 4px 15px rgba(0,0,0,0.8) !important;
            transition: transform 0.2s;
        }
        .magic-btn-forced:hover { transform: scale(1.1); }

        .magic-modal-overlay {
            display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.7); z-index: 999999998; backdrop-filter: blur(3px);
        }
        .magic-modal {
            display: none; position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            width: 650px; max-height: 90vh; overflow-y: auto; background: #18181b;
            border: 2px solid #fbbf24; border-radius: 12px; padding: 20px; color: #f4f4f5;
            z-index: 999999999; box-shadow: 0 10px 30px rgba(0,0,0,0.9); box-sizing: border-box;
        }
        .magic-modal h2 { color: #fbbf24; margin: 0 0 15px 0; font-size: 20px; border-bottom: 1px solid #3f3f46; padding-bottom: 10px; }

        .magic-accordion-header {
            background: #27272a; border: 1px solid #3f3f46; border-radius: 8px; padding: 15px;
            margin-bottom: 10px; cursor: pointer; font-weight: bold; color: #fbbf24;
            font-size: 14px; transition: background 0.2s; display: flex; justify-content: space-between;
            align-items: center;
        }
        .magic-accordion-header:hover { background: #3f3f46; }
        .magic-accordion-header::after { content: '▼'; font-size: 12px; color: #a1a1aa; transition: transform 0.3s; }
        .magic-accordion-header.active::after { transform: rotate(180deg); }

        .magic-accordion-content { display: none; padding: 0 5px 15px 5px; margin-bottom: 15px; }

        /* 세부 항목 스타일 */
        .magic-sub-section { padding-bottom: 15px; }
        .magic-sub-section-title { color: #fbbf24; font-size: 13px; font-weight: bold; margin-bottom: 8px; display: block; }

        /* 긴 제목 및 정렬 버튼 인라인 배치 (min-width: 0 중요) */
        .magic-controls { display: flex; gap: 6px; margin-bottom: 10px; align-items: center; }
        .sort-select { flex: 0 0 auto; width: 75px; padding: 8px 4px; background: #27272a; color: #a1a1aa; border: 1px solid #52525b; border-radius: 4px; outline: none; font-size: 12px; cursor: pointer; }
        .magic-controls select.list-select { flex: 1.5; min-width: 0; padding: 8px; background: #18181b; color: white; border: 1px solid #52525b; border-radius: 4px; outline: none; text-overflow: ellipsis; }
        .magic-controls input { flex: 1.5; min-width: 0; padding: 8px; background: #18181b; color: white; border: 1px solid #52525b; border-radius: 4px; outline: none; text-overflow: ellipsis; }
        .magic-controls select:focus, .magic-controls input:focus { border-color: #fbbf24; }

        /* 버튼 밀림 방지 */
        .magic-controls button { flex: 0 0 auto; padding: 8px 12px; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 12px; transition: opacity 0.2s; white-space: nowrap; }
        .magic-controls button:hover { opacity: 0.8; }
        .btn-save { background: #059669; color: white; }
        .btn-delete { background: #e11d48; color: white; }

        .magic-accordion-content textarea {
            width: 100%; padding: 10px; background: #18181b; color: white; border: 1px solid #52525b;
            border-radius: 4px; box-sizing: border-box; font-family: inherit; resize: vertical; min-height: 80px; outline: none;
        }
        .magic-accordion-content textarea:focus { border-color: #fbbf24; }

        /* 키워드 태그 UI */
        .tag-container {
            display: flex; flex-wrap: wrap; gap: 6px; padding: 10px; background: #18181b;
            border: 1px dashed #52525b; border-radius: 4px; min-height: 44px; align-items: flex-start; box-sizing: border-box;
        }
        .tag-container:empty::before { content: '추가된 키워드가 없습니다.'; color: #52525b; font-size: 12px; line-height: 22px; }
        .tag-chip {
            background: #fbbf24; color: #18181b; padding: 5px 10px; border-radius: 12px; font-size: 12px;
            font-weight: bold; cursor: pointer; display: inline-flex; align-items: center; transition: background 0.1s;
        }
        .tag-chip:hover { background: #f59e0b; }
        .tag-chip::after { content: '×'; margin-left: 6px; color: #b45309; font-weight: bold; font-size: 14px; }

        .btn-close { width: 100%; padding: 12px !important; margin-top: 10px; background: transparent !important; color: #a1a1aa !important; border: 1px solid #52525b !important; border-radius: 6px; cursor: pointer; }
        .btn-close:hover { background: #27272a !important; }
    `;
    document.head.appendChild(style);

    const GROUPS = [
        {
            id: 'grp_main', label: '1) 메인 프롬프트',
            items: [{ id: 'main', label: '메인 프롬프트' }]
        },
        {
            id: 'grp_start', label: '2) 시작 설정',
            items: [
                { id: 'start_setting', label: '시작 설정' },
                { id: 'start_situation', label: '시작 상황' },
                { id: 'start_guide', label: '플레이 가이드' }
            ]
        },
        {
            id: 'grp_keyword', label: '3) 키워드북',
            items: [{ id: 'keyword', label: '키워드북' }]
        },
        {
            id: 'grp_detail', label: '4) 상세 설명',
            items: [{ id: 'detail', label: '상세 설명' }]
        },
        {
            id: 'grp_etc', label: '5) 기타',
            items: [{ id: 'etc', label: '기타 내용' }]
        }
    ];

    const ALL_ITEMS = GROUPS.flatMap(g => g.items);

    function addTagChip(val) {
        const container = document.getElementById('keyword_tag_container');
        if (!container) return;
        const chip = document.createElement('span');
        chip.className = 'tag-chip';
        let cleanVal = val.startsWith('#') ? val : '#' + val;
        chip.textContent = cleanVal;
        chip.setAttribute('data-val', cleanVal);
        chip.onclick = function() { this.remove(); }; // 클릭 시 삭제
        container.appendChild(chip);
    }

    function createModal() {
        if (document.getElementById('magic-modal-overlay')) return;

        const overlay = document.createElement('div');
        overlay.id = 'magic-modal-overlay';
        overlay.className = 'magic-modal-overlay';

        const modal = document.createElement('div');
        modal.id = 'magic-modal';
        modal.className = 'magic-modal';

        let html = `<h2>✨ 프롬프트 스마트 관리자_by 호씨나</h2>`;

        GROUPS.forEach(grp => {
            html += `<div class="magic-accordion-header" data-target="content-${grp.id}">${grp.label}</div>`;
            html += `<div class="magic-accordion-content" id="content-${grp.id}">`;

            grp.items.forEach((item, index) => {
                if (index > 0) {
                    html += `<hr style="border:0; border-top:1px dashed #3f3f46; margin: 15px 0;">`;
                }

                html += `
                <div class="magic-sub-section">
                    <span class="magic-sub-section-title">► ${item.label}</span>
                    <div class="magic-controls">
                        <select id="sort-${item.id}" class="sort-select" title="정렬 기준">
                            <option value="time_desc">최신순</option>
                            <option value="time_asc">오래된</option>
                            <option value="name_asc">이름순</option>
                        </select>
                        <select id="sel-${item.id}" class="list-select"><option value="">-- 저장 목록 --</option></select>
                        <input type="text" id="title-${item.id}" placeholder="저장할 이름">
                        <button class="btn-save" data-id="${item.id}">저장</button>
                        <button class="btn-delete" data-id="${item.id}">삭제</button>
                    </div>
                    <textarea id="${item.id}_txt" placeholder="${item.label} 내용 (기본 프롬프트)을 입력하세요"></textarea>
                `;

                if (item.id === 'keyword') {
                    html += `
                    <div style="margin-top:10px;">
                        <input type="text" id="keyword_quick_input" placeholder="🚀 빠른 키워드 추가 (단어 입력 후 Enter ⏎)" style="width:100%; padding:10px; background:#18181b; color:#fbbf24; border:1px solid #52525b; border-radius:4px; outline:none; box-sizing:border-box; margin-bottom:8px;">
                        <div id="keyword_tag_container" class="tag-container"></div>
                    </div>
                    `;
                }

                html += `</div>`;
            });

            html += `</div>`;
        });

        html += `<button id="magic-btn-close" class="btn-close">닫기</button>`;
        modal.innerHTML = html;

        document.body.appendChild(overlay);
        document.body.appendChild(modal);

        const keywordQuick = document.getElementById('keyword_quick_input');
        if (keywordQuick) {
            keywordQuick.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const val = this.value.trim();
                    if (val) {
                        val.split(' ').forEach(v => {
                            if(v.trim()) addTagChip(v.trim());
                        });
                        this.value = '';
                    }
                }
            });
        }

        const headers = document.querySelectorAll('.magic-accordion-header');
        headers.forEach(header => {
            header.addEventListener('click', function() {
                const targetId = this.getAttribute('data-target');
                const targetContent = document.getElementById(targetId);
                const isActive = this.classList.contains('active');

                document.querySelectorAll('.magic-accordion-content').forEach(c => c.style.display = 'none');
                headers.forEach(h => h.classList.remove('active'));

                if (!isActive) {
                    this.classList.add('active');
                    targetContent.style.display = 'block';
                }
            });
        });

        document.getElementById('magic-btn-close').onclick = closeModal;
        overlay.onclick = closeModal;

        ALL_ITEMS.forEach(item => {
            const selectEl = document.getElementById(`sel-${item.id}`);
            const titleEl = document.getElementById(`title-${item.id}`);
            const sortEl = document.getElementById(`sort-${item.id}`);
            const prefix = `wrtn_magic_v4_${item.id}_`; // 충돌 방지를 위해 v4 사용

            sortEl.addEventListener('change', () => { refreshList(item.id); });

            selectEl.addEventListener('change', (e) => {
                const title = e.target.value;
                if (title) {
                    const rawData = localStorage.getItem(prefix + title);
                    try {
                        const parsedData = JSON.parse(rawData);
                        titleEl.value = title;
                        document.getElementById(`${item.id}_txt`).value = parsedData.text || '';

                        if (item.id === 'keyword') {
                            const container = document.getElementById('keyword_tag_container');
                            container.innerHTML = '';
                            if (parsedData.tags && Array.isArray(parsedData.tags)) {
                                parsedData.tags.forEach(tag => addTagChip(tag));
                            }
                        }
                    } catch(err) {
                        console.error("데이터 불러오기 오류", err);
                    }
                } else {
                    titleEl.value = '';
                    document.getElementById(`${item.id}_txt`).value = '';
                    if (item.id === 'keyword') document.getElementById('keyword_tag_container').innerHTML = '';
                }
            });

            document.querySelector(`.btn-save[data-id="${item.id}"]`).addEventListener('click', () => {
                const title = titleEl.value.trim();
                if (!title) return alert('저장할 이름을 입력해주세요!');

                if (localStorage.getItem(prefix + title) && !confirm(`'${title}' 항목을 덮어쓰시겠습니까?`)) {
                    return;
                }

                const dataToSave = {
                    _timestamp: Date.now(),
                    text: document.getElementById(`${item.id}_txt`).value
                };

                if (item.id === 'keyword') {
                    const tags = [];
                    document.querySelectorAll('#keyword_tag_container .tag-chip').forEach(chip => {
                        tags.push(chip.getAttribute('data-val'));
                    });
                    dataToSave.tags = tags;
                }

                localStorage.setItem(prefix + title, JSON.stringify(dataToSave));
                refreshList(item.id);

                titleEl.value = '';
                selectEl.value = '';
                document.getElementById(`${item.id}_txt`).value = '';
                if (item.id === 'keyword') document.getElementById('keyword_tag_container').innerHTML = '';
                alert(`'${title}' 저장 완료!`);
            });

            document.querySelector(`.btn-delete[data-id="${item.id}"]`).addEventListener('click', () => {
                const title = selectEl.value;
                if (!title) return alert('목록에서 삭제할 항목을 먼저 선택해주세요!');

                if (confirm(`정말 '${title}' 항목을 삭제하시겠습니까?`)) {
                    localStorage.removeItem(prefix + title);
                    titleEl.value = '';
                    selectEl.value = '';
                    document.getElementById(`${item.id}_txt`).value = '';
                    if (item.id === 'keyword') document.getElementById('keyword_tag_container').innerHTML = '';
                    refreshList(item.id);
                }
            });
        });
    }

    function refreshList(itemId) {
        const select = document.getElementById(`sel-${itemId}`);
        const sortMethod = document.getElementById(`sort-${itemId}`).value;
        const prefix = `wrtn_magic_v4_${itemId}_`;

        const currentValue = select.value;
        select.innerHTML = '<option value="">-- 저장 목록 --</option>';

        let items = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key.startsWith(prefix)) {
                const title = key.replace(prefix, '');
                let timestamp = 0;
                try {
                    const parsed = JSON.parse(localStorage.getItem(key));
                    timestamp = parsed._timestamp || 0;
                } catch(e) {}
                items.push({ title: title, timestamp: timestamp });
            }
        }

        if (sortMethod === 'time_desc') items.sort((a, b) => b.timestamp - a.timestamp);
        else if (sortMethod === 'time_asc') items.sort((a, b) => a.timestamp - b.timestamp);
        else if (sortMethod === 'name_asc') items.sort((a, b) => a.title.localeCompare(b.title));

        items.forEach(item => {
            const option = document.createElement('option');
            option.value = item.title;
            option.textContent = item.title;
            select.appendChild(option);
        });

        if(currentValue && items.find(i => i.title === currentValue)) {
            select.value = currentValue;
        }
    }

    function createButton() {
        if (document.getElementById('magic-btn-forced')) return;

        const btn = document.createElement('div');
        btn.id = 'magic-btn-forced';
        btn.className = 'magic-btn-forced';
        btn.innerHTML = '✨';
        btn.onclick = () => {
            createModal();
            ALL_ITEMS.forEach(item => refreshList(item.id));
            document.getElementById('magic-modal-overlay').style.display = 'block';
            document.getElementById('magic-modal').style.display = 'block';
        };

        document.body.appendChild(btn);
    }

    function closeModal() {
        document.getElementById('magic-modal-overlay').style.display = 'none';
        document.getElementById('magic-modal').style.display = 'none';

        document.querySelectorAll('.magic-accordion-content').forEach(c => c.style.display = 'none');
        document.querySelectorAll('.magic-accordion-header').forEach(h => h.classList.remove('active'));
    }

    window.addEventListener('load', createButton);
    setInterval(createButton, 3000);
})();