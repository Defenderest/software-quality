# Лабораторна робота №7

## Статичний аналіз коду та автоматизація перевірок якості за допомогою GitHub Actions

**Виконав:** Пацера Ігор Євгенійович<br>
**Група:** 6.1213-пі-2<br>
**Дата:** 16.12.2026

## Мета роботи

Опанувати основні прийоми статичного аналізу коду за допомогою ESLint, навчитися усувати порушення правил з урахуванням очікуваної поведінки програми, налаштувати автоматичні перевірки в GitHub Actions та проаналізувати їхні результати.

## Середовище тестування

| Параметр | Значення |
| :--- | :--- |
| ОС | Windows 11 |
| Node.js | 24.22.3 (локально), 22 (у CI) |
| npm | 11.19.1 |
| ESLint | 10.17.0 |
| Vitest | 5.0.3 |
| Репозиторій | https://github.com/Defenderest/software-quality |
| Гілка | `lb7` |

## 1. Підготовка

Створив гілку `lb7` і переніс у неї проєкт з ЛР №6. Встановив залежності командою `npm ci` і запустив старі локальні тести: **24 пройдено**.

![Рисунок 1 - Тести перед додаванням ESLint](screenshots/01-old-tests.png)

Додав ESLint і пакети для конфігурації:

```powershell
npm install -D eslint @eslint/js globals
```

![Рисунок 2 - Версія ESLint](screenshots/02-eslint-version.png)

Створив [`eslint.config.js`](eslint.config.js):

| Параметр | Для чого |
| :--- | :--- |
| `files` | файли, які перевіряє ESLint (`src/**/*.js`) |
| `plugins` / `extends` | рекомендований набір правил `@eslint/js` |
| `languageOptions.globals` | глобальні об'єкти Node.js (`URL`, `fetch`) |
| `rules` | правила `no-unused-vars` і `no-undef` з рівнем `error` |

Перевірив наявний код: порушень немає.

![Рисунок 3 - ESLint на коді з попередніх лабораторних](screenshots/03-eslint-existing.png)

## 2. Статичний аналіз

Очікувана поведінка нових функцій:

| Функція | Очікувана поведінка | Приклад |
| :--- | :--- | :--- |
| `calculateOrderTotal(price, quantity)` | добуток ціни та кількості, без знижки | `100, 3 -> 300` |
| `calculateOrderWithDelivery(total, shippingCost)` | сума замовлення та доставки | `300, 100 -> 400` |

Додав файл [`src/order-utils.js`](src/order-utils.js) з навмисними помилками і запустив `npx eslint src`: **3 errors**.

![Рисунок 4 - Три порушення](screenshots/04-eslint-errors.png)

| Правило | Проблема | Виправлення |
| :--- | :--- | :--- |
| `no-unused-vars` | змінна `temporaryDiscount` не використовується | видалив змінну, бо знижка не передбачена |
| `no-unused-vars` | параметр `shippingCost` не використовується | використав `shippingCost` у виразі |
| `no-undef` | змінна `deliveryCost` не оголошена | замінив `deliveryCost` на `shippingCost` |

Спочатку видалив `temporaryDiscount`, залишилося 2 порушення:

![Рисунок 5 - Після першого виправлення](screenshots/05-eslint-two-errors.png)

Потім виправив другу функцію, порушень не залишилося:

![Рисунок 6 - Після всіх виправлень](screenshots/06-eslint-clean.png)

| Етап | Errors | Warnings |
| :--- | ---: | ---: |
| До виправлення | 3 | 0 |
| Після виправлення | 0 | 0 |

## 3. Unit-тести

ESLint не перевіряє, чи правильно рахують функції, тому написав [`tests/order-utils.test.js`](tests/order-utils.test.js) з двома тестами.

![Рисунок 7 - Тести нових функцій: 2 пройдено](screenshots/07-order-tests.png)

| Функція | Тестові дані | Очікувано | Отримано | Результат |
| :--- | :--- | ---: | ---: | :--- |
| `calculateOrderTotal` | `100, 3` | 300 | 300 | Пройдено |
| `calculateOrderWithDelivery` | `300, 100` | 400 | 400 | Пройдено |

## 4. Команди перевірок і GitHub Actions

Додав у [`package.json`](package.json) дві команди:

