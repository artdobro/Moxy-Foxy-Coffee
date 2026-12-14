(function () {
    'use strict';

    // Меню розкривається в шапці з цієї ширини (збігається з media-запитами у style.css)
    const DESKTOP_QUERY = '(min-width: 768px)';

    let drawerOpen = false;
    let modalOpen = false;

    // Блокуємо прокрутку сторінки, поки відкрите меню або модальне вікно
    function updateScrollLock() {
        document.body.classList.toggle('no-scroll', drawerOpen || modalOpen);
    }

    function initDrawer() {
        const burger = document.getElementById('burger-btn');
        const nav = document.getElementById('site-nav');
        if (!burger || !nav) return null;

        // Затемнення сторінки під меню
        const overlay = document.createElement('div');
        overlay.className = 'drawer-overlay';
        document.body.appendChild(overlay);

        function open() {
            drawerOpen = true;
            nav.classList.add('open');
            overlay.classList.add('active');
            burger.classList.add('active');
            burger.setAttribute('aria-expanded', 'true');
            burger.setAttribute('aria-label', 'Закрити меню');
            updateScrollLock();
        }

        function close() {
            drawerOpen = false;
            nav.classList.remove('open');
            overlay.classList.remove('active');
            burger.classList.remove('active');
            burger.setAttribute('aria-expanded', 'false');
            burger.setAttribute('aria-label', 'Відкрити меню');
            updateScrollLock();
        }

        burger.addEventListener('click', () => (drawerOpen ? close() : open()));
        overlay.addEventListener('click', close);
        nav.addEventListener('click', (e) => {
            if (e.target.closest('a')) close();
        });

        // Якщо вікно розтягнули до планшета/комп'ютера — меню закриваємо
        window.matchMedia(DESKTOP_QUERY).addEventListener('change', (e) => {
            if (e.matches && drawerOpen) close();
        });

        // Esc закриває бокове меню
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && drawerOpen && !modalOpen) {
                close();
                burger.focus();
            }
        });

        // Потрібно модальному вікну, щоб закрити меню перед відкриттям
        return { close, isOpen: () => drawerOpen };
    }


    const FIELDS = [
        { id: 'name',     label: 'Ім’я',                 type: 'text',     autocomplete: 'name',         placeholder: 'Ваше ім’я' },
        { id: 'phone',    label: 'Телефон',              type: 'tel',      autocomplete: 'tel',          placeholder: '+380 XX XXX XX XX' },
        { id: 'email',    label: 'Електронна пошта',     type: 'email',    autocomplete: 'email',        placeholder: 'name@example.com' },
        { id: 'password', label: 'Пароль',               type: 'password', autocomplete: 'new-password', placeholder: 'Мінімум 8 символів' },
        { id: 'confirm',  label: 'Підтвердіть пароль',   type: 'password', autocomplete: 'new-password', placeholder: 'Повторіть пароль' }
    ];

    // Кожен валідатор повертає текст помилки або порожній рядок, якщо все добре
    const VALIDATORS = {
        name: (v) =>
            v.name.trim().length < 2 ? 'Введіть ім’я (мінімум 2 символи)' : '',

        phone: (v) => {
            const digits = v.phone.replace(/\D/g, '');
            return /^(380\d{9}|0\d{9})$/.test(digits)
                ? ''
                : 'Введіть номер у форматі +380XXXXXXXXX';
        },

        email: (v) =>
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())
                ? ''
                : 'Введіть коректну електронну пошту',

        password: (v) => {
            if (v.password.length < 8) return 'Пароль має містити щонайменше 8 символів';
            const hasLetter = /[A-Za-zА-Яа-яІіЇїЄєҐґ]/.test(v.password);
            const hasDigit = /\d/.test(v.password);
            return hasLetter && hasDigit ? '' : 'Пароль має містити літери та цифри';
        },

        confirm: (v) =>
            v.confirm !== v.password || v.confirm === '' ? 'Паролі не збігаються' : '',

        agree: (v) =>
            v.agree ? '' : 'Потрібна ваша згода на обробку даних'
    };

    function buildModalHTML() {
        const fieldsHTML = FIELDS.map((f) => `
            <div class="form-group">
                <label for="reg-${f.id}">${f.label}</label>
                <input id="reg-${f.id}" name="${f.id}" type="${f.type}"
                       autocomplete="${f.autocomplete}" placeholder="${f.placeholder}"
                       aria-describedby="reg-${f.id}-error">
                <span class="field-error" id="reg-${f.id}-error" role="alert"></span>
            </div>`).join('');

        return `
            <div class="modal" role="dialog" aria-modal="true" aria-labelledby="register-title">
                <button type="button" class="modal-close" data-close aria-label="Закрити">&times;</button>

                <div class="modal-form-view">
                    <h2 id="register-title">Реєстрація</h2>
                    <p class="modal-subtitle">Створіть акаунт, щоб збирати бонуси та зберігати улюблені замовлення</p>

                    <form class="register-form" novalidate>
                        ${fieldsHTML}

                        <div class="form-group form-agree">
                            <label class="agree-label" for="reg-agree">
                                <input id="reg-agree" name="agree" type="checkbox" aria-describedby="reg-agree-error">
                                <span>Погоджуюсь на обробку персональних даних</span>
                            </label>
                            <span class="field-error" id="reg-agree-error" role="alert"></span>
                        </div>

                        <div class="form-actions">
                            <button type="reset" class="profile-button">Очистити</button>
                            <button type="submit" class="profile-button primary-button">Зареєструватися</button>
                        </div>
                    </form>
                </div>

                <div class="modal-success" hidden>
                    <h2>Дякуємо!</h2>
                    <p class="modal-success-text"></p>
                    <button type="button" class="profile-button primary-button" data-close>Закрити</button>
                </div>
            </div>`;
    }

    function initRegistrationModal(drawer) {
        const openBtn = document.getElementById('register-btn');
        if (!openBtn) return;

        const overlay = document.createElement('div');
        overlay.className = 'modal-overlay';
        overlay.id = 'register-modal';
        overlay.innerHTML = buildModalHTML();
        document.body.appendChild(overlay);

        const form = overlay.querySelector('.register-form');
        const formView = overlay.querySelector('.modal-form-view');
        const successView = overlay.querySelector('.modal-success');
        const successText = overlay.querySelector('.modal-success-text');

        const getInput = (id) => form.querySelector(`[name="${id}"]`);

        function getValues() {
            return {
                name: getInput('name').value,
                phone: getInput('phone').value,
                email: getInput('email').value,
                password: getInput('password').value,
                confirm: getInput('confirm').value,
                agree: getInput('agree').checked
            };
        }

        function setError(id, message) {
            const input = getInput(id);
            input.classList.toggle('invalid', Boolean(message));
            input.setAttribute('aria-invalid', message ? 'true' : 'false');
            form.querySelector(`#reg-${id}-error`).textContent = message;
        }

        function validateField(id) {
            const message = VALIDATORS[id](getValues());
            setError(id, message);
            return !message;
        }

        function clearErrors() {
            Object.keys(VALIDATORS).forEach((id) => setError(id, ''));
        }

        // Очищення введених даних і помилок
        function clearForm() {
            form.reset();
            clearErrors();
        }

        // відкриття/закриття
        function openModal() {
            if (drawer && drawer.isOpen()) drawer.close();

            // Завжди починаємо з чистої форми
            clearForm();
            formView.hidden = false;
            successView.hidden = true;

            modalOpen = true;
            overlay.classList.add('active');
            updateScrollLock();
            getInput('name').focus({ preventScroll: true });
        }

        function closeModal() {
            if (!modalOpen) return;
            modalOpen = false;
            overlay.classList.remove('active');
            clearForm();    // дані не залишаються у формі після закриття
            updateScrollLock();
            openBtn.focus({ preventScroll: true });
        }

        openBtn.addEventListener('click', openModal);

        overlay.addEventListener('click', (e) => {
            // клік по затемненню або по кнопці з атрибутом data-close
            if (e.target === overlay || e.target.closest('[data-close]')) closeModal();
        });

        FIELDS.forEach((f) => {
            const input = getInput(f.id);

            // Валідуємо поле після виходу з нього, якщо там щось введено
            input.addEventListener('blur', () => {
                if (input.value !== '') validateField(f.id);
            });

            // Якщо помилка вже показана — оновлюємо її під час введення
            input.addEventListener('input', () => {
                if (input.classList.contains('invalid')) validateField(f.id);
                if (f.id === 'password' && getInput('confirm').value !== '') validateField('confirm');
            });
        });

        // У телефоні лишаємо тільки допустимі символи
        getInput('phone').addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^\d+()\s-]/g, '');
        });

        getInput('agree').addEventListener('change', () => {
            if (getInput('agree').classList.contains('invalid')) validateField('agree');
        });

        form.addEventListener('reset', clearErrors);

        // відправлення
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            let firstInvalid = null;
            Object.keys(VALIDATORS).forEach((id) => {
                if (!validateField(id) && !firstInvalid) firstInvalid = getInput(id);
            });

            if (firstInvalid) {
                firstInvalid.focus();
                return;
            }

            const userName = getInput('name').value.trim();

            clearForm();
            successText.textContent = `${userName}, вас зареєстровано в Moxy Foxy Coffee. Смачної кави!`;
            formView.hidden = true;
            successView.hidden = false;
            successView.querySelector('button').focus();
        });

        // клавіатура: Esc і Tab усередині вікна
        document.addEventListener('keydown', (e) => {
            if (!modalOpen) return;

            if (e.key === 'Escape') {
                closeModal();
                return;
            }

            if (e.key === 'Tab') {
                const focusable = Array.from(
                    overlay.querySelectorAll('button, input, a[href]')
                ).filter((el) => el.offsetParent !== null && !el.disabled);
                if (!focusable.length) return;

                const first = focusable[0];
                const last = focusable[focusable.length - 1];

                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }

    function init() {
        const drawer = initDrawer();
        initRegistrationModal(drawer);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();