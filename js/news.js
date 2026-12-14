$(function () {
    'use strict';

    const PAGE_SIZE = 4;
    const CATEGORIES = { promo: 'Акції', new: 'Новинки', event: 'Події' };

    const $list = $('#news-list');
    const $more = $('#news-more');
    const $counter = $('#news-counter');
    const $filters = $('.news-filter');

    // Новіші новини першими
    const items = NEWS.slice().sort((a, b) => b.date.localeCompare(a.date));

    let category = 'all';
    let shown = 0;

    function formatDate(iso) {
        return new Date(iso).toLocaleDateString('uk-UA', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    }

    function createCard(n) {
        const $card = $('<article>', { class: 'news-card' });

        $('<img>', { class: 'news-card-image', src: n.image, alt: n.title, loading: 'lazy' })
            .appendTo($card);

        const $body = $('<div>', { class: 'news-card-body' }).appendTo($card);

        $('<div>', { class: 'news-meta' })
            .append($('<span>', { class: 'news-tag', 'data-category': n.category, text: CATEGORIES[n.category] }))
            .append($('<time>', { datetime: n.date, text: formatDate(n.date) }))
            .appendTo($body);

        $('<h3>', { class: 'news-title', text: n.title }).appendTo($body);
        $('<p>', { class: 'news-excerpt', text: n.excerpt }).appendTo($body);
        $('<p>', { class: 'news-full', text: n.text }).hide().appendTo($body);

        $('<button>', { type: 'button', class: 'profile-button news-toggle', text: 'Читати далі' })
            .attr('aria-expanded', 'false')
            .appendTo($body);

        return $card;
    }

    function getFiltered() {
        return category === 'all' ? items : items.filter((n) => n.category === category);
    }

    // reset = true — почати список спочатку (після зміни фільтра)
    function render(reset) {
        const filtered = getFiltered();

        if (reset) {
            $list.empty();
            shown = 0;
        }

        filtered.slice(shown, shown + PAGE_SIZE).forEach((n) => {
            createCard(n).hide().appendTo($list).fadeIn(300);
        });

        shown = Math.min(shown + PAGE_SIZE, filtered.length);

        $more.prop('hidden', shown >= filtered.length);
        $counter.text(`Показано ${shown} з ${filtered.length}`);
    }

    // Фільтри
    $filters.on('click', function () {
        const $btn = $(this);
        if ($btn.hasClass('active')) return;

        $filters.removeClass('active').attr('aria-pressed', 'false');
        $btn.addClass('active').attr('aria-pressed', 'true');

        category = $btn.data('category');
        render(true);
    });

    // Показати ще
    $more.on('click', () => render(false));

    // Читати далі / Згорнути
    $list.on('click', '.news-toggle', function () {
        const $btn = $(this);
        const $full = $btn.siblings('.news-full');
        const willOpen = !$full.is(':visible');

        $full.stop(true, true).slideToggle(250);
        $btn.text(willOpen ? 'Згорнути' : 'Читати далі')
            .attr('aria-expanded', String(willOpen));
    });

    render(true);
});