| Команда | Що робить |
| :--- | :--- |
| `npm run lint` | перевіряє `src` з `--max-warnings 0` |
| `npm run test:ci` | запускає локальні тести без Postman Echo та Playwright |

![Рисунок 8 - Обидві команди: порушень немає, 26 пройдено](screenshots/08-lint-and-tests.png)

У корені гілки створив [`.github/workflows/quality.yml`](.github/workflows/quality.yml). Workflow `Code Quality` запускається після push у `lb7` або `main` та для Pull Request у `main`. Кроки: отримання коду, Node.js 22 з кешем `npm`, `npm ci`, ESLint, тести.

## 5. Експеримент Success -> Failure -> Success

Навмисно додав у `calculateOrderTotal()` змінну `unusedValue`. Локально всі тести пройшли, а ESLint знайшов `no-unused-vars`: функція рахує правильно, але порушує правило.

![Рисунок 9 - Тести проходять, ESLint повідомляє про порушення](screenshots/09-experiment-local.png)

## Continuous Integration

Workflow: `Code Quality`

| Етап | Expected | Actual | Workflow Run (URL) |
| :--- | :--- | :--- | :--- |
| Початковий запуск | Success | Success | https://github.com/Defenderest/software-quality/actions/runs/49767410786 |
| Контрольоване порушення | Failure | Failure | https://github.com/Defenderest/software-quality/actions/runs/49770442634 |
| Після виправлення | Success | Success | https://github.com/Defenderest/software-quality/actions/runs/49770810805 |

![Рисунок 10 - Початковий запуск Code Quality: Success, 26 тестів пройдено](screenshots/10-ci-initial-success.png)

## Аналіз невдалого запуску

- **Step, що завершився невдало:** `Run ESLint` (`npm run lint`)
- **Правило ESLint:** `no-unused-vars`
- **Причина порушення:** у `src/order-utils.js` (рядок 2, позиція 11) оголошено невикористовувану змінну `unusedValue` (`'unusedValue' is assigned a value but never used`), через що `eslint src --max-warnings 0` завершився з кодом виходу `1`.
- **Чому наступний Step не виконався:** за замовчуванням у GitHub Actions після невдалого кроку наступні звичайні кроки пропускаються (`Skipped`). Статус `Skipped` на `Run Unit and Component Integration Tests` означає, що тести у цьому запуску не виконувалися, а не те, що вони впали.
- **Спосіб виправлення:** видалив змінну `unusedValue` із `calculateOrderTotal()` у `src/order-utils.js`, перевірив локально `npm run lint` і `npm run test:ci` та запушив виправлення.

![Рисунок 11 - Невдалий запуск на кроці Run ESLint і пропущений крок тестів](screenshots/11-ci-failure-eslint.png)

Після виправлення наступний запуск завершився успішно; в історії Actions зафіксовано всі три етапи експерименту:

![Рисунок 12 - Історія трьох запусків Code Quality: Success -> Failure -> Success](screenshots/12-ci-three-runs.png)

## Pull Request

- **Посилання:** https://github.com/Defenderest/software-quality/pull/4
- **Результат Checks:** усі перевірки пройшли успішно (`Code Quality` `on: push` -> `quality`: **Success**; `Code Quality` `on: pull_request` -> `quality`: **Success**).

![Рисунок 13 - Pull Request та успішні результати Checks](screenshots/13-pr-checks.png)

## Висновок

У межах лабораторної роботи налаштував статичний аналіз коду за допомогою ESLint (`@eslint/js`, правила `no-unused-vars` і `no-undef` з рівнем `error` та прапорцем `--max-warnings 0`) і виправив виявлені порушення в `src/order-utils.js` з урахуванням Test Basis. Написав два unit-тести у `tests/order-utils.test.js` для перевірки коректності обчислень, оскільки статичний аналіз контролює якість коду без виконання, а динамічні тести підтверджують правильність поведінки функцій.

Налаштував автоматизований GitHub Actions Workflow `Code Quality` (`.github/workflows/quality.yml`) і перевірив його на експерименті `Success -> Failure -> Success`. Експеримент показав, що навіть коли всі unit-тести проходять, CI блокує збірку на етапі `Run ESLint` при появі порушення правила, а після виправлення автоматично підтверджує чистий лінтинг (0 errors, 0 warnings) та успішне проходження всіх 26 локальних тестів, включно з перевірками у Pull Request.
