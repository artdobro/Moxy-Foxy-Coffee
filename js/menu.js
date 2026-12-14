(function () {
    'use strict';

    const filters = document.querySelectorAll('.menu-filter');
    const list = document.querySelector('.menu-list');
    if (!filters.length || !list) return;

    const items = list.querySelectorAll(':scope > li');

    // Повідомлення, якщо в категорії немає позицій
    const empty = document.createElement('p');
    empty.className = 'menu-empty';
    empty.textContent = 'У цій категорії поки немає позицій. Скоро додамо!';
    empty.hidden = true;
    list.after(empty);

    let activeCategory = null; // null — показані всі

    function applyFilter() {
        let visible = 0;

        items.forEach((li) => {
            const show = !activeCategory || li.dataset.category === activeCategory;
            li.hidden = !show;

            if (show) {
                visible++;
                li.classList.remove('fade-in');
                void li.offsetWidth; // перезапуск анімації
                li.classList.add('fade-in');
            }
        });

        empty.hidden = visible > 0;
    }

    filters.forEach((btn) => {
        btn.setAttribute('aria-pressed', 'false');

        btn.addEventListener('click', () => {
            const category = btn.dataset.category;

            // Повторний клік по активному фільтру скидає його
            activeCategory = activeCategory === category ? null : category;

            filters.forEach((b) => {
                const isActive = b.dataset.category === activeCategory;
                b.classList.toggle('active', isActive);
                b.setAttribute('aria-pressed', String(isActive));
            });

            applyFilter();
        });
    });
})();